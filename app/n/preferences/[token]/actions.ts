"use server"

import { headers } from "next/headers"
import { SIGNUP_DISABLED_MESSAGE } from "@/lib/newsletter/preferences-summary"

export interface SavePreferencesActionInput {
  token: string
  frequencyInstant: boolean
  frequencyWeekly: boolean
  topicKeys: string[]
  allChangeTypes?: boolean
}

export type SavePreferencesActionResult =
  | {
      ok: true
      frequencyInstant: boolean
      frequencyWeekly: boolean
      topicKeys: string[]
      savedAt: string
    }
  | {
      ok: false
      code: "disabled" | "invalid_token" | "validation_error" | "error"
      error: string
      invalidKeys?: string[]
    }

export type UnsubscribeActionResult =
  | { ok: true }
  | {
      ok: false
      code: "disabled" | "invalid_token" | "error"
      error: string
    }

function isSignupEnabled(): boolean {
  return process.env.NEWSLETTER_SIGNUP_ENABLED === "true"
}

async function readRequestMeta(): Promise<{
  ip: string | null
  userAgent: string | null
}> {
  const headerList = await headers()
  const forwarded = headerList.get("x-forwarded-for")?.split(",")[0]?.trim()
  const realIp = headerList.get("x-real-ip")?.trim()
  const userAgent = headerList.get("user-agent")?.trim() ?? null
  return {
    ip: forwarded || realIp || null,
    userAgent
  }
}

export async function saveNewsletterPreferencesAction(
  input: SavePreferencesActionInput
): Promise<SavePreferencesActionResult> {
  if (!isSignupEnabled()) {
    return {
      ok: false,
      code: "disabled",
      error: SIGNUP_DISABLED_MESSAGE
    }
  }

  try {
    const [requestMeta, { savePreferencesForToken }] = await Promise.all([
      readRequestMeta(),
      import("@/lib/newsletter/preferences")
    ])

    return await savePreferencesForToken(
      input.token,
      {
        frequencyInstant: input.frequencyInstant,
        frequencyWeekly: input.frequencyWeekly,
        topicKeys: input.topicKeys,
        allChangeTypes: input.allChangeTypes
      },
      requestMeta
    )
  } catch (error) {
    const name = error instanceof Error ? error.name : "UnknownError"
    console.error("newsletter_preferences_save_failed", { error: name })
    return {
      ok: false,
      code: "error",
      error: "We could not save your preferences right now. Please try again."
    }
  }
}

export async function unsubscribeFromPreferencesAction(
  token: string
): Promise<UnsubscribeActionResult> {
  if (!isSignupEnabled()) {
    return {
      ok: false,
      code: "disabled",
      error: SIGNUP_DISABLED_MESSAGE
    }
  }

  try {
    const [requestMeta, { unsubscribeForPreferencesToken }] = await Promise.all(
      [readRequestMeta(), import("@/lib/newsletter/preferences")]
    )

    return await unsubscribeForPreferencesToken(token, requestMeta)
  } catch (error) {
    const name = error instanceof Error ? error.name : "UnknownError"
    console.error("newsletter_preferences_unsubscribe_failed", { error: name })
    return {
      ok: false,
      code: "error",
      error:
        "We could not process your unsubscribe request right now. Please try again."
    }
  }
}
