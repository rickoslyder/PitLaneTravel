"use server"

import { headers } from "next/headers"
import {
  extractClientIp,
  unsubscribeByToken
} from "@/lib/newsletter/unsubscribe"

export type ConfirmUnsubscribeActionResult =
  | { status: "confirmed" }
  | { status: "error"; message: string }

export async function confirmUnsubscribeAction(
  rawToken: string
): Promise<ConfirmUnsubscribeActionResult> {
  try {
    const requestHeaders = await headers()
    await unsubscribeByToken(rawToken, {
      channel: "web",
      ip: extractClientIp(requestHeaders),
      userAgent: requestHeaders.get("user-agent")
    })
    return { status: "confirmed" }
  } catch (error) {
    console.error("[newsletter/unsubscribe] Web confirmation failed:", error)
    return {
      status: "error",
      message:
        "We could not complete your request right now. Please try again in a moment."
    }
  }
}
