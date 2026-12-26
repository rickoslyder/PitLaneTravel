"use client"

import { useUser } from "@clerk/nextjs"
import { useAnalyticsConsent } from "@/lib/analytics-consent"
import {
  identifyPostHog,
  resetPostHogIfIdentified
} from "@/lib/analytics-events"
import { takeAuthIntent } from "@/lib/analytics/auth-intent"
import { captureAnalyticsEvent } from "@/lib/analytics/capture"
import { useEffect } from "react"

export function PostHogUserIdentify() {
  const { user, isLoaded } = useUser()
  const consent = useAnalyticsConsent()
  const userId = user?.id
  // Best effort: a linked social account means the OAuth path was available.
  const method = user?.externalAccounts?.length ? "oauth" : "email"

  useEffect(() => {
    if (consent !== "granted") {
      return
    }
    if (!isLoaded) {
      return
    }
    if (userId) {
      identifyPostHog(userId)
      const intent = takeAuthIntent()
      if (intent) {
        captureAnalyticsEvent({
          event: intent === "signup" ? "sign up completed" : "login completed",
          method
        })
      }
    } else {
      // Anonymous visitors keep one distinct_id and one session. Only a
      // sign-out (browser still identified, Clerk signed out) resets.
      resetPostHogIfIdentified()
    }
  }, [consent, isLoaded, userId, method])

  return null
}
