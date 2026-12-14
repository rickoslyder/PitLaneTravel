import { describe, expect, it, vi } from "vitest"
import {
  NEWSLETTER_PLAN_WARNING_THRESHOLD,
  NEWSLETTER_POSTAL_ADDRESS,
  NEWSLETTER_RESEND_DAILY_CAP,
  NEWSLETTER_RESEND_MONTHLY_CAP
} from "@/config/newsletter"
import type {
  SelectNlItem,
  SelectNlSetting,
  SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import { expectedFactValue } from "./gates/fact-compare"
import { fetchMock, textResponse } from "./gates/test-utils"
import type { NewsletterItemInput } from "./gates/types"
import {
  buildWeeklyIssueKey,
  computeCanarySliceSize,
  createFakeTransport,
  createInMemoryRunWeeklyIssueStore,
  deliveryThresholdsFromSettings,
  evaluateDeliveryHealth,
  resumeDueCanaryIssues,
  runWeeklyIssue,
  selectCanarySubscribers,
  type RunWeeklyIssueOptions,
  type RunWeeklyIssueStore
} from "./run-weekly-issue"

const BASE_NOW = new Date("2027-03-11T15:00:00.000Z")
const REAL_POSTAL_ADDRESS = NEWSLETTER_POSTAL_ADDRESS

function buildSettings(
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

function buildItem(overrides: Partial<SelectNlItem> = {}): SelectNlItem {
  return {
    id: "item-1",
    changeType: "on-sale",
    seriesKey: "f1",
    circuitKey: "circuit-de-spa-francorchamps",
    raceKey: "race:belgian-grand-prix-2027-f1-2027",
    headline: "Belgian Grand Prix 2027 grandstand seats open for general sale",
    body: "General sale for grandstand seats opened on March 10, 2027.",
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

function buildSubscriber(
  index: number,
  overrides: Partial<SelectNlSubscriber> = {}
): SelectNlSubscriber {
  const id = `sub-${String(index).padStart(4, "0")}`
  return {
    id,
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
    updatedAt: new Date("2027-03-01T10:00:00.000Z"),
    ...overrides
  }
}

function makeStore(
  settings: SelectNlSetting,
  opts: { itemCount?: number; subscriberCount?: number } = {}
) {
  const itemCount = opts.itemCount ?? 1
  const subscriberCount = opts.subscriberCount ?? 0
  const items = Array.from({ length: itemCount }, (_, i) =>
    buildItem({ id: `item-${i + 1}` })
  )
  const subscribers = Array.from({ length: subscriberCount }, (_, i) =>
    buildSubscriber(i + 1)
  )
  return createInMemoryRunWeeklyIssueStore({
    settings,
    items,
    subscribers: subscribers.map(subscriber => ({
      subscriber,
      topicKeys: []
    }))
  })
}

function passingOptions(
  overrides: Partial<RunWeeklyIssueOptions> & { store: RunWeeklyIssueStore }
): RunWeeklyIssueOptions {
  return {
    fetch: fetchMock(() => textResponse("ok")),
    claimPresent: () => true,
    extractFact: (_html: string, item: NewsletterItemInput) =>
      expectedFactValue(item.factKey, item.factValue),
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
    renderDigest: async props => {
      const bodies = props.items.map(item => item.body).join("\n")
      return {
        subject: "PitLane Travel weekly roundup",
        previewText: "Preview text",
        html: `<p>${bodies}</p>`,
        text: bodies
      }
    },
    ...overrides
  }
}

describe("buildWeeklyIssueKey", () => {
  it("builds a week-first key from the UTC date", () => {
    expect(buildWeeklyIssueKey(new Date("2027-03-11T15:00:00.000Z"))).toBe(
      "weekly-2027-03-11"
    )
  })
})

describe("evaluateDeliveryHealth", () => {
  const T = { bouncePausePct: 2, complaintPausePct: 0.1, complaintStopPct: 0.3 }

  it.each([
    [{ sent: 50, hardBounces: 0, complaints: 0 }, "ok"],
    [{ sent: 100, hardBounces: 3, complaints: 0 }, "pause"],
    [{ sent: 100, hardBounces: 2, complaints: 0 }, "ok"],
    [{ sent: 1000, hardBounces: 0, complaints: 1 }, "pause"],
    [{ sent: 1000, hardBounces: 0, complaints: 3 }, "stop"],
    [{ sent: 500, hardBounces: 0, complaints: 2 }, "stop"],
    [{ sent: 10, hardBounces: 0, complaints: 1 }, "pause"],
    [{ sent: 10, hardBounces: 2, complaints: 0 }, "pause"],
    [{ sent: 10, hardBounces: 1, complaints: 0 }, "ok"],
    [{ sent: 0, hardBounces: 0, complaints: 0 }, "ok"]
  ])("returns %s for %j", (metrics, expected) => {
    expect(evaluateDeliveryHealth(metrics as never, T).action).toBe(expected)
  })

  it("evaluates rates only once at least 50 were sent", () => {
    // Below 50, the absolute rule applies: any complaint pauses.
    const below = evaluateDeliveryHealth(
      { sent: 49, hardBounces: 0, complaints: 1 },
      T
    )
    expect(below.action).toBe("pause")

    // At 50+, the rate applies: 1 complaint in 1000 is 0.1%, at the pause ceiling.
    const at = evaluateDeliveryHealth(
      { sent: 1000, hardBounces: 0, complaints: 1 },
      T
    )
    expect(at.action).toBe("pause")
    expect(at.complaintRatePct).toBe(0.1)
  })
})

describe("deliveryThresholdsFromSettings", () => {
  it("parses the numeric string columns", () => {
    expect(
      deliveryThresholdsFromSettings({
        bouncePausePct: "2.00",
        complaintPausePct: "0.10",
        complaintStopPct: "0.30"
      })
    ).toEqual({
      bouncePausePct: 2,
      complaintPausePct: 0.1,
      complaintStopPct: 0.3
    })
  })

  it("falls back to defaults for missing values", () => {
    expect(deliveryThresholdsFromSettings({})).toEqual({
      bouncePausePct: 2,
      complaintPausePct: 0.1,
      complaintStopPct: 0.3
    })
  })
})

describe("computeCanarySliceSize", () => {
  const s = { canaryPercent: 5, canaryMin: 20, canaryMax: 200 }

  it("skips the canary under 100 recipients", () => {
    expect(computeCanarySliceSize(99, s)).toBeNull()
  })

  it("clamps the slice to the minimum of 20", () => {
    expect(computeCanarySliceSize(100, s)).toBe(20)
  })

  it("takes 5% in the middle range", () => {
    expect(computeCanarySliceSize(1000, s)).toBe(50)
  })

  it("clamps the slice to the maximum of 200", () => {
    expect(computeCanarySliceSize(10000, s)).toBe(200)
  })
})

describe("selectCanarySubscribers", () => {
  it("orders by canary_bucket and takes the requested size", () => {
    const candidates = [5, 1, 9, 2].map(index => ({
      subscriber: buildSubscriber(index, { canaryBucket: (index * 7) % 100 }),
      topicKeys: [] as string[]
    }))
    const selected = selectCanarySubscribers(candidates, 2)
    expect(selected).toHaveLength(2)
    expect(selected[0].subscriber.canaryBucket).toBeLessThanOrEqual(
      selected[1].subscriber.canaryBucket!
    )
  })
})

describe("runWeeklyIssue", () => {
  it("runs 3 dry runs that decrement the counter and never send", async () => {
    const settings = buildSettings({ dryRunIssuesRemaining: 3 })
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 100
    })
    const transport = createFakeTransport()
    const days = [0, 1, 2].map(
      i => new Date(BASE_NOW.getTime() + i * 86_400_000)
    )

    for (let i = 0; i < 3; i += 1) {
      state.items.get("item-1")!.sourceCheckedAt = new Date(
        days[i].getTime() - 6 * 3_600_000
      )
      const result = await runWeeklyIssue(
        passingOptions({
          store,
          transport: transport.transport,
          now: () => days[i],
          sendDate: days[i]
        })
      )
      expect(result.status).toBe("dry_run")
      expect(result.dryRunsRemaining).toBe(2 - i)
      expect(result.dryRunReport?.html).toBeTruthy()
      expect(result.dryRunReport?.text).toBeTruthy()
    }

    expect(transport.calls).toHaveLength(0)
    expect(state.sends).toHaveLength(0)
    expect(state.settings?.dryRunIssuesRemaining).toBe(0)
  })

  it("stores the full gate report on the dry run, including send-gate findings", async () => {
    const settings = buildSettings({ dryRunIssuesRemaining: 3 })
    const { store } = makeStore(settings, { itemCount: 1, subscriberCount: 1 })
    const result = await runWeeklyIssue(
      passingOptions({ store, now: () => BASE_NOW, sendDate: BASE_NOW })
    )

    expect(result.status).toBe("dry_run")
    const gates = result.dryRunReport?.gateReport.map(record => record.gate)
    expect(gates).toContain("g6_footer")
    expect(gates).toContain("g8_kill_switch")
    // The dry run stores a recipient summary even though nothing is sent.
    expect(result.dryRunReport?.recipientSummary.eligibleSubscribers).toBe(1)
  })

  it("holds the fourth issue while sending is disabled", async () => {
    const settings = buildSettings({ dryRunIssuesRemaining: 0 })
    const { store } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 100
    })
    const transport = createFakeTransport()

    const result = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        now: () => BASE_NOW,
        sendDate: BASE_NOW
      })
    )

    expect(result.status).toBe("held")
    expect(transport.calls).toHaveLength(0)
  })

  it("holds the issue when a content gate fails", async () => {
    const settings = buildSettings({ dryRunIssuesRemaining: 3 })
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 100
    })
    const transport = createFakeTransport()

    state.items.get("item-1")!.sourceCheckedAt = new Date(
      BASE_NOW.getTime() - 25 * 3_600_000
    )

    const result = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        now: () => BASE_NOW,
        sendDate: BASE_NOW
      })
    )

    expect(result.status).toBe("held")
    expect(result.holdReason).toMatch(/hours ago/)
    expect(transport.calls).toHaveLength(0)
  })

  it("holds the issue when a leak string is present", async () => {
    const settings = buildSettings({ dryRunIssuesRemaining: 3 })
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 1
    })
    const toolName = "Gr" + "awk"
    state.items.get("item-1")!.body = `Reviewed by ${toolName}.`

    const result = await runWeeklyIssue(
      passingOptions({ store, now: () => BASE_NOW, sendDate: BASE_NOW })
    )

    expect(result.status).toBe("held")
    expect(result.holdReason).toMatch(/leak/i)
  })

  it("proceeds to the canary once dry runs are exhausted and sending is enabled", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS
    })
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 1000
    })
    const transport = createFakeTransport()

    const result = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => BASE_NOW,
        sendDate: BASE_NOW
      })
    )

    expect(result.status).toBe("canary_wait")
    expect(result.canaryRecipients).toBe(50)
    expect(result.resumeAfter).toEqual(
      new Date(BASE_NOW.getTime() + 60 * 60_000)
    )
    expect(transport.calls).toHaveLength(1)

    const issue = state.issues.get(result.issueId!)
    expect(issue?.status).toBe("canary_wait")
    expect(state.sends.filter(send => send.slice === "canary")).toHaveLength(50)
  })

  it("skips the canary and sends directly when the list is under 100", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS
    })
    const { store } = makeStore(settings, { itemCount: 1, subscriberCount: 50 })
    const transport = createFakeTransport()

    const result = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => BASE_NOW,
        sendDate: BASE_NOW
      })
    )

    expect(result.status).toBe("sent")
    expect(result.mainRecipients).toBe(50)
    expect(transport.calls).toHaveLength(1)
  })

  it("pauses before the main send when the canary shows a bounce spike", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS
    })
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 100
    })
    const transport = createFakeTransport()
    let currentTime = BASE_NOW

    const first = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => currentTime,
        sendDate: BASE_NOW
      })
    )
    expect(first.status).toBe("canary_wait")
    expect(first.canaryRecipients).toBe(20)

    const canarySends = state.sends.filter(send => send.slice === "canary")
    canarySends.slice(0, 2).forEach(send => {
      send.status = "bounced"
    })

    currentTime = new Date(BASE_NOW.getTime() + 61 * 60_000)
    const resumed = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        issueId: first.issueId!,
        now: () => currentTime
      })
    )

    expect(resumed.status).toBe("paused")
    expect(resumed.holdReason).toMatch(/bounce/i)
    expect(state.sends.filter(send => send.slice === "main")).toHaveLength(0)
    expect(transport.calls).toHaveLength(1)
  })

  it("switches the kill switch off when the canary shows two or more complaints", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS
    })
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 100
    })
    const transport = createFakeTransport()
    let currentTime = BASE_NOW

    const first = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => currentTime,
        sendDate: BASE_NOW
      })
    )

    const canarySends = state.sends.filter(send => send.slice === "canary")
    canarySends.slice(0, 2).forEach(send => {
      send.status = "complained"
    })

    currentTime = new Date(BASE_NOW.getTime() + 61 * 60_000)
    const resumed = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        issueId: first.issueId!,
        now: () => currentTime
      })
    )

    expect(resumed.status).toBe("stopped")
    expect(state.settings?.sendingEnabled).toBe(false)
    expect(state.issues.get(first.issueId!)?.status).toBe("aborted")
  })

  it("does not resume the canary before the wait elapses", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS
    })
    const { store } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 100
    })
    const transport = createFakeTransport()
    let currentTime = BASE_NOW

    const first = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => currentTime,
        sendDate: BASE_NOW
      })
    )
    expect(first.status).toBe("canary_wait")

    const resumed = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        issueId: first.issueId!,
        now: () => currentTime
      })
    )

    expect(resumed.status).toBe("waiting")
    expect(transport.calls).toHaveLength(1)
  })

  it("completes the main send after a healthy canary wait", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS
    })
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 100
    })
    const transport = createFakeTransport()
    let currentTime = BASE_NOW

    const first = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => currentTime,
        sendDate: BASE_NOW
      })
    )
    expect(first.status).toBe("canary_wait")

    currentTime = new Date(BASE_NOW.getTime() + 61 * 60_000)
    const resumed = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        issueId: first.issueId!,
        now: () => currentTime
      })
    )

    expect(resumed.status).toBe("sent")
    expect(resumed.mainRecipients).toBe(80)
    expect(state.issues.get(first.issueId!)?.status).toBe("sent")
    // 100 eligible, minus the 20 canary recipients who already received it.
    expect(state.sends.filter(send => send.slice === "main")).toHaveLength(80)
  })

  it("returns settings_missing when there is no settings row", async () => {
    const { store } = createInMemoryRunWeeklyIssueStore({ settings: null })
    const result = await runWeeklyIssue(
      passingOptions({ store, now: () => BASE_NOW, sendDate: BASE_NOW })
    )
    expect(result.status).toBe("settings_missing")
  })

  it("returns no_items when there are no verified items", async () => {
    const { store } = makeStore(buildSettings(), {
      itemCount: 0,
      subscriberCount: 5
    })
    const result = await runWeeklyIssue(
      passingOptions({ store, now: () => BASE_NOW, sendDate: BASE_NOW })
    )
    expect(result.status).toBe("no_items")
  })
})

