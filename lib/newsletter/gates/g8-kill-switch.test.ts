import { describe, expect, it } from "vitest"
import {
  NEWSLETTER_RESEND_DAILY_CAP,
  NEWSLETTER_RESEND_MONTHLY_CAP
} from "@/config/newsletter"
import {
  checkKillSwitch,
  GATE_KILL_SWITCH,
  NEWSLETTER_SENDING_ENABLED_ENV
} from "./g8-kill-switch"

const OPEN = {
  settings: {
    sendingEnabled: true,
    dailySendCap: NEWSLETTER_RESEND_DAILY_CAP
  },
  env: { NEWSLETTER_SENDING_ENABLED: "true" },
  paused: false,
  sentToday: 5,
  sentThisMonth: 50
}

describe("g8 kill switch", () => {
  it("passes when every condition is clear", () => {
    expect(checkKillSwitch(OPEN).passed).toBe(true)
  })

  it("fails when sending_enabled is off", () => {
    const result = checkKillSwitch({
      ...OPEN,
      settings: { ...OPEN.settings, sendingEnabled: false }
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/sending_enabled is off/)
  })

  it("fails when the env flag is not 'true'", () => {
    const result = checkKillSwitch({
      ...OPEN,
      env: { NEWSLETTER_SENDING_ENABLED: "false" }
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/not 'true'/)
  })

  it("fails when an auto-pause is active", () => {
    const result = checkKillSwitch({ ...OPEN, paused: true })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/auto-pause/)
  })

  it("fails when the daily cap is exhausted (clamped to Resend free-plan daily cap)", () => {
    const result = checkKillSwitch({
      ...OPEN,
      settings: { sendingEnabled: true, dailySendCap: 10000 },
      sentToday: NEWSLETTER_RESEND_DAILY_CAP
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/daily send cap is exhausted/)
    expect(result.detail.dailySendCap).toBe(NEWSLETTER_RESEND_DAILY_CAP)
  })

  it("fails when the calendar-month send cap is exhausted", () => {
    const result = checkKillSwitch({
      ...OPEN,
      sentToday: 0,
      sentThisMonth: NEWSLETTER_RESEND_MONTHLY_CAP
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/monthly send cap is exhausted/)
    expect(result.detail.monthlySendCap).toBe(NEWSLETTER_RESEND_MONTHLY_CAP)
  })

  it("blocks a dry-run when the kill switch is off", () => {
    // A dry run still must not send, so the kill switch must be off too.
    const result = checkKillSwitch({
      settings: { sendingEnabled: false, dailySendCap: 100 },
      env: { NEWSLETTER_SENDING_ENABLED: "true" },
      paused: false,
      sentToday: 0,
      sentThisMonth: 0
    })
    expect(result.passed).toBe(false)
  })

  it("exposes the gate name and env flag", () => {
    expect(GATE_KILL_SWITCH).toBe("g8_kill_switch")
    expect(NEWSLETTER_SENDING_ENABLED_ENV).toBe("NEWSLETTER_SENDING_ENABLED")
  })
})
