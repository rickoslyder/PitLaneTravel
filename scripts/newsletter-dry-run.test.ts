import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { afterEach, describe, expect, it } from "vitest"
import { renderWeeklyDigest } from "@/components/emails/newsletter-weekly-digest"
import type {
  SelectNlItem,
  SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import { scanNewsletter } from "@/lib/newsletter/leak-scan"
import {
  createFakeTransport,
  createInMemoryRunWeeklyIssueStore,
  defaultBuildRecipientLinks,
  runWeeklyIssue
} from "@/lib/newsletter/run-weekly-issue"
import { leaksInText } from "@/lib/public-content-hygiene"
import { SITE_ORIGIN } from "@/lib/site-metadata"
import {
  assertSafeDryRunEnvironment,
  buildDryRunSettings,
  buildDryRunSubscribers,
  buildDryRunWeeks,
  createDryRunFixtureServices,
  parseDryRunCliArgs,
  runDryRunHarness,
  type DryRunHarnessSummary,
  type DryRunItemFixture
} from "./newsletter-dry-run"

const FAKE_REAL_POSTAL_ADDRESS =
  "PitLane Travel Ltd, 100 Trackside House, London EC1A 1BB, United Kingdom"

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
  it("runs three consecutive Thursday dry runs into a temp directory and passes every check", async () => {
    const outDir = makeTempDir("pitlane-nl-dry-run-")
    const summary = await runDryRunHarness({ outDir, env: {} })

    expect(summary.overallPassed).toBe(true)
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

    for (const run of summary.runs) {
      expect(run.status).toBe("dry_run")
      expect(run.transportCalls).toBe(0)
      expect(run.itemCount).toBeGreaterThanOrEqual(6)
      expect(run.itemCount).toBeLessThanOrEqual(10)
      expect(run.allPassed).toBe(true)
      expect(run.unexpectedGateFailures).toEqual([])
      expect(
        run.expectedDryRunGateFailures.map(record => record.gate).sort()
      ).toEqual(["g6_footer", "g8_kill_switch"])

      for (const [name, check] of Object.entries(run.checks)) {
        expect(check.passed, `run-${run.runNumber} ${name}: ${check.detail}`).toBe(
          true
        )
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

    const summaryJsonPath = path.join(outDir, "summary.json")
    const summaryMdPath = path.join(outDir, "summary.md")
    expect(existsSync(summaryJsonPath)).toBe(true)
    expect(existsSync(summaryMdPath)).toBe(true)

    const parsedSummary = JSON.parse(
      readFileSync(summaryJsonPath, "utf8")
    ) as DryRunHarnessSummary
    expect(parsedSummary.overallPassed).toBe(true)

    const summaryMd = readFileSync(summaryMdPath, "utf8")
    expect(summaryMd).toContain("weekly-2026-12-17")
    expect(summaryMd).toContain("weekly-2026-12-24")
    expect(summaryMd).toContain("weekly-2026-12-31")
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

  function buildWeek4Item(sendDate: Date): DryRunItemFixture {
    const checkedAt = new Date(sendDate.getTime() - 4 * 3_600_000)
    const item: SelectNlItem = {
      id: "wk4-f1-australia-onsale",
      changeType: "on-sale",
      seriesKey: "f1",
      circuitKey: "albert-park-circuit",
      raceKey: "race:australian-grand-prix-2027-f1-2027",
      headline: "Australian Grand Prix 2027 Brabham Stand seats on sale",
      body: "Albert Park released additional Brabham Stand four-day tickets ahead of March 14, 2027.",
      factKey: "ticket_state",
      factValue: { ticket_state: "on_sale" },
      pagePath: "/races/australian-grand-prix-2027-f1-2027",
      officialSourceUrl:
        "https://official.example.test/albert-park/2027-tickets",
      secondarySourceUrl: null,
      sourceCheckedAt: checkedAt,
      confidence: "high",
      status: "verified",
      holdReason: null,
      createdAt: checkedAt,
      updatedAt: checkedAt
    }
    return {
      item,
      sourceText: "Australian Grand Prix 2027 Brabham Stand is on_sale.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "Australian Grand Prix 2027",
        startDate: "2027-03-14T04:00:00.000Z",
        eventStatus: "https://schema.org/EventScheduled",
        ticket_state: "on_sale"
      },
      race: {
        slug: "australian-grand-prix-2027-f1-2027",
        status: "upcoming",
        date: new Date("2027-03-14T04:00:00.000Z"),
        weekendStart: new Date("2027-03-11T22:00:00.000Z"),
        weekendEnd: new Date("2027-03-14T08:00:00.000Z"),
        round: 1,
        cancellationReason: null
      }
    }
  }

  it("completes three dry runs with zero transport calls, then runs the 4th issue through the canary against the fake transport only", async () => {
    const weeks = buildDryRunWeeks()
    const week4Date = new Date("2027-01-07T15:00:00.000Z")
    const week4Item = buildWeek4Item(week4Date)
    const services = createDryRunFixtureServices([
      ...weeks,
      {
        runNumber: 4,
        dateIso: "2026-12-31",
        sendDate: week4Date,
        items: [week4Item]
      }
    ])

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
      for (const entry of week.items) {
        state.items.set(entry.item.id, { ...entry.item })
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
        getRaceBySlug: services.getRaceBySlug
      })
      expect(dryRunResult.status).toBe("dry_run")
    }

    expect(state.settings?.dryRunIssuesRemaining).toBe(0)
    expect(state.sends).toHaveLength(0)

    for (const existing of state.items.values()) {
      if (existing.status === "verified") existing.status = "published"
    }
    state.items.set(week4Item.item.id, { ...week4Item.item })

    state.settings!.sendingEnabled = true
    state.settings!.postalAddress = FAKE_REAL_POSTAL_ADDRESS

    const fakeTransport = createFakeTransport()
    let clock = week4Date

    const canaryRun = await runWeeklyIssue({
      store,
      fetch: services.fetch,
      now: () => clock,
      sendDate: week4Date,
      env: { NEWSLETTER_SENDING_ENABLED: "true" },
      origin: SITE_ORIGIN,
      baseUrl: SITE_ORIGIN,
      renderDigest: renderWeeklyDigest,
      transport: fakeTransport.transport,
      buildRecipientLinks: defaultBuildRecipientLinks(),
      getRaceBySlug: services.getRaceBySlug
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
    expect(sampleMessage.html).toContain(FAKE_REAL_POSTAL_ADDRESS)
    expect(sampleMessage.html).toContain("utm_campaign=weekly-2027-01-07")
    expect(
      scanNewsletter({
        subject: sampleMessage.subject,
        html: sampleMessage.html,
        text: sampleMessage.text
      })
    ).toEqual([])

    clock = new Date(week4Date.getTime() + 30 * 60_000)
    const tooEarly = await runWeeklyIssue({
      store,
      fetch: services.fetch,
      now: () => clock,
      sendDate: week4Date,
      env: { NEWSLETTER_SENDING_ENABLED: "true" },
      origin: SITE_ORIGIN,
      baseUrl: SITE_ORIGIN,
      renderDigest: renderWeeklyDigest,
      transport: fakeTransport.transport,
      buildRecipientLinks: defaultBuildRecipientLinks(),
      getRaceBySlug: services.getRaceBySlug,
      issueId: canaryRun.issueId!
    })
    expect(tooEarly.status).toBe("waiting")
    expect(fakeTransport.calls).toHaveLength(1)

    clock = new Date(week4Date.getTime() + 61 * 60_000)
    const mainRun = await runWeeklyIssue({
      store,
      fetch: services.fetch,
      now: () => clock,
      sendDate: week4Date,
      env: { NEWSLETTER_SENDING_ENABLED: "true" },
      origin: SITE_ORIGIN,
      baseUrl: SITE_ORIGIN,
      renderDigest: renderWeeklyDigest,
      transport: fakeTransport.transport,
      buildRecipientLinks: defaultBuildRecipientLinks(),
      getRaceBySlug: services.getRaceBySlug,
      issueId: canaryRun.issueId!
    })

    expect(mainRun.status).toBe("sent")
    expect(mainRun.mainRecipients).toBe(100)
    expect(fakeTransport.calls).toHaveLength(2)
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