describe("resumeDueCanaryIssues (Fix 1)", () => {
  async function seedCanaryWait(
    opts: {
      subscriberCount?: number
      dailySendCap?: number
    } = {}
  ) {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS,
      dailySendCap: opts.dailySendCap ?? 10000
    })
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: opts.subscriberCount ?? 100
    })
    const transport = createFakeTransport()
    const first = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => BASE_NOW,
        sendDate: BASE_NOW
      })
    )
    expect(first.status).toBe("canary_wait")
    return { store, state, transport, issueId: first.issueId! }
  }

  it("leaves a waiting issue untouched when resume_after has not passed", async () => {
    const { store, state, transport, issueId } = await seedCanaryWait()
    const tooEarly = new Date(BASE_NOW.getTime() + 30 * 60_000)

    const result = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => tooEarly
      })
    )

    expect(result.resumed).toEqual([])
    expect(state.issues.get(issueId)?.status).toBe("canary_wait")
    expect(transport.calls).toHaveLength(1)
  })

  it("resumes a due healthy canary exactly once and proceeds to main", async () => {
    const { store, state, transport, issueId } = await seedCanaryWait()
    const dueTime = new Date(BASE_NOW.getTime() + 61 * 60_000)

    const firstResume = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => dueTime
      })
    )

    expect(firstResume.resumed).toHaveLength(1)
    expect(firstResume.resumed[0].issueId).toBe(issueId)
    expect(firstResume.resumed[0].status).toBe("sent")
    expect(firstResume.resumed[0].mainRecipients).toBe(80)
    expect(state.issues.get(issueId)?.status).toBe("sent")
    expect(state.sends.filter(send => send.slice === "main")).toHaveLength(80)
    expect(transport.calls).toHaveLength(2)

    // Re-running is idempotent and sends nothing more.
    const secondResume = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => new Date(dueTime.getTime() + 5 * 60_000)
      })
    )
    expect(secondResume.resumed).toEqual([])
    expect(transport.calls).toHaveLength(2)
  })

  it("pauses a due canary when a seeded bounce spike is present", async () => {
    const { store, state, transport, issueId } = await seedCanaryWait()
    const canarySends = state.sends.filter(send => send.slice === "canary")
    canarySends.slice(0, 2).forEach(send => {
      send.status = "bounced"
    })
    const dueTime = new Date(BASE_NOW.getTime() + 61 * 60_000)

    const result = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => dueTime
      })
    )

    expect(result.resumed).toHaveLength(1)
    expect(result.resumed[0].status).toBe("paused")
    expect(state.issues.get(issueId)?.status).toBe("paused")
    expect(state.sends.filter(send => send.slice === "main")).toHaveLength(0)
    expect(transport.calls).toHaveLength(1)
  })

  it("turns the kill switch off and aborts when complaints hit the stop rule", async () => {
    const { store, state, transport, issueId } = await seedCanaryWait()
    const canarySends = state.sends.filter(send => send.slice === "canary")
    canarySends.slice(0, 2).forEach(send => {
      send.status = "complained"
    })
    const dueTime = new Date(BASE_NOW.getTime() + 61 * 60_000)

    const result = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => dueTime
      })
    )

    expect(result.resumed).toHaveLength(1)
    expect(result.resumed[0].status).toBe("stopped")
    expect(state.settings?.sendingEnabled).toBe(false)
    expect(state.issues.get(issueId)?.status).toBe("aborted")
    expect(transport.calls).toHaveLength(1)
  })

  it("does nothing when sending is disabled in DB or env", async () => {
    const { store, state, transport, issueId } = await seedCanaryWait()
    const dueTime = new Date(BASE_NOW.getTime() + 61 * 60_000)

    const envDisabled = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "false" },
        now: () => dueTime
      })
    )
    expect(envDisabled.resumed).toEqual([])
    expect(envDisabled.skippedReason).toBe("sending_disabled")
    expect(state.issues.get(issueId)?.status).toBe("canary_wait")

    state.settings!.sendingEnabled = false
    const dbDisabled = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => dueTime
      })
    )
    expect(dbDisabled.resumed).toEqual([])
    expect(dbDisabled.skippedReason).toBe("sending_disabled")
    expect(state.issues.get(issueId)?.status).toBe("canary_wait")
    expect(transport.calls).toHaveLength(1)
  })
})

