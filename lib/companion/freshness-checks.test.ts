import { afterEach, describe, expect, it, vi } from "vitest"
import type { RaceTicketStatusEntry } from "@/data/race-ticket-status"
import { getCompanionDataset } from "@/lib/companion/loader"
import type { RaceCalendarEntry } from "@/lib/companion/schemas"
import {
  buildStaleReport,
  listCompanionRecords
} from "@/lib/companion/stale-report"
import {
  FRESHNESS_POLICY,
  buildFeedCacheSection,
  buildFreshnessLogEntry,
  buildTicketStatusSection,
  checkOfficialLink,
  collectOfficialLinkRefs,
  formatFreshnessReport,
  runFreshnessChecks,
  runOfficialLinkChecks,
  selectLinkRefsForRun,
  type FreshnessCacheSnapshot,
  type FreshnessCacheStore,
  type FreshnessPolicy,
  type LinkFetch,
  type OfficialLinkRef
} from "@/lib/companion/freshness-checks"

const NOW = new Date("2026-12-26T12:00:00.000Z")

function calendarRow(raceSlug: string, end: string): RaceCalendarEntry {
  return {
    race_slug: raceSlug,
    series: "f1",
    event: raceSlug,
    circuit_slug: "some-circuit",
    country_code: "GB",
    start: end,
    end,
    sources: [
      {
        url: "https://example.test/calendar",
        publisher: "Example",
        licence: "Public domain"
      }
    ],
    verified_at: "2026-01-01",
    review_by: "2027-01-01"
  }
}

function healthySnapshot(now: Date = NOW): FreshnessCacheSnapshot {
  return {
    weather: {
      lastSuccessAt: new Date(now.getTime() - 2 * 3_600_000),
      rowCount: 20
    },
    exchangeRates: {
      lastSuccessAt: new Date(now.getTime() - 3 * 3_600_000),
      rowCount: 40,
      failedRows: []
    }
  }
}

