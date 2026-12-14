import { beforeEach, describe, expect, it, vi } from "vitest"
import type { SelectNlSubscriber } from "@/db/schema/newsletter-schema"

vi.mock("server-only", () => ({}))
vi.mock("@/db/db", () => ({ db: {} }))
vi.mock("@/lib/resend", () => ({ resend: {} }))

import {
  CONFIRM_ORIGIN_TOLERANCE_MS,
  shouldSendReminder,
  runNewsletterMaintenance,
  type MaintenanceStore,
  type ReminderCandidateRow
} from "./maintenance"
import type { ConfirmationEmailSender } from "./confirmation-email"

const NOW = new Date("2027-03-13T15:00:00.000Z")
const MS_PER_DAY = 24 * 60 * 60 * 1000

function daysAgo(days: number): Date {
  return new Date(NOW.getTime() - days * MS_PER_DAY)
}

function buildSubscriber(
  id: string,
  overrides: Partial<SelectNlSubscriber> = {}
): SelectNlSubscriber {
  return {
    id,
    email: `${id}@example.test`,
    userId: null,
    status: "pending",
    confirmedAt: null,
    unsubscribedAt: null,
    frequencyInstant: false,
    frequencyWeekly: true,
    frequencyMonthly: false,
    canaryBucket: 50,
    countryHint: "GB",
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
    ...overrides
  }
}

interface InMemoryState {
  subscribers: Map<string, SelectNlSubscriber>
  confirmTokens: Map<string, Date | null>
  suppressions: Map<string, string>
  rotated: Array<{ subscriberId: string; now: Date }>
}

function createStore(state: InMemoryState): MaintenanceStore {
  return {
    async expirePendingSubscribers(cutoff) {
      let expired = 0
      for (const [id, subscriber] of state.subscribers) {
        if (
          subscriber.status === "pending" &&
          subscriber.createdAt.getTime() < cutoff.getTime()
        ) {
          state.subscribers.delete(id)
          state.confirmTokens.delete(id)
          expired += 1
        }
      }
      return expired
    },

    async listReminderCandidates({ minCreatedAt, maxCreatedAt }) {
      const rows: ReminderCandidateRow[] = []
      for (const subscriber of state.subscribers.values()) {
        if (subscriber.status !== "pending") continue
        if (subscriber.createdAt.getTime() < minCreatedAt.getTime()) continue
        if (subscriber.createdAt.getTime() >= maxCreatedAt.getTime()) continue
        rows.push({
          subscriber,
          confirmTokenCreatedAt: state.confirmTokens.get(subscriber.id) ?? null
        })
      }
      return rows
    },

    async rotateConfirmToken(subscriberId, now) {
      state.confirmTokens.set(subscriberId, now)
      state.rotated.push({ subscriberId, now })
      return `raw-${subscriberId}-${now.getTime()}`
    },

    async syncSuppressions() {
      let inserted = 0
      for (const subscriber of state.subscribers.values()) {
        if (
          subscriber.status !== "bounced" &&
          subscriber.status !== "complained"
        ) {
          continue
        }
        const email = subscriber.email.trim().toLowerCase()
        if (state.suppressions.has(email)) continue
        const reason =
          subscriber.status === "bounced" ? "hard bounce" : "complaint"
        state.suppressions.set(email, reason)
        inserted += 1
      }
      return inserted
    }
  }
}

function makeSender() {
  const calls: Array<{ subscriberId: string; rawToken: string }> = []
  const sender: ConfirmationEmailSender = {
    async sendConfirmationEmail(subscriber, rawToken) {
      calls.push({ subscriberId: subscriber.id, rawToken })
    }
  }
  return { sender, calls }
}

beforeEach(() => {
  vi.restoreAllMocks()
})

describe("shouldSendReminder", () => {
  it("is due only for a pending subscriber still holding the original confirm token", () => {
    const original = daysAgo(4)
    const due = {
      subscriber: buildSubscriber("s1", { createdAt: original }),
      confirmTokenCreatedAt: original
    }
    expect(shouldSendReminder(due)).toBe(true)

    const rotated = {
      subscriber: buildSubscriber("s1", { createdAt: original }),
      confirmTokenCreatedAt: new Date(
        original.getTime() + CONFIRM_ORIGIN_TOLERANCE_MS + 1
      )
    }
    expect(shouldSendReminder(rotated)).toBe(false)
  })

  it("is not due without a confirm token or for non-pending subscribers", () => {
    expect(
      shouldSendReminder({
        subscriber: buildSubscriber("s1", { createdAt: daysAgo(4) }),
        confirmTokenCreatedAt: null
      })
    ).toBe(false)

    expect(
      shouldSendReminder({
        subscriber: buildSubscriber("s1", {
          createdAt: daysAgo(4),
          status: "active"
        }),
        confirmTokenCreatedAt: daysAgo(4)
      })
    ).toBe(false)
  })
})