describe("daily send cap on the weekly path (Fix 2)", () => {
  it("holds the send when the daily cap is already exhausted", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS,
      dailySendCap: 5
    })
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 4
    })
    for (let i = 0; i < 5; i += 1) {
      state.sends.push({
        id: `prior-today-${i}`,
        issueId: "earlier-issue",
        subscriberId: `other-sub-${i}`,
        variantHash: "v1",
        slice: "main",
        resendEmailId: `email-${i}`,
        status: "sent",
        sentAt: new Date("2027-03-11T08:00:00.000Z"),
        createdAt: new Date("2027-03-11T08:00:00.000Z"),
        updatedAt: new Date("2027-03-11T08:00:00.000Z")
      })
    }
    const transport = createFakeTransport()

    const result = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => BASE_NOW,
        sendDate: BASE_NOW
      })
    )

    expect(result.status).toBe("held")
    expect(result.holdReason).toMatch(/daily send cap is exhausted/i)
    expect(transport.calls).toHaveLength(0)
  })

  it("sends only up to remaining daily capacity and leaves the rest queued", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS,
      dailySendCap: 10
    })
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 8
    })
    for (let i = 0; i < 7; i += 1) {
      state.sends.push({
        id: `prior-today-${i}`,
        issueId: "earlier-issue",
        subscriberId: `other-sub-${i}`,
        variantHash: "v1",
        slice: "main",
        resendEmailId: `email-${i}`,
        status: "sent",
        sentAt: new Date("2027-03-11T06:00:00.000Z"),
        createdAt: new Date("2027-03-11T06:00:00.000Z"),
        updatedAt: new Date("2027-03-11T06:00:00.000Z")
      })
    }
    const transport = createFakeTransport()

    const first = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => BASE_NOW,
        sendDate: BASE_NOW
      })
    )

    expect(first.status).toBe("sending")
    expect(first.mainRecipients).toBe(3)
    expect(first.remainingQueued).toBe(5)
    expect(transport.calls).toHaveLength(1)
    expect(transport.calls[0].messages).toHaveLength(3)

    const issueSends = state.sends.filter(s => s.issueId === first.issueId)
    expect(issueSends.filter(s => s.status === "sent")).toHaveLength(3)
    expect(issueSends.filter(s => s.status === "queued")).toHaveLength(5)

    // Next UTC day: remaining 5 queued sends are dispatched and the issue finishes.
    const nextDay = new Date("2027-03-12T01:00:00.000Z")
    state.items.get("item-1")!.sourceCheckedAt = new Date(
      nextDay.getTime() - 2 * 3_600_000
    )
    const second = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        issueId: first.issueId!,
        now: () => nextDay,
        sendDate: BASE_NOW
      })
    )

    expect(second.status).toBe("sent")
    expect(second.mainRecipients).toBe(5)
    expect(second.remainingQueued).toBe(0)
    expect(transport.calls).toHaveLength(2)
    expect(
      state.sends.filter(
        s => s.issueId === first.issueId && s.status === "sent"
      )
    ).toHaveLength(8)
  })

  it("ignores sends from a previous UTC day when checking the daily cap", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS,
      dailySendCap: 5
    })
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 4
    })
    for (let i = 0; i < 10; i += 1) {
      state.sends.push({
        id: `yesterday-${i}`,
        issueId: "yesterday-issue",
        subscriberId: `other-sub-${i}`,
        variantHash: "v1",
        slice: "main",
        resendEmailId: `email-${i}`,
        status: "sent",
        sentAt: new Date("2027-03-10T23:59:59.000Z"),
        createdAt: new Date("2027-03-10T23:59:59.000Z"),
        updatedAt: new Date("2027-03-10T23:59:59.000Z")
      })
    }
    const transport = createFakeTransport()

    const result = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => BASE_NOW,
        sendDate: BASE_NOW
      })
    )

    expect(result.status).toBe("sent")
    expect(result.mainRecipients).toBe(4)
    expect(transport.calls).toHaveLength(1)
    expect(transport.calls[0].messages).toHaveLength(4)
  })
})

