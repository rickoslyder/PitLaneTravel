/*
<ai_context>
Gate 8 — kill switch, pause and caps. A send proceeds only when the database
flag sending_enabled is true, the env flag NEWSLETTER_SENDING_ENABLED is exactly
"true", there is no active auto-pause, and both the UTC-day send cap and
calendar-month send cap have room. Any of these off or exhausted holds the send;
it resumes automatically once the condition clears and the gates are re-run.
Pure: settings, env, pause state and the day/month sent counts are injected.
</ai_context>
*/

import {
  NEWSLETTER_RESEND_DAILY_CAP,
  NEWSLETTER_RESEND_MONTHLY_CAP
} from "@/config/newsletter"
import {
  gateFail,
  gatePass,
  type GateResult,
  type NewsletterSettingsInput
} from "./types"

export const GATE_KILL_SWITCH = "g8_kill_switch"
export const NEWSLETTER_SENDING_ENABLED_ENV = "NEWSLETTER_SENDING_ENABLED"

export interface KillSwitchInput {
  settings: NewsletterSettingsInput
  env?: Record<string, string | undefined> | null
  paused?: boolean
  sentToday?: number
  sentThisMonth?: number
  planDailyCap?: number
  monthlySendCap?: number
}

export function checkKillSwitch(input: KillSwitchInput): GateResult {
  const settings = input.settings ?? {}
  const env = input.env ?? {}
  const problems: string[] = []

  if (settings.sendingEnabled !== true) {
    problems.push("sending_enabled is off")
  }
  if (env[NEWSLETTER_SENDING_ENABLED_ENV] !== "true") {
    problems.push("NEWSLETTER_SENDING_ENABLED is not 'true'")
  }
  if (input.paused === true) {
    problems.push("an auto-pause is active")
  }

  const planDailyCap =
    input.planDailyCap !== undefined && Number.isFinite(input.planDailyCap)
      ? Math.max(0, Math.floor(input.planDailyCap))
      : NEWSLETTER_RESEND_DAILY_CAP
  const configuredDailyCap = settings.dailySendCap
  const dailySendCap =
    configuredDailyCap !== undefined && Number.isFinite(configuredDailyCap)
      ? Math.min(Math.max(0, Math.floor(configuredDailyCap)), planDailyCap)
      : planDailyCap
  const monthlySendCap =
    input.monthlySendCap !== undefined && Number.isFinite(input.monthlySendCap)
      ? Math.max(0, Math.floor(input.monthlySendCap))
      : NEWSLETTER_RESEND_MONTHLY_CAP

  const sentToday = Math.max(0, input.sentToday ?? 0)
  const sentThisMonth = Math.max(0, input.sentThisMonth ?? 0)

  if (dailySendCap > 0 && sentToday >= dailySendCap) {
    problems.push("daily send cap is exhausted")
  }
  if (monthlySendCap > 0 && sentThisMonth >= monthlySendCap) {
    problems.push("monthly send cap is exhausted")
  }

  if (problems.length > 0) {
    return gateFail(
      GATE_KILL_SWITCH,
      {
        sendingEnabled: settings.sendingEnabled,
        sentToday,
        dailySendCap,
        sentThisMonth,
        monthlySendCap,
        paused: input.paused
      },
      problems.join("; ")
    )
  }
  return gatePass(GATE_KILL_SWITCH, {
    sentToday,
    dailySendCap,
    sentThisMonth,
    monthlySendCap
  })
}
