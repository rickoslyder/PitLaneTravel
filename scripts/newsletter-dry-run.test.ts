import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { afterEach, describe, expect, it } from "vitest"
import { renderWeeklyDigest } from "@/components/emails/newsletter-weekly-digest"
import {
  NEWSLETTER_POSTAL_ADDRESS,
  NEWSLETTER_POSTAL_ADDRESS_LINES
} from "@/config/newsletter"
import type { SelectNlSubscriber } from "@/db/schema/newsletter-schema"
import { scanNewsletter } from "@/lib/newsletter/leak-scan"
import {
  createFakeTransport,
  createInMemoryRunWeeklyIssueStore,
  defaultBuildRecipientLinks,
  resumeDueCanaryIssues,
  runWeeklyIssue
} from "@/lib/newsletter/run-weekly-issue"
import { leaksInText } from "@/lib/public-content-hygiene"
import { SITE_ORIGIN } from "@/lib/site-metadata"
import {
  assertSafeDryRunEnvironment,
  buildDryRunSettings,
  buildDryRunSubscribers,
  buildDryRunWeeks,
  collectAndVerifyWeekItems,
  createDryRunWeekServices,
  parseDryRunCliArgs,
  runDryRunHarness,
  type DryRunHarnessSummary,
  type DryRunWeekSnapshotFixture
} from "./newsletter-dry-run"

const tempDirs: string[] = []

function makeTempDir(prefix: string): string {
  const dir = mkdtempSync(path.join(os.tmpdir(), prefix))
  tempDirs.push(dir)
  return dir
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!
    rmSync(dir, { recursive: true, force: true })
  }
})