describe("empty-match recipient skipping on the weekly path (Fix 3)", () => {
  it("marks subscribers with zero matching items as skipped and sends them nothing", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS,
      dailySendCap: 10
    })
    const f1Item = buildItem({
      id: "item-f1",
      seriesKey: "f1",
      changeType: "on-sale"
    })
    const matchingSub = buildSubscriber(1, { email: "f1-fan@example.test" })
    const nonMatchingSub = buildSubscriber(2, {
      email: "motogp-only@example.test"
    })
    const { store, state } = createInMemoryRunWeeklyIssueStore({
      settings,
      items: [f1Item],
      subscribers: [
        { subscriber: matchingSub, topicKeys: ["series:f1"] },
        { subscriber: nonMatchingSub, topicKeys: ["series:motogp"] }
      ]
    })
    const transport = createFakeTransport()

    const result = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => BASE_NOW,
        sendDate: BASE_NOW
      })
    )

    expect(result.status).toBe("sent")
    expect(result.mainRecipients).toBe(1)
    expect(result.skippedRecipients).toBe(1)
    expect(transport.calls).toHaveLength(1)
    expect(transport.calls[0].messages.map(m => m.to)).toEqual([
      "f1-fan@example.test"
    ])

    const skippedRow = state.sends.find(
      s => s.subscriberId === nonMatchingSub.id
    )
    expect(skippedRow?.status).toBe("skipped")
    expect(skippedRow?.resendEmailId).toBeNull()
    expect(skippedRow?.sentAt).toBeNull()

    const sentRow = state.sends.find(s => s.subscriberId === matchingSub.id)
    expect(sentRow?.status).toBe("sent")
  })

  it("sends zero emails when no subscriber preferences match the issue items", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS
    })
    const f1Item = buildItem({
      id: "item-f1",
      seriesKey: "f1",
      changeType: "on-sale"
    })
    const { store, state } = createInMemoryRunWeeklyIssueStore({
      settings,
      items: [f1Item],
      subscribers: [
        {
          subscriber: buildSubscriber(1, { email: "wec-only@example.test" }),
          topicKeys: ["series:wec"]
        }
      ]
    })
    const transport = createFakeTransport()

    const result = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => BASE_NOW,
        sendDate: BASE_NOW
      })
    )

    expect(result.status).toBe("sent")
    expect(result.mainRecipients).toBe(0)
    expect(result.skippedRecipients).toBe(1)
    expect(transport.calls).toHaveLength(0)
    expect(state.sends).toHaveLength(1)
    expect(state.sends[0].status).toBe("skipped")
  })
})