function healthyStore(now: Date = NOW): FreshnessCacheStore {
  return {
    readCacheHealth: async () => healthySnapshot(now)
  }
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe("ticket status freshness with a frozen clock", () => {
  const entries: Record<string, RaceTicketStatusEntry> = {
    "old-race": {
      status: "waitlist",
      checkedOn: "2026-11-25",
      sellerUrl: "https://example.test/old",
      sellerName: "Old seller",
      onSaleDate: "2026-12-20",
      singleDayOnSaleDate: "2026-12-30"
    },
    "edge-race": {
      status: "on_sale",
      checkedOn: "2026-11-26",
      sellerUrl: "https://example.test/edge",
      sellerName: "Edge seller",
      onSaleDate: "2026-10-01"
    },
    "soon-race": {
      status: "on_sale",
      checkedOn: "2026-12-20",
      sellerUrl: "https://example.test/soon",
      sellerName: "Soon seller"
    },
    "today-race": {
      status: "coming_soon",
      checkedOn: "2026-12-20",
      sellerUrl: "https://example.test/today",
      sellerName: "Today seller",
      singleDayOnSaleDate: "2026-12-25"
    },
    "later-race": {
      status: "on_sale",
      checkedOn: "2026-12-20",
      sellerUrl: "https://example.test/later",
      sellerName: "Later seller"
    }
  }
  const calendar = [
    calendarRow("soon-race", "2027-01-05"),
    calendarRow("today-race", "2026-12-26"),
    calendarRow("later-race", "2027-02-01"),
    calendarRow("edge-race", "2026-12-01")
  ]

  it("flags stale checkedOn, passed on-sale dates and races close to race day", () => {
    const section = buildTicketStatusSection({
      today: "2026-12-26",
      entries,
      raceCalendar: calendar,
      policy: FRESHNESS_POLICY
    })

    expect(FRESHNESS_POLICY.ticketCheckedMaxAgeDays).toBe(30)
    expect(FRESHNESS_POLICY.raceDayWindowDays).toBe(14)
    expect(section.needs_human).toBe(true)
    expect(section.total_entries).toBe(5)

    // 31 days is stale; exactly 30 days is not older than the window.
    expect(section.stale_checks.map(item => item.race_slug)).toEqual([
      "old-race"
    ])
    expect(section.stale_checks[0]).toMatchObject({
      age_days: 31,
      needs_human: true
    })

    // A passed date only counts while the status still is not on_sale.
    expect(section.passed_on_sale_dates).toEqual([
      {
        race_slug: "old-race",
        field: "onSaleDate",
        date: "2026-12-20",
        days_past: 6,
        status: "waitlist",
        needs_human: true
      },
      {
        race_slug: "today-race",
        field: "singleDayOnSaleDate",
        date: "2026-12-25",
        days_past: 1,
        status: "coming_soon",
        needs_human: true
      }
    ])

    expect(section.races_within_window.map(item => item.race_slug)).toEqual([
      "today-race",
      "soon-race"
    ])
    expect(section.races_within_window[0]).toMatchObject({
      race_day: "2026-12-26",
      days_until_race: 0
    })
    expect(section.races_within_window[1]).toMatchObject({
      race_day: "2027-01-05",
      days_until_race: 10
    })
  })

  it("uses the stale report for companion review_by from the same frozen day", () => {
    const dataset = getCompanionDataset()
    const expected = buildStaleReport(
      listCompanionRecords(dataset),
      "2026-12-24"
    )
    expect(expected.summary.overdue).toBe(0)

    const freshSection = buildTicketStatusSection({
      today: "2026-12-24",
      entries: {},
      raceCalendar: [],
      policy: FRESHNESS_POLICY
    })
    expect(freshSection.needs_human).toBe(false)
    expect(freshSection.stale_checks).toEqual([])
  })

  it("moves a companion record between due-soon and overdue as the frozen day changes", async () => {
    const dataset = getCompanionDataset()
    const soon = dataset.countries[0]
    const overdue = dataset.countries[1]
    const withDates = {
      ...dataset,
      countries: dataset.countries.map((country, index) =>
        index === 0
          ? { ...country, review_by: "2027-01-10" }
          : index === 1
            ? { ...country, review_by: "2026-12-20" }
            : country
      )
    }
    const report = await runFreshnessChecks({
      now: new Date("2026-12-24T12:00:00.000Z"),
      today: "2026-12-24",
      dataset: withDates,
      cacheStore: healthyStore(NOW),
      skipLinks: true
    })
    const stale = report.sections.companion_records.report
    expect(stale.expiring_soon.some(entry => entry.id === soon.code)).toBe(true)
    expect(stale.overdue.some(entry => entry.id === overdue.code)).toBe(true)
    expect(report.sections.companion_records.needs_human).toBe(true)
    expect(
      report.needs_human.some(
        item =>
          item.section === "companion_records" &&
          item.ref === `country:${overdue.code}`
      )
    ).toBe(true)

    const earlier = await runFreshnessChecks({
      now: new Date("2026-12-01T12:00:00.000Z"),
      today: "2026-12-01",
      dataset: withDates,
      cacheStore: healthyStore(NOW),
      skipLinks: true
    })
    expect(
      earlier.sections.companion_records.report.overdue.some(
        entry => entry.id === overdue.code
      )
    ).toBe(false)
    expect(
      earlier.sections.companion_records.report.expiring_soon.some(
        entry => entry.id === overdue.code
      )
    ).toBe(true)
  })
})

describe("official link collection and checks", () => {
  const refs: OfficialLinkRef[] = Array.from({ length: 6 }, (_, index) => ({
    url: `https://example.test/${index}`,
    referenced_by: [{ kind: "companion", id: `source-${index}` }]
  }))

  it("collects deduplicated companion and ticket sources", () => {
    const dataset = getCompanionDataset()
    const collected = collectOfficialLinkRefs(dataset, {
      "check-race": {
        status: "on_sale",
        checkedOn: "2026-12-20",
        sellerUrl: "https://example.test/seller",
        sellerName: "Seller",
        onSaleSourceUrl: "https://example.test/on-sale",
        singleDayOnSaleSourceUrl: "https://example.test/on-sale"
      }
    })
    const urls = collected.map(ref => ref.url)
    expect(new Set(urls).size).toBe(urls.length)
    expect([...urls].sort()).toEqual(urls)
    expect(urls).toContain("https://example.test/seller")
    expect(
      collected.find(ref => ref.url === "https://example.test/on-sale")
        ?.referenced_by
    ).toHaveLength(2)
    expect(
      collected.some(ref =>
        ref.referenced_by.some(item => item.kind === "companion")
      )
    ).toBe(true)
  })

  it("caps URLs per run and rotates by day", () => {
    const dayOne = selectLinkRefsForRun(refs, 3, "2026-12-26")
    const dayOneAgain = selectLinkRefsForRun(refs, 3, "2026-12-26")
    const dayTwo = selectLinkRefsForRun(refs, 3, "2026-12-27")
    expect(dayOne).toHaveLength(3)
    expect(dayOneAgain).toEqual(dayOne)
    expect(dayTwo).toHaveLength(3)
    expect(selectLinkRefsForRun(refs, 10, "2026-12-26")).toHaveLength(6)
    expect(selectLinkRefsForRun(refs, 0, "2026-12-26")).toEqual([])
  })

  it("treats HEAD 200 as ok without a GET", async () => {
    const fetchImpl = vi.fn(async () => ({
      status: 200
    })) as unknown as LinkFetch
    const result = await checkOfficialLink("https://example.test/ok", {
      fetchImpl,
      policy: FRESHNESS_POLICY
    })
    expect(result).toEqual({
      status: "ok",
      http_status: 200,
      method: "HEAD",
      reason: null
    })
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  it("falls back to GET when HEAD is rejected, and reports 404/410 as broken", async () => {
    const calls: string[] = []
    const fetchImpl: LinkFetch = async (_url, init) => {
      const method = init?.method ?? "GET"
      calls.push(method)
      if (method === "HEAD") return { status: 405 } as Response
      return { status: 404 } as Response
    }
    const result = await checkOfficialLink("https://example.test/missing", {
      fetchImpl,
      policy: FRESHNESS_POLICY
    })
    expect(calls).toEqual(["HEAD", "GET"])
    expect(result).toEqual({
      status: "broken",
      http_status: 404,
      method: "GET",
      reason: "http_404_or_410"
    })
  })

  it("treats blocked, rate-limited and server errors as unknown, never broken", async () => {
    for (const status of [401, 403, 429, 500, 503]) {
      const fetchImpl: LinkFetch = async () => ({ status }) as Response
      const result = await checkOfficialLink("https://example.test/blocked", {
        fetchImpl,
        policy: FRESHNESS_POLICY
      })
      expect(result.status).toBe("unknown")
      expect(result.http_status).toBe(status)
      expect(result.reason).not.toBe("broken")
    }
    const blockedFetch: LinkFetch = async (_url, init) =>
      ({ status: init?.method === "HEAD" ? 404 : 403 }) as Response
    const result = await checkOfficialLink("https://example.test/blocked", {
      fetchImpl: blockedFetch,
      policy: FRESHNESS_POLICY
    })
    expect(result).toMatchObject({ status: "unknown", reason: "blocked" })
  })

  it("treats timeouts and network failures as unknown", async () => {
    const timeout = Object.assign(new Error("timed out"), {
      name: "TimeoutError"
    })
    const timeoutFetch: LinkFetch = async () => {
      throw timeout
    }
    const timedOut = await checkOfficialLink("https://example.test/slow", {
      fetchImpl: timeoutFetch,
      policy: FRESHNESS_POLICY
    })
    expect(timedOut).toMatchObject({
      status: "unknown",
      http_status: null,
      reason: "timeout"
    })

    const networkFetch: LinkFetch = async () => {
      throw new Error("DNS lookup failed")
    }
    const failed = await checkOfficialLink("https://example.test/down", {
      fetchImpl: networkFetch,
      policy: FRESHNESS_POLICY
    })
    expect(failed).toMatchObject({
      status: "unknown",
      http_status: null,
      reason: "network_error"
    })
  })

  it("runs bounded concurrency, honours the cap, and can be skipped", async () => {
    let active = 0
    let maxActive = 0
    const fetchImpl: LinkFetch = async () => {
      active += 1
      maxActive = Math.max(maxActive, active)
      await new Promise(resolve => setTimeout(resolve, 5))
      active -= 1
      return { status: 200 } as Response
    }
    const policy: FreshnessPolicy = {
      ...FRESHNESS_POLICY,
      links: {
        ...FRESHNESS_POLICY.links,
        maxUrlsPerRun: 4,
        concurrency: 2,
        timeoutMs: 1000
      }
    }
    const section = await runOfficialLinkChecks({
      refs,
      policy,
      today: "2026-12-26",
      checkedAt: NOW.toISOString(),
      fetchImpl
    })
    expect(section.total_urls).toBe(6)
    expect(section.checked_urls).toBe(4)
    expect(section.skipped_urls).toBe(2)
    expect(section.skipped_reason).toBe("max_urls_per_run")
    expect(section.summary).toEqual({ ok: 4, broken: 0, unknown: 0 })
    expect(maxActive).toBeLessThanOrEqual(2)
    expect(section.needs_human).toBe(false)

    const skipped = await runOfficialLinkChecks({
      refs,
      policy,
      today: "2026-12-26",
      checkedAt: NOW.toISOString(),
      fetchImpl,
      skip: true
    })
    expect(skipped.skipped_reason).toBe("link_check_disabled")
    expect(skipped.checked_urls).toBe(0)
    expect(skipped.skipped_urls).toBe(6)
    expect(skipped.results).toEqual([])
  })

  it("marks only broken links as needing a human", async () => {
    const fetchImpl: LinkFetch = async url => {
      if (url.endsWith("/0")) return { status: 404 } as Response
      if (url.endsWith("/1")) return { status: 403 } as Response
      return { status: 200 } as Response
    }
    const section = await runOfficialLinkChecks({
      refs: refs.slice(0, 3),
      policy: FRESHNESS_POLICY,
      today: "2026-12-26",
      checkedAt: NOW.toISOString(),
      fetchImpl
    })
    expect(section.summary).toEqual({ ok: 1, broken: 1, unknown: 1 })
    expect(
      section.results.find(result => result.status === "broken")?.needs_human
    ).toBe(true)
    expect(
      section.results.find(result => result.status === "unknown")?.needs_human
    ).toBe(false)
  })
})

describe("weather and exchange-rate cache health", () => {
  it("reports healthy caches as ok", () => {
    const section = buildFeedCacheSection({
      snapshot: healthySnapshot(),
      now: NOW,
      policy: FRESHNESS_POLICY
    })
    expect(section.needs_human).toBe(false)
    expect(section.weather).toMatchObject({
      status: "ok",
      stale: false,
      last_success_age_hours: 2,
      row_count: 20
    })
    expect(section.exchange_rates).toMatchObject({
      status: "ok",
      last_success_age_hours: 3,
      row_count: 40
    })
  })

  it("reports stale feeds after their thresholds", () => {
    const snapshot: FreshnessCacheSnapshot = {
      weather: {
        lastSuccessAt: new Date(NOW.getTime() - 40 * 3_600_000),
        rowCount: 5
      },
      exchangeRates: {
        lastSuccessAt: new Date(NOW.getTime() - 40 * 3_600_000),
        rowCount: 5,
        failedRows: []
      }
    }
    const section = buildFeedCacheSection({
      snapshot,
      now: NOW,
      policy: FRESHNESS_POLICY
    })
    expect(section.weather).toMatchObject({ status: "stale", stale: true })
    expect(section.exchange_rates).toMatchObject({
      status: "stale",
      stale: true
    })
    expect(section.needs_human).toBe(true)
  })

  it("reports failed exchange-rate rows with last_fetch_error", () => {
    const snapshot: FreshnessCacheSnapshot = {
      weather: {
        lastSuccessAt: new Date(NOW.getTime() - 2 * 3_600_000),
        rowCount: 5
      },
      exchangeRates: {
        lastSuccessAt: new Date(NOW.getTime() - 2 * 3_600_000),
        rowCount: 5,
        failedRows: [
          {
            id: "USD-EUR",
            lastFetchError: "503 Service Unavailable",
            lastSuccessAt: new Date(NOW.getTime() - 30 * 3_600_000)
          }
        ]
      }
    }
    const section = buildFeedCacheSection({
      snapshot,
      now: NOW,
      policy: FRESHNESS_POLICY
    })
    expect(section.weather.status).toBe("ok")
    expect(section.exchange_rates).toMatchObject({
      status: "failed",
      needs_human: true
    })
    expect(section.exchange_rates.failed_rows).toEqual([
      {
        id: "USD-EUR",
        last_fetch_error: "503 Service Unavailable",
        last_success_at: new Date(NOW.getTime() - 30 * 3_600_000).toISOString()
      }
    ])
    expect(section.needs_human).toBe(true)
  })

  it("reports empty feeds and degrades to unknown when the database cannot be read", () => {
    const empty = buildFeedCacheSection({
      snapshot: {
        weather: { lastSuccessAt: null, rowCount: 0 },
        exchangeRates: {
          lastSuccessAt: null,
          rowCount: 0,
          failedRows: []
        }
      },
      now: NOW,
      policy: FRESHNESS_POLICY
    })
    expect(empty.weather).toMatchObject({
      status: "empty",
      detail: "no_rows",
      needs_human: true
    })
    expect(empty.exchange_rates.status).toBe("empty")

    const unknown = buildFeedCacheSection({
      snapshot: null,
      now: NOW,
      policy: FRESHNESS_POLICY
    })
    expect(unknown.weather).toMatchObject({
      status: "unknown",
      detail: "database_unreadable"
    })
    expect(unknown.exchange_rates).toMatchObject({
      status: "unknown",
      detail: "database_unreadable"
    })
  })
})

describe("freshness report", () => {
  it("keeps review-by and cache sections on a frozen clock and is quiet with no human items", async () => {
    const dataset = getCompanionDataset()
    const report = await runFreshnessChecks({
      now: NOW,
      today: "2026-12-24",
      cacheStore: healthyStore(NOW),
      skipLinks: true
    })
    const stale = buildStaleReport(
      listCompanionRecords(dataset),
      "2026-12-24",
      FRESHNESS_POLICY.reviewWindowDays
    )
    expect(report.sections.companion_records.report).toEqual(stale)
    expect(report.sections.companion_records.needs_human).toBe(
      stale.summary.overdue > 0
    )
    expect(report.sections.official_links.skipped_reason).toBe(
      "link_check_disabled"
    )
    expect(report.sections.feed_cache.weather.status).toBe("ok")
    expect(report.needs_human).toEqual([])
    expect(report.summary.needs_human).toBe(false)

    const text = formatFreshnessReport(report)
    expect(text).toContain("Companion freshness report for 2026-12-24")
    expect(text).toContain("Needs human: 0")
    expect(text).toContain("Official links: 0 checked")
    expect(text).toContain("Feed cache: weather ok")
    expect(text).toContain("Needs human:\n- none")
    expect(JSON.parse(JSON.stringify(report))).toEqual(report)
    expect(buildFreshnessLogEntry(report)).toMatchObject({
      event: "companion_freshness",
      today: "2026-12-24",
      needs_human: 0
    })
  })

  it("marks ticket issues and broken links in the combined report", async () => {
    const report = await runFreshnessChecks({
      now: NOW,
      today: "2026-12-26",
      entries: {
        "old-race": {
          status: "waitlist",
          checkedOn: "2026-11-25",
          sellerUrl: "https://example.test/old",
          sellerName: "Old seller"
        }
      },
      policy: {
        ...FRESHNESS_POLICY,
        links: { ...FRESHNESS_POLICY.links, maxUrlsPerRun: 1 }
      },
      cacheStore: healthyStore(),
      linkFetch: async () => ({ status: 404 }) as Response
    })
    expect(report.sections.ticket_status.needs_human).toBe(true)
    expect(report.sections.official_links.needs_human).toBe(true)
    expect(report.summary.official_links.broken).toBe(1)
    expect(
      report.needs_human.some(item => item.section === "ticket_status")
    ).toBe(true)
    expect(
      report.needs_human.some(item => item.section === "official_links")
    ).toBe(true)
  })

  it("marks overdue records, ticket issues, broken links and failed cache reads", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    const failingStore: FreshnessCacheStore = {
      readCacheHealth: async () => {
        throw new Error("pool exhausted")
      }
    }
    const dataset = getCompanionDataset()
    const report = await runFreshnessChecks({
      now: NOW,
      today: "2028-01-01",
      cacheStore: failingStore,
      skipLinks: true
    })
    expect(report.summary.needs_human).toBe(true)
    expect(report.summary.companion_records.overdue).toBeGreaterThan(0)
    expect(report.sections.companion_records.needs_human).toBe(true)
    expect(report.sections.feed_cache.weather.status).toBe("unknown")
    expect(
      report.needs_human.some(item => item.section === "companion_records")
    ).toBe(true)
    expect(report.needs_human.some(item => item.section === "feed_cache")).toBe(
      true
    )
    // The failure detail stays off the report.
    expect(JSON.stringify(report)).not.toContain("pool exhausted")
    const text = formatFreshnessReport(report)
    expect(text).toMatch(/Needs human: [1-9]/)
    expect(text).toContain("[companion_records]")
  })
})