describe("newsletter dry-run harness", () => {
  it("runs three consecutive Thursday dry runs from real collector output and passes every check", async () => {
    const outDir = makeTempDir("pitlane-nl-dry-run-")
    const summary = await runDryRunHarness({ outDir, env: {} })

    expect(summary.overallPassed).toBe(true)
    expect(summary.allIssueItemsFromCollector).toBe(true)
    expect(summary.totalRuns).toBe(3)
    expect(summary.finalDryRunsRemaining).toBe(0)
    expect(summary.totalTransportCalls).toBe(0)
    expect(summary.runs.map(run => run.dateIso)).toEqual([
      "2026-12-17",
      "2026-12-24",
      "2026-12-31"
    ])
    expect(
      summary.runs.map(run => [run.counterBefore, run.counterAfter])
    ).toEqual([
      [3, 2],
      [2, 1],
      [1, 0]
    ])

    const heldConfidences = new Set<string>()

    for (const run of summary.runs) {
      expect(run.status).toBe("dry_run")
      expect(run.transportCalls).toBe(0)
      expect(run.allIssueItemsFromCollector).toBe(true)
      expect(run.itemsCollected).toBe(run.itemsInIssue + run.itemsHeld.length)
      expect(run.itemsHeld.length).toBeGreaterThanOrEqual(1)
      expect(run.itemsInIssue).toBeGreaterThanOrEqual(6)
      expect(run.itemsInIssue).toBeLessThanOrEqual(10)
      expect(run.itemCount).toBe(run.itemsInIssue)
      expect(run.allPassed).toBe(true)
      expect(run.unexpectedGateFailures).toEqual([])
      expect(
        run.expectedDryRunGateFailures.map(record => record.gate).sort()
      ).toEqual(["g8_kill_switch"])

      for (const held of run.itemsHeld) {
        heldConfidences.add(held.confidence)
        expect(held.reason.length).toBeGreaterThan(0)
      }

      for (const [name, check] of Object.entries(run.checks)) {
        expect(
          check.passed,
          `run-${run.runNumber} ${name}: ${check.detail}`
        ).toBe(true)
      }

      for (const fileName of [
        "digest.html",
        "digest.txt",
        "subject.txt",
        "preview.txt",
        "gate-report.json",
        "leak-scan.json",
        "recipients.json",
        "settings-counter.json",
        "metadata.json"
      ]) {
        expect(
          existsSync(path.join(run.outputDir, fileName)),
          `run-${run.runNumber}/${fileName}`
        ).toBe(true)
      }

      const leakJson = JSON.parse(
        readFileSync(path.join(run.outputDir, "leak-scan.json"), "utf8")
      ) as { clean: boolean; findings: unknown[] }
      expect(leakJson.clean).toBe(true)
      expect(leakJson.findings).toEqual([])
    }

    expect(heldConfidences.has("medium")).toBe(true)
    expect(heldConfidences.has("low")).toBe(true)

    const summaryJsonPath = path.join(outDir, "summary.json")
    const summaryMdPath = path.join(outDir, "summary.md")
    expect(existsSync(summaryJsonPath)).toBe(true)
    expect(existsSync(summaryMdPath)).toBe(true)

    const parsedSummary = JSON.parse(
      readFileSync(summaryJsonPath, "utf8")
    ) as DryRunHarnessSummary
    expect(parsedSummary.overallPassed).toBe(true)
    expect(parsedSummary.allIssueItemsFromCollector).toBe(true)

    const summaryMd = readFileSync(summaryMdPath, "utf8")
    expect(summaryMd).toContain("weekly-2026-12-17")
    expect(summaryMd).toContain("weekly-2026-12-24")
    expect(summaryMd).toContain("weekly-2026-12-31")
    expect(summaryMd).toContain("**Items collected:**")
    expect(summaryMd).toContain("**Items held:**")
    expect(summaryMd).toContain("**Items in the issue:**")
    expect(summaryMd).toContain("Every issue item came from collector output.")
    expect(summaryMd).not.toContain("| FAIL |")
    expect(leaksInText("summary.md", summaryMd)).toEqual([])
  })

  it("refuses to start when DATABASE_URL or RESEND_API_KEY is set", async () => {
    const dummyDbUrl = "postgresql://postgres@127.0.0.1:5432/test"
    const dummyApiKey = "non-empty-test-value"

    expect(() =>
      assertSafeDryRunEnvironment({
        DATABASE_URL: dummyDbUrl
      })
    ).toThrow(/DATABASE_URL/)

    expect(() =>
      assertSafeDryRunEnvironment({
        RESEND_API_KEY: dummyApiKey
      })
    ).toThrow(/RESEND_API_KEY/)

    expect(() =>
      assertSafeDryRunEnvironment({
        DATABASE_URL: dummyDbUrl,
        RESEND_API_KEY: dummyApiKey
      })
    ).toThrow(/DATABASE_URL and RESEND_API_KEY/)

    const outDir = makeTempDir("pitlane-nl-dry-run-blocked-")
    await expect(
      runDryRunHarness({
        outDir,
        env: { DATABASE_URL: dummyDbUrl }
      })
    ).rejects.toThrow(/DATABASE_URL/)
    await expect(
      runDryRunHarness({
        outDir,
        env: { RESEND_API_KEY: dummyApiKey }
      })
    ).rejects.toThrow(/RESEND_API_KEY/)
  })

  it("never imports the database client or the Resend client and contains no internal copy leaks", () => {
    const source = readFileSync(
      path.join(process.cwd(), "scripts/newsletter-dry-run.ts"),
      "utf8"
    )
    expect(source).not.toMatch(/from\s+["']@\/db\/db["']/)
    expect(source).not.toMatch(/from\s+["']@\/lib\/resend["']/)
    expect(source).not.toMatch(/from\s+["']resend["']/)
    expect(source).not.toMatch(/from\s+["']postgres["']/)
    expect(leaksInText("scripts/newsletter-dry-run.ts", source)).toEqual([])
  })

  it("parses --out CLI flags cleanly", () => {
    expect(parseDryRunCliArgs(["--out", "/tmp/example-out"]).outDir).toBe(
      path.resolve("/tmp/example-out")
    )
    expect(parseDryRunCliArgs(["--out=/tmp/example-eq"]).outDir).toBe(
      path.resolve("/tmp/example-eq")
    )
    expect(() => parseDryRunCliArgs(["--out"])).toThrow(/Missing directory/)
  })

  it("covers all six subscriber statuses in the default fixture set", () => {
    const subs = buildDryRunSubscribers()
    const statuses = new Set(subs.map(entry => entry.subscriber.status))
    expect(statuses).toEqual(
      new Set([
        "active",
        "pending",
        "unsubscribed",
        "bounced",
        "complained",
        "suppressed"
      ])
    )
  })
})

describe("4th weekly run canary path after three dry runs (in-memory only)", () => {
  function buildCanarySubscribers(): Array<{
    subscriber: SelectNlSubscriber
    topicKeys: string[]
  }> {
    const base = new Date("2026-12-01T10:00:00.000Z")
    const active = Array.from({ length: 120 }, (_, i) => ({
      subscriber: {
        id: `canary-sub-${String(i + 1).padStart(4, "0")}`,
        email: `canary-reader-${String(i + 1).padStart(4, "0")}@example.test`,
        userId: null,
        status: "active" as const,
        confirmedAt: base,
        unsubscribedAt: null,
        frequencyInstant: false,
        frequencyWeekly: true,
        frequencyMonthly: false,
        canaryBucket: i % 100,
        countryHint: "GB",
        createdAt: base,
        updatedAt: base
      },
      topicKeys: i % 2 === 0 ? [] : ["series:f1"]
    }))

    const excluded = buildDryRunSubscribers().filter(
      entry =>
        entry.subscriber.status !== "active" ||
        !entry.subscriber.frequencyWeekly
    )

    return [...active, ...excluded]
  }

  function buildWeek4Fixture(sendDate: Date): DryRunWeekSnapshotFixture {
    const slug = "australian-grand-prix-2027-f1-2027"
    const race = {
      slug,
      name: "Australian Grand Prix 2027",
      status: "upcoming",
      date: "2027-03-14T04:00:00.000Z",
      weekendStart: "2027-03-11T22:00:00.000Z",
      weekendEnd: "2027-03-14T08:00:00.000Z",
      cancellationReason: null,
      seriesSlug: "f1",
      circuitName: "Albert Park Circuit",
      timezoneId: null
    }
    return {
      runNumber: 4,
      dateIso: "2026-12-31",
      sendDate,
      before: {
        races: [race],
        circuits: [],
        tickets: {
          [slug]: {
            status: "coming_soon",
            onSaleSourceUrl: null,
            onSaleDate: null
          }
        }
      },
      after: {
        races: [race],
        circuits: [],
        tickets: {
          [slug]: {
            status: "on_sale",
            onSaleSourceUrl:
              "https://official.example.test/albert-park/2027-tickets",
            onSaleDate: "2027-01-06"
          }
        }
      },
      sourceEnrichments: {
        [`race:${slug}:ticket_status`]: {
          sourceText: "Australian Grand Prix 2027 Brabham Stand is on_sale.",
          hoursBefore: 4
        }
      }
    }
  }

  it("completes three collector-backed dry runs with zero transport calls, then runs and resumes the 4th issue through the canary against the fake transport only", async () => {
    const weeks = buildDryRunWeeks()
    const week4Date = new Date("2027-01-07T15:00:00.000Z")
    const week4 = buildWeek4Fixture(week4Date)

    const { store, state } = createInMemoryRunWeeklyIssueStore({
      settings: buildDryRunSettings(),
      items: [],
      subscribers: buildCanarySubscribers()
    })

    const throwingTransport = {
      async sendBatch() {
        throw new Error("Dry run must never invoke transport")
      }
    }

    for (const week of weeks) {
      for (const existing of state.items.values()) {
        if (existing.status === "verified") existing.status = "published"
      }
      const services = createDryRunWeekServices(week)
      const { allItems } = await collectAndVerifyWeekItems(week, services)
      for (const item of allItems) {
        state.items.set(item.id, { ...item })
      }
      const dryRunResult = await runWeeklyIssue({
        store,
        fetch: services.fetch,
        now: () => week.sendDate,
        sendDate: week.sendDate,
        env: {},
        origin: SITE_ORIGIN,
        baseUrl: SITE_ORIGIN,
        renderDigest: renderWeeklyDigest,
        transport: throwingTransport,
        getRaceBySlug: services.getRaceBySlug,
        getTicketStateBySlug: services.getTicketStateBySlug,
        getGrandstandsByCircuitSlug: services.getGrandstandsByCircuitSlug
      })
      expect(dryRunResult.status).toBe("dry_run")
    }

    expect(state.settings?.dryRunIssuesRemaining).toBe(0)
    expect(state.sends).toHaveLength(0)

    for (const existing of state.items.values()) {
      if (existing.status === "verified") existing.status = "published"
    }
    const week4Services = createDryRunWeekServices(week4)
    const week4Collected = await collectAndVerifyWeekItems(week4, week4Services)
    expect(week4Collected.verifiedItems).toHaveLength(1)
    for (const item of week4Collected.allItems) {
      state.items.set(item.id, { ...item })
    }

    state.settings!.sendingEnabled = true

    const fakeTransport = createFakeTransport()
    let clock = week4Date

    const canaryRun = await runWeeklyIssue({
      store,
      fetch: week4Services.fetch,
      now: () => clock,
      sendDate: week4Date,
      env: { NEWSLETTER_SENDING_ENABLED: "true" },
      origin: SITE_ORIGIN,
      baseUrl: SITE_ORIGIN,
      renderDigest: renderWeeklyDigest,
      transport: fakeTransport.transport,
      buildRecipientLinks: defaultBuildRecipientLinks(),
      getRaceBySlug: week4Services.getRaceBySlug,
      getTicketStateBySlug: week4Services.getTicketStateBySlug,
      getGrandstandsByCircuitSlug: week4Services.getGrandstandsByCircuitSlug
    })

    expect(canaryRun.status).toBe("canary_wait")
    expect(canaryRun.eligibleSubscribers).toBe(120)
    expect(canaryRun.canaryRecipients).toBe(20)
    expect(canaryRun.resumeAfter).toEqual(
      new Date(week4Date.getTime() + 60 * 60_000)
    )
    expect(fakeTransport.calls).toHaveLength(1)
    expect(fakeTransport.calls[0].messages).toHaveLength(20)

    const sampleMessage = fakeTransport.calls[0].messages[0]
    expect(sampleMessage.from).toBe(
      "PitLane Travel <updates@notifications.pitlanetravel.com>"
    )
    expect(sampleMessage.headers["List-Unsubscribe"]).toContain(
      `${SITE_ORIGIN}/n/u/`
    )
    expect(sampleMessage.headers["List-Unsubscribe-Post"]).toBe(
      "List-Unsubscribe=One-Click"
    )
    for (const line of NEWSLETTER_POSTAL_ADDRESS_LINES) {
      expect(sampleMessage.html).toContain(line)
    }
    expect(sampleMessage.text).toContain(NEWSLETTER_POSTAL_ADDRESS)
    expect(sampleMessage.html).toContain("utm_campaign=weekly-2027-01-07")
    expect(
      scanNewsletter({
        subject: sampleMessage.subject,
        html: sampleMessage.html,
        text: sampleMessage.text
      })
    ).toEqual([])

    clock = new Date(week4Date.getTime() + 30 * 60_000)
    const tooEarly = await resumeDueCanaryIssues({
      store,
      fetch: week4Services.fetch,
      now: () => clock,
      env: { NEWSLETTER_SENDING_ENABLED: "true" },
      origin: SITE_ORIGIN,
      baseUrl: SITE_ORIGIN,
      renderDigest: renderWeeklyDigest,
      transport: fakeTransport.transport,
      buildRecipientLinks: defaultBuildRecipientLinks(),
      getRaceBySlug: week4Services.getRaceBySlug,
      getTicketStateBySlug: week4Services.getTicketStateBySlug,
      getGrandstandsByCircuitSlug: week4Services.getGrandstandsByCircuitSlug
    })
    expect(tooEarly.resumed).toEqual([])
    expect(fakeTransport.calls).toHaveLength(1)

    clock = new Date(week4Date.getTime() + 61 * 60_000)
    const resumedSameDay = await resumeDueCanaryIssues({
      store,
      fetch: week4Services.fetch,
      now: () => clock,
      env: { NEWSLETTER_SENDING_ENABLED: "true" },
      origin: SITE_ORIGIN,
      baseUrl: SITE_ORIGIN,
      renderDigest: renderWeeklyDigest,
      transport: fakeTransport.transport,
      buildRecipientLinks: defaultBuildRecipientLinks(),
      getRaceBySlug: week4Services.getRaceBySlug,
      getTicketStateBySlug: week4Services.getTicketStateBySlug,
      getGrandstandsByCircuitSlug: week4Services.getGrandstandsByCircuitSlug
    })

    // Resend free plan caps at 100/UTC day: 20 canary + 80 main sent on day 1, 20 held for day 2.
    expect(resumedSameDay.resumed).toHaveLength(1)
    expect(resumedSameDay.resumed[0].status).toBe("sending")
    expect(resumedSameDay.resumed[0].mainRecipients).toBe(80)
    expect(resumedSameDay.resumed[0].remainingQueued).toBe(20)
    expect(fakeTransport.calls).toHaveLength(2)

    clock = new Date("2027-01-08T17:15:00.000Z")
    const resumedNextDay = await resumeDueCanaryIssues({
      store,
      fetch: week4Services.fetch,
      now: () => clock,
      env: { NEWSLETTER_SENDING_ENABLED: "true" },
      origin: SITE_ORIGIN,
      baseUrl: SITE_ORIGIN,
      renderDigest: renderWeeklyDigest,
      transport: fakeTransport.transport,
      buildRecipientLinks: defaultBuildRecipientLinks(),
      getRaceBySlug: week4Services.getRaceBySlug,
      getTicketStateBySlug: week4Services.getTicketStateBySlug,
      getGrandstandsByCircuitSlug: week4Services.getGrandstandsByCircuitSlug
    })

    expect(resumedNextDay.resumed).toHaveLength(1)
    expect(resumedNextDay.resumed[0].status).toBe("sent")
    expect(resumedNextDay.resumed[0].mainRecipients).toBe(20)
    expect(fakeTransport.calls).toHaveLength(3)
    expect(state.sends.filter(s => s.slice === "canary")).toHaveLength(20)
    expect(state.sends.filter(s => s.slice === "main")).toHaveLength(100)

    const allRecipients = new Set(
      fakeTransport.calls.flatMap(call => call.messages.map(msg => msg.to))
    )
    expect(allRecipients.size).toBe(120)
    for (const excludedEmail of [
      "instant-only@example.test",
      "pending-reader@example.test",
      "unsubscribed-reader@example.test",
      "bounced-reader@example.test",
      "complained-reader@example.test",
      "suppressed-reader@example.test"
    ]) {
      expect(allRecipients.has(excludedEmail)).toBe(false)
    }
  })
})