describe("review follow-ups: capped-send resumption, item retirement, and mid-run kill switch", () => {
  it("resumes partially capped sending issues via resumeDueCanaryIssues once daily capacity returns", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS,
      dailySendCap: 4
    })
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 6
    })
    const transport = createFakeTransport()

    const first = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => BASE_NOW,
        sendDate: BASE_NOW
      })
    )
    expect(first.status).toBe("sending")
    expect(first.mainRecipients).toBe(4)
    expect(first.remainingQueued).toBe(2)

    // Same UTC day while cap is still exhausted: resume leaves it in `sending` (does not hold).
    const sameDay = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => new Date(BASE_NOW.getTime() + 2 * 3_600_000)
      })
    )
    expect(sameDay.resumed).toEqual([])
    expect(state.issues.get(first.issueId!)?.status).toBe("sending")

    // Next UTC day: scheduled resume finishes the remaining 2 queued sends and retires the item.
    const nextDay = new Date("2027-03-12T00:45:00.000Z")
    state.items.get("item-1")!.sourceCheckedAt = new Date(
      nextDay.getTime() - 2 * 3_600_000
    )
    const nextDayResume = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => nextDay
      })
    )
    expect(nextDayResume.resumed).toHaveLength(1)
    expect(nextDayResume.resumed[0].status).toBe("sent")
    expect(nextDayResume.resumed[0].mainRecipients).toBe(2)
    expect(state.issues.get(first.issueId!)?.status).toBe("sent")
    expect(state.items.get("item-1")?.status).toBe("published")
  })

  it("marks delivered items published after a live send while leaving dry-run items verified", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 1,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS
    })
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 3
    })
    const transport = createFakeTransport()

    const dryRun = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => BASE_NOW,
        sendDate: BASE_NOW
      })
    )
    expect(dryRun.status).toBe("dry_run")
    expect(state.items.get("item-1")?.status).toBe("verified")

    const nextWeek = new Date(BASE_NOW.getTime() + 7 * 86_400_000)
    state.items.get("item-1")!.sourceCheckedAt = new Date(
      nextWeek.getTime() - 2 * 3_600_000
    )
    const liveRun = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => nextWeek,
        sendDate: nextWeek
      })
    )
    expect(liveRun.status).toBe("sent")
    expect(state.items.get("item-1")?.status).toBe("published")

    // The following week does not re-link the already-delivered item.
    const weekAfter = new Date(nextWeek.getTime() + 7 * 86_400_000)
    const emptyWeek = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => weekAfter,
        sendDate: weekAfter
      })
    )
    expect(emptyWeek.status).toBe("no_items")
  })

  it("rechecks nl_settings.sending_enabled before each batch and stops mid-run when disabled", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      postalAddress: REAL_POSTAL_ADDRESS,
      dailySendCap: 10000
    })
    // 1000+ eligible -> canary size 50 (1 batch), main size 950 -> let's use 250 subscribers on canary_wait resume so main is 230 (3 batches of 100/100/30).
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 250
    })

    const sentBatches: number[] = []
    const transport = {
      async sendBatch(request: {
        messages: readonly unknown[]
        idempotencyKey: string
      }) {
        sentBatches.push(request.messages.length)
        // Flip the DB kill switch off immediately after the first main batch.
        if (sentBatches.length === 2) {
          state.settings!.sendingEnabled = false
        }
        return {
          ids: request.messages.map(
            (_, idx) => `email-${sentBatches.length}-${idx}`
          ),
          error: null
        }
      }
    }

    const canary = await runWeeklyIssue(
      passingOptions({
        store,
        transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => BASE_NOW,
        sendDate: BASE_NOW
      })
    )
    expect(canary.status).toBe("canary_wait")
    expect(sentBatches).toEqual([20])

    const dueTime = new Date(BASE_NOW.getTime() + 61 * 60_000)
    const resumed = await runWeeklyIssue(
      passingOptions({
        store,
        transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        issueId: canary.issueId!,
        planDailyCap: 10000,
        now: () => dueTime
      })
    )

    // Only 1 main batch of 100 was sent; the remaining 130 stay queued because sendingEnabled flipped false.
    expect(resumed.status).toBe("sending")
    expect(resumed.mainRecipients).toBe(100)
    expect(resumed.remainingQueued).toBe(130)
    expect(sentBatches).toEqual([20, 100])
    expect(state.issues.get(canary.issueId!)?.status).toBe("sending")
    expect(state.sends.filter(s => s.status === "queued")).toHaveLength(130)
  })
})

