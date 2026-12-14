"use server"

import type { NewsletterConfirmResult } from "@/lib/newsletter/confirm"
import type { NewsletterSignupResult } from "@/lib/newsletter/signup"

export type { NewsletterConfirmResult, NewsletterSignupResult }

const SIGNUP_DISABLED_RESPONSE: NewsletterSignupResult = {
  success: false,
  message: "Newsletter signup is not available yet.",
  validating: false
}

function isNextNavigationError(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("digest" in error)) {
    return false
  }
  const digest = String((error as { digest: unknown }).digest)
  return (
    digest.startsWith("NEXT_REDIRECT") ||
    digest.startsWith("NEXT_NOT_FOUND") ||
    digest.startsWith("NEXT_HTTP_ERROR_FALLBACK")
  )
}

export async function subscribeToNewsletter(
  _prevState: unknown,
  formData: FormData
): Promise<NewsletterSignupResult> {
  if (process.env.NEWSLETTER_SIGNUP_ENABLED !== "true") {
    return { ...SIGNUP_DISABLED_RESPONSE }
  }

  if (!(formData instanceof FormData)) {
    return {
      success: false,
      message: "Please enter a valid email address.",
      validating: false,
      fieldErrors: { email: "Please enter a valid email address." }
    }
  }

  const { executeNewsletterSignup, parseSignupFormData } = await import(
    "@/lib/newsletter/signup"
  )
  const input = parseSignupFormData(formData)

  if (typeof input.honeypot === "string" && input.honeypot.trim().length > 0) {
    return executeNewsletterSignup(input)
  }

  const [{ headers }, { getAuthedUserId }] = await Promise.all([
    import("next/headers"),
    import("@/lib/auth")
  ])
  const headersList = await headers()
  const forwarded = headersList.get("x-forwarded-for")
  const firstForwarded = forwarded?.split(",")[0]?.trim()
  const ip = firstForwarded || headersList.get("x-real-ip")?.trim() || "unknown"

  const resolveUserId = async (): Promise<string | null> => {
    try {
      return await getAuthedUserId()
    } catch (error) {
      if (isNextNavigationError(error)) throw error
      return null
    }
  }

  return executeNewsletterSignup(input, {
    ip,
    userAgent: headersList.get("user-agent"),
    referer: headersList.get("referer"),
    countryHint: headersList.get("x-vercel-ip-country"),
    resolveUserId
  })
}

export async function confirmNewsletterSubscription(
  token: string
): Promise<NewsletterConfirmResult> {
  if (process.env.NEWSLETTER_SIGNUP_ENABLED !== "true") {
    return { status: "disabled" }
  }

  if (typeof token !== "string" || token.length === 0) {
    return { status: "unknown" }
  }

  const [{ headers }, { executeNewsletterConfirmation }] = await Promise.all([
    import("next/headers"),
    import("@/lib/newsletter/confirm")
  ])
  const headersList = await headers()
  const forwarded = headersList.get("x-forwarded-for")
  const firstForwarded = forwarded?.split(",")[0]?.trim()
  const ip = firstForwarded || headersList.get("x-real-ip")?.trim() || null

  return executeNewsletterConfirmation(token, {
    ip,
    userAgent: headersList.get("user-agent")
  })
}
