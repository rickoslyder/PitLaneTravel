import { describe, expect, it } from "vitest"
import {
  NEWSLETTER_PLAN_WARNING_THRESHOLD,
  NEWSLETTER_POSTAL_ADDRESS,
  NEWSLETTER_POSTAL_ADDRESS_LINES,
  NEWSLETTER_RESEND_DAILY_CAP,
  NEWSLETTER_RESEND_MONTHLY_CAP,
  newsletterConfig
} from "./newsletter"
import {
  computeRemainingSendCapacity,
  evaluatePlanCapWarnings,
  resolveDailySendCap,
  resolveMonthlySendCap,
  startOfUtcDay,
  startOfUtcMonth
} from "@/lib/newsletter/digest-model"

describe("config/newsletter", () => {
  it("stores the canonical postal address in exact line order", () => {
    expect(NEWSLETTER_POSTAL_ADDRESS_LINES).toEqual([
      "Richard Bankole",
      "Pit Lane Travel",
      "447 Sutter St",
      "Ste 506 - 1160",
      "San Francisco, CA 94108"
    ])
    expect(NEWSLETTER_POSTAL_ADDRESS).toBe(
      [
        "Richard Bankole",
        "Pit Lane Travel",
        "447 Sutter St",
        "Ste 506 - 1160",
        "San Francisco, CA 94108"
      ].join("\n")
    )
    expect(newsletterConfig.postalAddress).toBe(NEWSLETTER_POSTAL_ADDRESS)
  })

  it("exposes Resend free-plan daily, monthly and warning config limits", () => {
    expect(NEWSLETTER_RESEND_DAILY_CAP).toBe(100)
    expect(NEWSLETTER_RESEND_MONTHLY_CAP).toBe(3000)
    expect(NEWSLETTER_PLAN_WARNING_THRESHOLD).toBe(80)
    expect(newsletterConfig.resendPlanLimits).toEqual({
      dailyCap: 100,
      monthlyCap: 3000,
      warningThreshold: 80
    })
  })
})

describe("newsletter send cap helpers", () => {
  it("clamps daily send caps to the configured Resend plan daily limit", () => {
    expect(resolveDailySendCap(null)).toBe(100)
    expect(resolveDailySendCap(10000)).toBe(100)
    expect(resolveDailySendCap(60)).toBe(60)
    expect(resolveDailySendCap(150, 200)).toBe(150)
    expect(resolveMonthlySendCap(undefined)).toBe(3000)
    expect(resolveMonthlySendCap(1500)).toBe(1500)
  })

  it("computes UTC day and UTC calendar month boundaries", () => {
    const sample = new Date("2027-03-31T23:45:12.345Z")
    expect(startOfUtcDay(sample).toISOString()).toBe("2027-03-31T00:00:00.000Z")
    expect(startOfUtcMonth(sample).toISOString()).toBe(
      "2027-03-01T00:00:00.000Z"
    )
  })

  it("computes remaining capacity against both daily and monthly caps", () => {
    expect(
      computeRemainingSendCapacity({
        dailySendCap: 10000,
        sentToday: 90,
        sentThisMonth: 2995
      })
    ).toEqual({
      dailyCap: 100,
      monthlyCap: 3000,
      remainingDaily: 10,
      remainingMonthly: 5,
      remaining: 5,
      limitingCap: "none"
    })

    expect(
      computeRemainingSendCapacity({
        dailySendCap: 100,
        sentToday: 100,
        sentThisMonth: 100
      }).limitingCap
    ).toBe("daily")

    expect(
      computeRemainingSendCapacity({
        dailySendCap: 100,
        sentToday: 10,
        sentThisMonth: 3000
      }).limitingCap
    ).toBe("monthly")
  })

  it("flags warnings at >=80 subscribers and >80 projected issue size", () => {
    expect(
      evaluatePlanCapWarnings({
        activeSubscribers: 79,
        projectedIssueSize: 80
      })
    ).toEqual([])

    expect(
      evaluatePlanCapWarnings({
        activeSubscribers: 80,
        projectedIssueSize: 80
      }).map(w => w.code)
    ).toEqual(["subscriber_count_near_cap"])

    expect(
      evaluatePlanCapWarnings({
        activeSubscribers: 79,
        projectedIssueSize: 81
      }).map(w => w.code)
    ).toEqual(["projected_issue_size_near_cap"])

    expect(
      evaluatePlanCapWarnings({
        activeSubscribers: 85,
        projectedIssueSize: 85
      }).map(w => w.code)
    ).toEqual(["subscriber_count_near_cap", "projected_issue_size_near_cap"])
  })
})