describe("runNewsletterMaintenance", () => {
  it("expires pending subscribers older than 30 days and keeps everyone else", async () => {
    const state: InMemoryState = {
      subscribers: new Map(),
      confirmTokens: new Map(),
      suppressions: new Map(),
      rotated: []
    }
    const old = buildSubscriber("old", { createdAt: daysAgo(31) })
    const young = buildSubscriber("young", { createdAt: daysAgo(10) })
    const active = buildSubscriber("active", {
      createdAt: daysAgo(40),
      status: "active"
    })
    state.subscribers.set(old.id, old)
    state.subscribers.set(young.id, young)
    state.subscribers.set(active.id, active)

    const result = await runNewsletterMaintenance({
      now: NOW,
      env: {},
      store: createStore(state),
      confirmationEmailSender: makeSender().sender
    })

    expect(result.expired).toBe(1)
    expect(state.subscribers.has("old")).toBe(false)
    expect(state.subscribers.has("young")).toBe(true)
    expect(state.subscribers.has("active")).toBe(true)
  })

  it("sends exactly one reminder and is idempotent across re-runs", async () => {
    const state: InMemoryState = {
      subscribers: new Map(),
      confirmTokens: new Map(),
      suppressions: new Map(),
      rotated: []
    }
    const createdAt = daysAgo(4)
    const subscriber = buildSubscriber("sub-1", { createdAt })
    state.subscribers.set(subscriber.id, subscriber)
    state.confirmTokens.set(subscriber.id, createdAt)
    const { sender, calls } = makeSender()

    const env = { NEWSLETTER_SIGNUP_ENABLED: "true" }

    const first = await runNewsletterMaintenance({
      now: NOW,
      env,
      store: createStore(state),
      confirmationEmailSender: sender
    })
    expect(first.remindersSent).toBe(1)
    expect(first.remindersEligible).toBe(1)
    expect(calls).toHaveLength(1)
    expect(calls[0].subscriberId).toBe("sub-1")
    // Rotation reset the token so the original-token condition no longer holds.
    expect(state.confirmTokens.get("sub-1")).toEqual(NOW)

    const second = await runNewsletterMaintenance({
      now: new Date(NOW.getTime() + 24 * MS_PER_DAY),
      env,
      store: createStore(state),
      confirmationEmailSender: sender
    })
    expect(second.remindersSent).toBe(0)
    expect(second.remindersEligible).toBe(0)
    expect(calls).toHaveLength(1)
  })

  it("does not remind when the signup flag is off", async () => {
    const state: InMemoryState = {
      subscribers: new Map(),
      confirmTokens: new Map(),
      suppressions: new Map(),
      rotated: []
    }
    const createdAt = daysAgo(4)
    const subscriber = buildSubscriber("sub-1", { createdAt })
    state.subscribers.set(subscriber.id, subscriber)
    state.confirmTokens.set(subscriber.id, createdAt)
    const { sender, calls } = makeSender()

    const result = await runNewsletterMaintenance({
      now: NOW,
      env: { NEWSLETTER_SIGNUP_ENABLED: "false" },
      store: createStore(state),
      confirmationEmailSender: sender
    })

    expect(result.remindersSent).toBe(0)
    expect(calls).toHaveLength(0)
    // Expiry still runs when the signup flag is off.
    expect(state.subscribers.has("sub-1")).toBe(true)
  })

  it("skips a reminder when the confirm token was already rotated", async () => {
    const state: InMemoryState = {
      subscribers: new Map(),
      confirmTokens: new Map(),
      suppressions: new Map(),
      rotated: []
    }
    const createdAt = daysAgo(6)
    const subscriber = buildSubscriber("sub-1", { createdAt })
    state.subscribers.set(subscriber.id, subscriber)
    state.confirmTokens.set(subscriber.id, daysAgo(1))
    const { sender, calls } = makeSender()

    const result = await runNewsletterMaintenance({
      now: NOW,
      env: { NEWSLETTER_SIGNUP_ENABLED: "true" },
      store: createStore(state),
      confirmationEmailSender: sender
    })

    expect(result.remindersSent).toBe(0)
    expect(calls).toHaveLength(0)
  })

  it("syncs bounced and complained subscribers into suppressions idempotently", async () => {
    const state: InMemoryState = {
      subscribers: new Map(),
      confirmTokens: new Map(),
      suppressions: new Map(),
      rotated: []
    }
    const bounced = buildSubscriber("b1", {
      status: "bounced",
      email: "b1@example.test"
    })
    const complained = buildSubscriber("c1", {
      status: "complained",
      email: "c1@example.test"
    })
    const active = buildSubscriber("a1", {
      status: "active",
      email: "a1@example.test"
    })
    for (const sub of [bounced, complained, active]) {
      state.subscribers.set(sub.id, sub)
    }

    const store = createStore(state)
    const first = await runNewsletterMaintenance({
      now: NOW,
      env: {},
      store,
      confirmationEmailSender: makeSender().sender
    })
    expect(first.suppressionsSynced).toBe(2)
    expect(state.suppressions.get("b1@example.test")).toBe("hard bounce")
    expect(state.suppressions.get("c1@example.test")).toBe("complaint")

    const second = await runNewsletterMaintenance({
      now: NOW,
      env: {},
      store,
      confirmationEmailSender: makeSender().sender
    })
    expect(second.suppressionsSynced).toBe(0)
  })
})
