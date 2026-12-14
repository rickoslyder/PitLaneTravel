/*
<ai_context>
Gate 8 — kill switch, pause and caps. A send proceeds only when the database
flag sending_enabled is true, the env flag NEWSLETTER_SENDING_ENABLED is exactly
"true", there is no active auto-pause, and the daily cap has room. Any of these
off or exhausted holds the send; it resumes automatically once the condition
clears and the gates are re-run. Pure: settings, env, pause state and the
day's sent count are injected.
</ai_context>
*/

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

  const dailySendCap = settings.dailySendCap ?? 0
  const sentToday = input.sentToday ?? 0
  if (dailySendCap > 0 && sentToday >= dailySendCap) {
    problems.push("daily send cap is exhausted")
  }

  if (problems.length > 0) {
    return gateFail(
      GATE_KILL_SWITCH,
      {
        sendingEnabled: settings.sendingEnabled,
        sentToday,
        dailySendCap,
        paused: input.paused
      },
      problems.join("; ")
    )
  }
  return gatePass(GATE_KILL_SWITCH, { sentToday, dailySendCap })
}
