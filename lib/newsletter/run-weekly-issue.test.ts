import { describe, expect, it } from "vitest"
import type {
  SelectNlItem,
  SelectNlSetting,
  SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import { fetchMock, textResponse } from "./gates/test-utils"
import type { NewsletterItemInput } from "./gates/types"
import {
  buildWeeklyIssueKey,
  computeCanarySliceSize,
  createFakeTransport,
  createInMemoryRunWeeklyIssueStore,
  deliveryThresholdsFromSettings,
  evaluateDeliveryHealth,
  runWeeklyIssue,
  selectCanarySubscribers,
  type RunWeeklyIssueOptions,
  type RunWeeklyIssueStore
} from "./run-weekly-issue"

const BASE_NOW = new Date("2027-03-11T15:00:00.000Z")
const REAL_POSTAL_ADDRESS =
  "PitLane Travel Ltd, 123 Trackside Road, London, EC1A 1BB, United Kingdom"

function buildSettings(
  overrides: Partial<SelectNlSetting> = {}
): SelectNlSetting {
  return {
    id: 1,
    sendingEnabled: false,
    dryRunIssuesRemaining: 3,
    dailySendCap: 10000,
    canaryPercent: 5,
    canaryMin: 20,
    canaryMax: 200,
    canaryWaitMinutes: 60,
    bouncePausePct: "2.00",
    complaintPausePct: "0.10",
    complaintStopPct: "0.30",
    maxAlertsPerSubscriberPerDay: 1,
    postalAddress: "[POSTAL ADDRESS PENDING]",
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
    raceKey: null,
    headline: "Belgian Grand Prix 2027 grandstand seats open for general sale",
    body: "General sale for grandstand seats opened on March 10, 2027.",
    factKey: "ticket",
    factValue: { status: "on_sale" },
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
    extractFact: (_html: string, item: NewsletterItemInput) => item.factValue,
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
