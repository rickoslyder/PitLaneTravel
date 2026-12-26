import {
  isAnalyticsGranted,
  subscribeAnalyticsConsent
} from "@/lib/analytics-consent"

/**
 * Remembers, for the length of one auth attempt, whether the visitor started on
 * the sign-in or the sign-up form. Clerk can finish in this page or after an
 * OAuth redirect to a fresh page load, so the mark has to survive a reload.
 *
 * The value is the literal "login" or "signup" plus a timestamp. It holds no
 * identifier, is written only after analytics consent is granted, and is
 * removed as soon as the completion event is read.
 */
export const AUTH_INTENT_STORAGE_KEY = "pitlane.auth-intent"

export type AuthIntent = "login" | "signup"

const MAX_AGE_MS = 30 * 60 * 1000

function sessionStore(): Storage | null {
  if (typeof window === "undefined") return null
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

export function markAuthIntent(intent: AuthIntent, now = Date.now()): void {
  if (!isAnalyticsGranted()) return
  try {
    sessionStore()?.setItem(AUTH_INTENT_STORAGE_KEY, `${intent}:${now}`)
  } catch {
    // Storage is optional; a missed mark only drops one completion event.
  }
}

/**
 * Marks the intent now and again whenever analytics consent changes, so a
 * visitor who accepts the banner while still on the form is still counted.
 * markAuthIntent itself is a no-op unless consent is granted. Returns the
 * unsubscribe function.
 */
export function watchAuthIntent(intent: AuthIntent): () => void {
  markAuthIntent(intent)
  return subscribeAnalyticsConsent(() => markAuthIntent(intent))
}

export function parseAuthIntent(
  raw: string | null,
  now = Date.now()
): AuthIntent | null {
  if (!raw) return null
  const [intent, stamp] = raw.split(":")
  if (intent !== "login" && intent !== "signup") return null
  const at = Number(stamp)
  if (!Number.isFinite(at) || now - at > MAX_AGE_MS || now < at) return null
  return intent
}

/** Reads and clears the mark. Returns null when absent, stale or malformed. */
export function takeAuthIntent(now = Date.now()): AuthIntent | null {
  const store = sessionStore()
  if (!store) return null
  try {
    const raw = store.getItem(AUTH_INTENT_STORAGE_KEY)
    store.removeItem(AUTH_INTENT_STORAGE_KEY)
    return parseAuthIntent(raw, now)
  } catch {
    return null
  }
}
