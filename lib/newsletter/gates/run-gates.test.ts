import { describe, expect, it, vi } from "vitest"
import { NEWSLETTER_POSTAL_ADDRESS } from "@/config/newsletter"
import { runGates, type RunGatesDeps } from "./run-gates"
import { fetchMock, textResponse, validItem } from "./test-utils"
import type { RaceRow } from "./g5-database-match"

const NOW = new Date("2027-01-16T12:00:00.000Z")

const RACE: RaceRow = {
  slug: "belgian-grand-prix-2027-f1-2027",
  status: "cancelled",
  date: new Date("2027-08-29T00:00:00.000Z")
}

const PAGE_HTML =
  '<script type="application/ld+json">{"name":"Belgian Grand Prix 2027","startDate":"2027-08-29T00:00:00.000Z","eventStatus":"https://schema.org/EventCancelled"}</script>'

const COMPLETE_FOOTER = {
  senderName: "PitLane Travel",
  postalAddress: NEWSLETTER_POSTAL_ADDRESS,
  unsubscribeUrl: "https://www.pitlanetravel.com/n/unsubscribe/test",
  preferencesUrl: "https://www.pitlanetravel.com/n/preferences/test",
  reasonLine: "You are receiving this because you subscribed."
}

const passingItem = (id = "item-1") =>
  validItem({
    id,
    changeType: "cancelled",
    secondarySourceUrl: "https://example.com/spa-cancelled",
    factKey: "race_status",
    factValue: { race_status: "cancelled" },
    sourceCheckedAt: new Date("2027-01-16T11:00:00.000Z")
  })

function fullDeps(overrides: Partial<RunGatesDeps> = {}): RunGatesDeps {
  const base: RunGatesDeps = {
    fetch: fetchMock(url =>
      url.includes("pitlanetravel.com")
        ? textResponse(PAGE_HTML)
        : textResponse("The race is cancelled.")
    ),
    now: () => NOW,
    getRaceBySlug: async slug => (slug === RACE.slug ? RACE : null),
    rendered: {
      subject: "Belgian Grand Prix 2027 update",
      preheader: "Tickets on sale",
      html: "<p>Tickets are on sale.</p>",
      text: "Tickets are on sale.",
      links: ["https://example.com/spa-tickets"],
      footer: COMPLETE_FOOTER
    },
    settings: { sendingEnabled: true, dailySendCap: 10000 },
    env: { NEWSLETTER_SENDING_ENABLED: "true" },
    paused: false,
    sentToday: 1,
    writeResult: vi.fn(async () => {})
  }
  return { ...base, ...overrides }
}

const ISSUE = { id: "issue-1", issueKey: "weekly-2027-01-16", kind: "weekly" }

describe("run-gates", () => {
  it("passes when every gate passes and writes one result per gate", async () => {
    const deps = fullDeps()
    const result = await runGates(ISSUE, [passingItem()], deps)

    expect(result.passed).toBe(true)
    expect(result.failures).toEqual([])
    // 4 item gates + 4 issue gates.
    expect(deps.writeResult).toHaveBeenCalledTimes(8)
    expect(result.results).toHaveLength(8)
  })

  it("fails and holds when a source is stale", async () => {
    const item = passingItem()
    item.sourceCheckedAt = new Date("2027-01-15T11:00:00.000Z")
    const result = await runGates(ISSUE, [item], fullDeps())

    expect(result.passed).toBe(false)
    expect(result.failures.map(f => f.gate)).toContain("g1_source_fresh")
    expect(
      result.failures.find(f => f.gate === "g1_source_fresh")?.holdReason
    ).toMatch(/hours ago/)
  })

  it("fails on an empty postal address", async () => {
    const deps = fullDeps({
      rendered: {
        subject: "x",
        footer: {
          ...COMPLETE_FOOTER,
          postalAddress: ""
        }
      }
    })
    const result = await runGates(ISSUE, [passingItem()], deps)

    expect(result.passed).toBe(false)
    expect(result.failures.map(f => f.gate)).toContain("g6_footer")
  })

  it("fails on a leak in the rendered content", async () => {
    const toolName = "Gr" + "awk"
    const deps = fullDeps({
      rendered: {
        subject: `Reviewed by ${toolName}`,
        footer: COMPLETE_FOOTER
      }
    })
    const result = await runGates(ISSUE, [passingItem()], deps)

    expect(result.passed).toBe(false)
    expect(result.failures.map(f => f.gate)).toContain("g4_leak_scan")
  })

  it("fails closed when a gate errors", async () => {
    const deps = fullDeps({
      now: () => {
        throw new Error("clock broken")
      }
    })
    const result = await runGates(ISSUE, [passingItem()], deps)

    expect(result.passed).toBe(false)
    const failed = result.failures.find(f => f.gate === "g1_source_fresh")
    expect(failed?.holdReason).toMatch(/errored: clock broken/)
  })

  it("runs item gates once per item", async () => {
    const deps = fullDeps()
    const result = await runGates(
      ISSUE,
      [passingItem(), passingItem("item-2")],
      deps
    )
    expect(result.results).toHaveLength(12)
    expect(deps.writeResult).toHaveBeenCalledTimes(12)
  })

  it("fails closed when no race reader is configured", async () => {
    const deps = fullDeps({ getRaceBySlug: undefined })
    const result = await runGates(ISSUE, [passingItem()], deps)
    expect(result.passed).toBe(false)
    expect(result.failures.map(f => f.gate)).toContain("g5_database_match")
  })
})