describe("Resend free-plan caps (100/UTC day, 3,000/calendar month) and 80-subscriber warnings", () => {
  it("never exceeds 100 sends per UTC day even if nl_settings.daily_send_cap is higher, and resumes remaining recipients next UTC day", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      dailySendCap: 10000
    })
    // 140 active subscribers: canary = 20, main = 120.
    // Day 1 allows 100 total: 20 canary + 80 main; 40 remain queued for day 2.
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 140
    })
    const transport = createFakeTransport()
    const warn = vi.fn()

    const canary = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => BASE_NOW,
        sendDate: BASE_NOW,
        warn
      })
    )
    expect(canary.status).toBe("canary_wait")
    expect(canary.canaryRecipients).toBe(20)
    expect(canary.planWarnings?.map(w => w.code)).toEqual([
      "subscriber_count_near_cap",
      "projected_issue_size_near_cap"
    ])
    expect(warn).toHaveBeenCalledWith(
      "newsletter_plan_cap_warning",
      expect.objectContaining({
        code: "subscriber_count_near_cap",
        threshold: String(NEWSLETTER_PLAN_WARNING_THRESHOLD)
      })
    )
    expect(warn).toHaveBeenCalledWith(
      "newsletter_plan_cap_warning",
      expect.objectContaining({
        code: "projected_issue_size_near_cap",
        threshold: String(NEWSLETTER_PLAN_WARNING_THRESHOLD)
      })
    )

    const day1AfterCanary = new Date(BASE_NOW.getTime() + 61 * 60_000)
    const day1Resume = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => day1AfterCanary
      })
    )
    expect(day1Resume.resumed).toHaveLength(1)
    expect(day1Resume.resumed[0].status).toBe("sending")
    expect(day1Resume.resumed[0].mainRecipients).toBe(80)
    expect(day1Resume.resumed[0].remainingQueued).toBe(40)
    expect(state.sends.filter(s => s.status === "sent")).toHaveLength(
      NEWSLETTER_RESEND_DAILY_CAP
    )

    // Still day 1: daily cap exhausted so resume does nothing.
    const stillDay1 = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => new Date("2027-03-11T23:30:00.000Z")
      })
    )
    expect(stillDay1.resumed).toEqual([])
    expect(state.sends.filter(s => s.status === "sent")).toHaveLength(100)

    // Day 2 UTC: resumes remaining 40 without needing manual sourceCheckedAt refresh.
    const day2 = new Date("2027-03-12T17:15:00.000Z")
    const day2Resume = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => day2
      })
    )
    expect(day2Resume.resumed).toHaveLength(1)
    expect(day2Resume.resumed[0].status).toBe("sent")
    expect(day2Resume.resumed[0].mainRecipients).toBe(40)
    expect(day2Resume.resumed[0].remainingQueued).toBe(0)
    expect(state.sends.filter(s => s.status === "sent")).toHaveLength(140)
  })

  it("enforces the 3,000 calendar-month cap across prior issues and resumes on the next calendar month", async () => {
    const settings = buildSettings({
      dryRunIssuesRemaining: 0,
      sendingEnabled: true,
      dailySendCap: NEWSLETTER_RESEND_DAILY_CAP
    })
    const march31 = new Date("2027-03-31T15:00:00.000Z")
    const { store, state } = makeStore(settings, {
      itemCount: 1,
      subscriberCount: 10
    })
    state.items.get("item-1")!.sourceCheckedAt = new Date(
      march31.getTime() - 2 * 3_600_000
    )

    // Seed 2,996 prior sends earlier in March (different UTC days so daily cap is 0 used today).
    for (let i = 0; i < NEWSLETTER_RESEND_MONTHLY_CAP - 4; i += 1) {
      state.sends.push({
        id: `march-prior-${i}`,
        issueId: `prior-issue-${Math.floor(i / 100)}`,
        subscriberId: `prior-sub-${i}`,
        variantHash: "v-prior",
        slice: "main",
        resendEmailId: `email-prior-${i}`,
        status: "sent",
        sentAt: new Date("2027-03-10T12:00:00.000Z"),
        createdAt: new Date("2027-03-10T12:00:00.000Z"),
        updatedAt: new Date("2027-03-10T12:00:00.000Z")
      })
    }

    const transport = createFakeTransport()
    const marchRun = await runWeeklyIssue(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => march31,
        sendDate: march31
      })
    )
    expect(marchRun.status).toBe("sending")
    expect(marchRun.mainRecipients).toBe(4)
    expect(marchRun.remainingQueued).toBe(6)

    // Still March 31: monthly cap is exhausted (3,000/3,000), so resume skips it.
    const stillMarch = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => new Date("2027-03-31T20:00:00.000Z")
      })
    )
    expect(stillMarch.resumed).toEqual([])

    // April 1 UTC: calendar month resets and the remaining 6 queued recipients send.
    const april1 = new Date("2027-04-01T17:15:00.000Z")
    const aprilResume = await resumeDueCanaryIssues(
      passingOptions({
        store,
        transport: transport.transport,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        now: () => april1
      })
    )
    expect(aprilResume.resumed).toHaveLength(1)
    expect(aprilResume.resumed[0].status).toBe("sent")
    expect(aprilResume.resumed[0].mainRecipients).toBe(6)
    expect(aprilResume.resumed[0].remainingQueued).toBe(0)
  })

  it("logs a warning when subscriber count reaches 80 and does not warn below 80", async () => {
    const settings = buildSettings({ dryRunIssuesRemaining: 1 })
    const belowWarn = vi.fn()
    const below = makeStore(settings, {
      itemCount: 1,
      subscriberCount: NEWSLETTER_PLAN_WARNING_THRESHOLD - 1
    })
    const belowRes = await runWeeklyIssue(
      passingOptions({
        store: below.store,
        now: () => BASE_NOW,
        sendDate: BASE_NOW,
        warn: belowWarn
      })
    )
    expect(belowRes.planWarnings).toEqual([])
    expect(belowWarn).not.toHaveBeenCalled()

    const atWarn = vi.fn()
    const at = makeStore(buildSettings({ dryRunIssuesRemaining: 1 }), {
      itemCount: 1,
      subscriberCount: NEWSLETTER_PLAN_WARNING_THRESHOLD
    })
    const atRes = await runWeeklyIssue(
      passingOptions({
        store: at.store,
        now: () => BASE_NOW,
        sendDate: BASE_NOW,
        warn: atWarn
      })
    )
    expect(atRes.planWarnings?.map(w => w.code)).toEqual([
      "subscriber_count_near_cap"
    ])
    expect(atWarn).toHaveBeenCalledWith(
      "newsletter_plan_cap_warning",
      expect.objectContaining({
        code: "subscriber_count_near_cap",
        activeSubscribers: String(NEWSLETTER_PLAN_WARNING_THRESHOLD)
      })
    )
  })
})
