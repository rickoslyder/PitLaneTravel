import { readFileSync } from "node:fs"
import path from "node:path"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const actionMocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  loadAdminNewsletterOverview: vi.fn()
}))

vi.mock("@/lib/auth", async importOriginal => {
  const actual = await importOriginal<typeof import("@/lib/auth")>()
  return {
    ...actual,
    requireAdmin: actionMocks.requireAdmin
  }
})

import {
  NEWSLETTER_PLAN_WARNING_THRESHOLD,
  NEWSLETTER_POSTAL_ADDRESS,
  NEWSLETTER_RESEND_DAILY_CAP,
  NEWSLETTER_RESEND_MONTHLY_CAP
} from "@/config/newsletter"
import type {
  SelectNlGateResult,
  SelectNlIssue,
  SelectNlItem,
  SelectNlSetting,
  SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import { getAdminNewsletterOverviewAction } from "@/actions/db/newsletter-admin-actions"
import { AuthError } from "@/lib/auth"
import { COUNTED_SENT_STATUSES } from "./digest-model"
import { fetchMock, textResponse } from "./gates/test-utils"
import {
  ADMIN_COUNTED_SENT_STATUSES,
  buildAdminNewsletterOverview,
  extractSafeHttpUrl,
  extractSafeInternalPath,
  formatAdminDateTime,
  formatGateDetailLines,
  parseDryRunReport,
  selectAdminIssue
} from "./admin-overview-model"
import {
  loadAdminNewsletterOverview,
  type AdminNewsletterStore
} from "./admin-overview"
import {
  createInMemoryRunWeeklyIssueStore,
  runWeeklyIssue
} from "./run-weekly-issue"
import { evaluateSendingState } from "./settings"

const BASE_NOW = new Date("2027-03-11T15:00:00.000Z")

function makeSettings(
  overrides: Partial<SelectNlSetting> = {}
): SelectNlSetting {
  return {
    id: 1,
    sendingEnabled: false,
    dryRunIssuesRemaining: 3,
    dailySendCap: NEWSLETTER_RESEND_DAILY_CAP,
    canaryPercent: 5,
    canaryMin: 20,
    canaryMax: 200,
    canaryWaitMinutes: 60,
    bouncePausePct: "2.00",
    complaintPausePct: "0.10",
    complaintStopPct: "0.30",
    maxAlertsPerSubscriberPerDay: 1,
    postalAddress: NEWSLETTER_POSTAL_ADDRESS,
    senderName: "PitLane Travel",
    senderAddress: "updates@notifications.pitlanetravel.com",
    createdAt: BASE_NOW,
    updatedAt: BASE_NOW,
    ...overrides
  }
}

function makeIssue(overrides: Partial<SelectNlIssue> = {}): SelectNlIssue {
  return {
    id: "issue-0001",
    kind: "weekly",
    issueKey: "weekly-2027-03-11",
    status: "dry_run",
    scheduledFor: BASE_NOW,
    sentAt: null,
    holdReason: null,
    dryRunReport: null,
    resumeAfter: null,
    createdAt: BASE_NOW,
    updatedAt: BASE_NOW,
    ...overrides
  }
}

function makeItem(overrides: Partial<SelectNlItem> = {}): SelectNlItem {
  return {
    id: "item-0001",
    changeType: "on-sale",
    seriesKey: "f1",
    circuitKey: "circuit-de-spa-francorchamps",
    raceKey: "race:belgian-grand-prix-2027-f1-2027",
    headline: "Belgian Grand Prix 2027 grandstand seats open for general sale",
    body: "General sale opened on March 10, 2027 via the official circuit box office.",
    factKey: "ticket_status",
    factValue: { ticket_status: "on_sale" },
    pagePath: "/races/belgian-grand-prix-2027-f1-2027",
    officialSourceUrl: "https://www.spagrandprix.com/en/tickets",
    secondarySourceUrl: null,
    sourceCheckedAt: new Date("2027-03-11T09:00:00.000Z"),
    confidence: "high",
    status: "verified",
    holdReason: null,
    createdAt: BASE_NOW,
    updatedAt: BASE_NOW,
    ...overrides
  }
}

function makeSubscriber(index: number): SelectNlSubscriber {
  return {
    id: `sub-${String(index).padStart(4, "0")}`,
    email: `reader-${String(index).padStart(4, "0")}@example.test`,
    userId: null,
    status: "active",
    confirmedAt: new Date("2027-03-01T10:00:00.000Z"),
    unsubscribedAt: null,
    frequencyInstant: false,
    frequencyWeekly: true,
    frequencyMonthly: false,
    canaryBucket: index % 100,
    countryHint: "GB",
    createdAt: new Date("2027-03-01T09:00:00.000Z"),
    updatedAt: new Date("2027-03-01T09:00:00.000Z")
  }
}

function makeStore(
  overrides: Partial<AdminNewsletterStore> = {}
): AdminNewsletterStore {
  return {
    readSettings: async () => makeSettings(),
    listIssues: async () => [],
    listIssueItems: async () => [],
    listGateResults: async () => [],
    listSendCounts: async () => [],
    listSubscriberCounts: async () => [],
    ...overrides
  }
}

beforeEach(() => {
  actionMocks.requireAdmin.mockReset()
})

describe("admin newsletter overview helpers", () => {
  it("keeps client-imported overview model free of node built-ins and aligned with COUNTED_SENT_STATUSES", () => {
    expect([...ADMIN_COUNTED_SENT_STATUSES]).toEqual([...COUNTED_SENT_STATUSES])
    const modelSource = readFileSync(
      path.join(process.cwd(), "lib/newsletter/admin-overview-model.ts"),
      "utf8"
    )
    expect(modelSource).not.toMatch(/from\s+["']node:/)
    expect(modelSource).not.toContain("digest-model")
    expect(modelSource).not.toContain("server-only")
  })

  it("formats timestamps in US month-first UTC house style", () => {
    expect(formatAdminDateTime(new Date("2027-03-11T15:05:00.000Z"))).toBe(
      "March 11, 2027, 15:05 UTC"
    )
    expect(formatAdminDateTime(null)).toBe("—")
    expect(formatAdminDateTime("not-a-date")).toBe("—")
  })

  it("blocks unsafe URL schemes and protocol-relative internal paths", () => {
    expect(extractSafeHttpUrl("https://www.formula1.com/en")).toBe(
      "https://www.formula1.com/en"
    )
    expect(extractSafeHttpUrl("javascript:alert(1)")).toBeNull()
    expect(extractSafeHttpUrl("data:text/html,<h1>x</h1>")).toBeNull()
    expect(
      extractSafeInternalPath("/races/belgian-grand-prix-2027-f1-2027")
    ).toBe("/races/belgian-grand-prix-2027-f1-2027")
    expect(extractSafeInternalPath("//evil.example.test/phish")).toBeNull()
    expect(extractSafeInternalPath("https://evil.example.test")).toBeNull()
  })

  it("formats detail lines for all send gates", () => {
    expect(
      formatGateDetailLines("g1_source_fresh", {
        ageHours: 26.4,
        maxAgeHours: 24,
        url: "https://official.example.test/schedule"
      })
    ).toEqual([
      "URL: https://official.example.test/schedule",
      "Source age: 26.4 hours (limit 24h)"
    ])

    expect(
      formatGateDetailLines("g3_links", {
        linksChecked: 3,
        failed: [
          {
            url: "https://broken.example.test/tickets",
            method: "get",
            finalStatus: 404,
            ok: false
          }
        ]
      })
    ).toEqual([
      "Failed link: https://broken.example.test/tickets — HTTP 404",
      "Checked 3 links"
    ])

    expect(
      formatGateDetailLines("g6_footer", {
        problems: ["missing postal address"]
      })
    ).toEqual(["Problem: missing postal address"])

    expect(
      formatGateDetailLines("g8_kill_switch", {
        sendingEnabled: false,
        paused: true,
        sentToday: 42,
        dailySendCap: NEWSLETTER_RESEND_DAILY_CAP,
        sentThisMonth: 420,
        monthlySendCap: NEWSLETTER_RESEND_MONTHLY_CAP
      })
    ).toEqual([
      "DB sending_enabled: off",
      "Auto-pause active: yes",
      `Daily send volume: 42 / ${NEWSLETTER_RESEND_DAILY_CAP.toLocaleString("en-US")}`,
      `Monthly send volume: 420 / ${NEWSLETTER_RESEND_MONTHLY_CAP.toLocaleString("en-US")}`
    ])
  })

  it("parses valid dry-run reports and ignores malformed JSONB payloads", () => {
    expect(parseDryRunReport(null)).toBeNull()
    expect(parseDryRunReport("invalid")).toBeNull()
    expect(parseDryRunReport({})).toBeNull()

    const parsed = parseDryRunReport({
      renderedAt: "2027-03-11T15:00:00.000Z",
      subject: "PitLane Travel weekly roundup: March 11, 2027",
      previewText: "Confirmed updates",
      html: "<html><body>Hello</body></html>",
      text: "Hello plain text",
      itemCount: 2,
      recipientSummary: {
        eligibleSubscribers: 120,
        wouldBeCanarySize: 20,
        distinctVariants: 4
      },
      gateReport: [
        {
          issueId: "issue-1",
          itemId: null,
          gate: "g4_leak_scan",
          passed: true,
          detail: { fieldsScanned: 6 }
        }
      ]
    })

    expect(parsed).not.toBeNull()
    expect(parsed?.subject).toBe(
      "PitLane Travel weekly roundup: March 11, 2027"
    )
    expect(parsed?.recipientSummary).toEqual({
      eligibleSubscribers: 120,
      wouldBeCanarySize: 20,
      distinctVariants: 4
    })
    expect(parsed?.gateReport).toHaveLength(1)
  })
})

describe("loadAdminNewsletterOverview", () => {
  it("reports kill-switch blockers clearly with default phase-1 settings", async () => {
    const overview = await loadAdminNewsletterOverview({
      env: {},
      store: makeStore()
    })

    expect(overview.loadError).toBeNull()
    expect(overview.killSwitch.sendingAllowed).toBe(false)
    expect(overview.killSwitch.dbFlag).toBe("disabled")
    expect(overview.killSwitch.envFlag).toBe("disabled")
    expect(overview.killSwitch.postalAddressStatus).toBe("configured")
    expect(overview.killSwitch.postalAddressDisplay).toBe(
      NEWSLETTER_POSTAL_ADDRESS
    )
    expect(overview.killSwitch.senderIdentityStatus).toBe("configured")
    expect(overview.killSwitch.dryRunIssuesRemaining).toBe(3)
    expect(overview.killSwitch.reasons).toEqual([
      "db_sending_disabled",
      "env_sending_disabled"
    ])
    expect(overview.planCap.dailyCap).toBe(NEWSLETTER_RESEND_DAILY_CAP)
    expect(overview.planCap.monthlyCap).toBe(NEWSLETTER_RESEND_MONTHLY_CAP)
    expect(overview.planCap.warningThreshold).toBe(
      NEWSLETTER_PLAN_WARNING_THRESHOLD
    )
    expect(overview.planCap.warnings).toEqual([])
    expect(overview.issues).toEqual([])
  })

  it("blocks sending when postal address is empty", async () => {
    const overview = await loadAdminNewsletterOverview({
      env: { NEWSLETTER_SENDING_ENABLED: "true" },
      store: makeStore({
        readSettings: async () =>
          makeSettings({
            sendingEnabled: true,
            postalAddress: ""
          })
      })
    })

    expect(overview.killSwitch.sendingAllowed).toBe(false)
    expect(overview.killSwitch.postalAddressStatus).toBe("missing")
    expect(overview.killSwitch.reasons).toEqual(["postal_address_missing"])
  })

  it("flags plan-cap warnings when active subscribers reach 80 or projected issue size exceeds 80", async () => {
    const atThreshold = await loadAdminNewsletterOverview({
      env: {},
      store: makeStore({
        listSubscriberCounts: async () => [
          { status: "active", count: NEWSLETTER_PLAN_WARNING_THRESHOLD }
        ]
      })
    })
    expect(atThreshold.planCap.warnings.map(w => w.code)).toEqual([
      "subscriber_count_near_cap"
    ])

    const projectedOverThreshold = await loadAdminNewsletterOverview({
      env: {},
      store: makeStore({
        listSubscriberCounts: async () => [{ status: "active", count: 50 }],
        listIssues: async () => [
          makeIssue({
            dryRunReport: {
              renderedAt: "2027-03-11T15:00:00.000Z",
              subject: "PitLane Travel weekly roundup: March 11, 2027",
              previewText: "Confirmed updates",
              html: "<html><body>Hello</body></html>",
              text: "Hello",
              itemCount: 1,
              recipientSummary: {
                eligibleSubscribers: NEWSLETTER_PLAN_WARNING_THRESHOLD + 1,
                wouldBeCanarySize: null,
                distinctVariants: 1
              },
              gateReport: []
            }
          })
        ]
      })
    })
    expect(projectedOverThreshold.planCap.warnings.map(w => w.code)).toEqual([
      "projected_issue_size_near_cap"
    ])
  })

  it("reports sending allowed when DB flag, env flag, postal address, and sender identity are set", async () => {
    const overview = await loadAdminNewsletterOverview({
      env: { NEWSLETTER_SENDING_ENABLED: "true" },
      store: makeStore({
        readSettings: async () =>
          makeSettings({
            sendingEnabled: true,
            dryRunIssuesRemaining: 0,
            postalAddress: "123 Trackside Road, London, EC1A 1BB, UK"
          })
      })
    })

    expect(overview.killSwitch.sendingAllowed).toBe(true)
    expect(overview.killSwitch.reasons).toEqual([])
    expect(overview.killSwitch.dbFlag).toBe("enabled")
    expect(overview.killSwitch.envFlag).toBe("enabled")
    expect(overview.killSwitch.postalAddressStatus).toBe("configured")
    expect(overview.killSwitch.dryRunIssuesRemaining).toBe(0)
  })

  it("fails closed when nl_settings cannot be read", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})
    try {
      const overview = await loadAdminNewsletterOverview({
        env: {},
        store: makeStore({
          readSettings: async () => {
            throw new Error("connection refused")
          }
        })
      })

      expect(overview.killSwitch.sendingAllowed).toBe(false)
      expect(overview.killSwitch.dbFlag).toBe("error")
      expect(overview.killSwitch.reasons).toContain("settings_read_error")
      expect(overview.killSwitch.reasons).toContain("env_sending_disabled")
      expect(overview.loadError).toContain("Could not read newsletter settings")
    } finally {
      errorSpy.mockRestore()
    }
  })

  it("reads the real DryRunReport and GateResultRecord shapes emitted by runWeeklyIssue", async () => {
    const settings = makeSettings()
    const item = makeItem()
    const { store: runStore, state } = createInMemoryRunWeeklyIssueStore({
      settings,
      items: [item],
      subscribers: Array.from({ length: 12 }, (_, idx) => ({
        subscriber: makeSubscriber(idx + 1),
        topicKeys: ["series:f1"]
      }))
    })

    const runResult = await runWeeklyIssue({
      store: runStore,
      fetch: fetchMock(url => {
        if (url.includes("spagrandprix.com")) {
          return textResponse("General sale ticket_status on_sale confirmed.")
        }
        return textResponse(
          '<script type="application/ld+json">{"ticket_status":"on_sale"}</script>'
        )
      }),
      getRaceBySlug: async slug => ({
        slug,
        status: "upcoming",
        date: new Date("2027-07-25T13:00:00.000Z"),
        weekendStart: new Date("2027-07-23T09:00:00.000Z"),
        weekendEnd: new Date("2027-07-25T17:00:00.000Z"),
        round: 14,
        cancellationReason: null
      }),
      getTicketStateBySlug: async () => ({
        status: "on_sale",
        onSaleSourceUrl: "https://www.spagrandprix.com/en/tickets",
        onSaleDate: "2027-03-10"
      }),
      now: () => BASE_NOW,
      sendDate: BASE_NOW,
      env: {}
    })

    expect(runResult.status).toBe("dry_run")
    const createdIssue = [...state.issues.values()][0]
    expect(createdIssue).toBeDefined()

    const dbGateRows: SelectNlGateResult[] = state.gateResults.map(
      (record, index) => ({
        id: `gate-${index + 1}`,
        issueId: record.issueId ?? createdIssue.id,
        itemId: record.itemId,
        gate: record.gate,
        passed: record.passed,
        detail: record.detail,
        runAt: BASE_NOW,
        createdAt: BASE_NOW,
        updatedAt: BASE_NOW
      })
    )

    const overview = await loadAdminNewsletterOverview({
      env: {},
      store: makeStore({
        readSettings: async () => state.settings,
        listIssues: async () => [createdIssue],
        listIssueItems: async () => [
          { issueId: createdIssue.id, position: 1, item }
        ],
        listGateResults: async () => dbGateRows,
        listSubscriberCounts: async () => [{ status: "active", count: 12 }]
      })
    })

    expect(overview.killSwitch.dryRunIssuesRemaining).toBe(2)
    expect(overview.subscribers.active).toBe(12)
    expect(overview.issues).toHaveLength(1)

    const issueSummary = overview.issues[0]
    expect(issueSummary.status).toBe("dry_run")
    expect(issueSummary.dryRunReport).not.toBeNull()
    expect(issueSummary.dryRunReport?.recipientSummary).toEqual({
      eligibleSubscribers: 12,
      wouldBeCanarySize: null,
      distinctVariants: 1
    })
    expect(issueSummary.dryRunReport?.text).toContain(
      "Belgian Grand Prix 2027 grandstand seats open for general sale"
    )
    expect(issueSummary.gateResults.length).toBeGreaterThanOrEqual(8)
    expect(
      issueSummary.gateResults.some(
        gate => gate.gate === "g6_footer" && gate.passed
      )
    ).toBe(true)
    expect(
      issueSummary.gateResults.some(
        gate => gate.gate === "g8_kill_switch" && !gate.passed
      )
    ).toBe(true)
  })

  it("deduplicates re-run gates to the latest run and aggregates send counts by slice and status", () => {
    const settings = makeSettings()
    const issue = makeIssue({
      id: "issue-held",
      status: "held",
      holdReason: "official source was last checked 26.0 hours ago (limit 24h)"
    })
    const item = makeItem({
      id: "item-held",
      status: "held",
      holdReason: "source older than 24h"
    })

    const overview = buildAdminNewsletterOverview({
      settings,
      sendingState: evaluateSendingState(settings, {}),
      env: {},
      issues: [issue],
      issueItems: [{ issueId: issue.id, position: 1, item }],
      gateResults: [
        {
          id: "g1-old",
          issueId: issue.id,
          itemId: item.id,
          gate: "g1_source_fresh",
          passed: true,
          detail: { ageHours: 2 },
          runAt: new Date("2027-03-11T10:00:00.000Z"),
          createdAt: new Date("2027-03-11T10:00:00.000Z"),
          updatedAt: new Date("2027-03-11T10:00:00.000Z")
        },
        {
          id: "g1-new",
          issueId: issue.id,
          itemId: item.id,
          gate: "g1_source_fresh",
          passed: false,
          detail: { ageHours: 26, maxAgeHours: 24 },
          runAt: new Date("2027-03-11T15:00:00.000Z"),
          createdAt: new Date("2027-03-11T15:00:00.000Z"),
          updatedAt: new Date("2027-03-11T15:00:00.000Z")
        }
      ],
      sendCounts: [
        { issueId: issue.id, slice: "canary", status: "delivered", count: 20 },
        { issueId: issue.id, slice: "canary", status: "bounced", count: 1 },
        { issueId: issue.id, slice: "main", status: "queued", count: 180 }
      ],
      subscriberCounts: [
        { status: "active", count: 201 },
        { status: "pending", count: 9 }
      ]
    })

    const result = overview.issues[0]
    expect(result.gateResults).toHaveLength(1)
    expect(result.gateResults[0].id).toBe("g1-new")
    expect(result.gateResults[0].passed).toBe(false)
    expect(result.gateResults[0].priorRunCount).toBe(1)
    expect(result.totalGateRuns).toBe(2)
    expect(result.heldReasons).toContain(
      "official source was last checked 26.0 hours ago (limit 24h)"
    )
    expect(
      result.heldReasons.some(r => r.includes("source older than 24h"))
    ).toBe(true)
    expect(result.sendCounts.canaryTotal).toBe(21)
    expect(result.sendCounts.mainTotal).toBe(180)
    expect(result.sendCounts.countedSent).toBe(21)
    expect(result.sendCounts.total).toBe(201)
    expect(selectAdminIssue(overview.issues, "weekly-2027-03-11")?.id).toBe(
      "issue-held"
    )
  })
})

describe("getAdminNewsletterOverviewAction guard", () => {
  it("rejects signed-out and non-admin callers with AuthError messages", async () => {
    actionMocks.requireAdmin.mockRejectedValueOnce(
      new AuthError("Authentication required", 401)
    )
    const signedOut = await getAdminNewsletterOverviewAction()
    expect(signedOut).toEqual({
      isSuccess: false,
      message: "Authentication required"
    })

    actionMocks.requireAdmin.mockRejectedValueOnce(
      new AuthError("Administrator access required", 403)
    )
    const nonAdmin = await getAdminNewsletterOverviewAction()
    expect(nonAdmin).toEqual({
      isSuccess: false,
      message: "Administrator access required"
    })
  })
})
