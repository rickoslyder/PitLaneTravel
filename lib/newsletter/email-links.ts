import { SITE_ORIGIN } from "@/lib/site-metadata"

export const EMAIL_LINK_KINDS = ["weekly", "alert"] as const
export type EmailLinkKind = (typeof EMAIL_LINK_KINDS)[number]

export const EMAIL_UTM_SOURCE = "newsletter" as const
export const EMAIL_UTM_MEDIUM = "email" as const

export interface BuildEmailLinkOptions {
  kind: EmailLinkKind
  sendDate: Date
  content?: string
}

const PITLANE_HOSTS = new Set(["www.pitlanetravel.com", "pitlanetravel.com"])

const TOKEN_PATH_PREFIXES = [
  "/n",
  "/newsletter/confirm",
  "/newsletter/preferences",
  "/newsletter/unsubscribe"
] as const

const SAFE_UTM_CONTENT_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MAX_UTM_CONTENT_LENGTH = 48
const UUID_PATTERN =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i
const LONG_HEX_PATTERN = /[0-9a-f]{16,}/i
const LONG_TOKEN_SEGMENT_PATTERN = /[a-z0-9]{20,}/i

const FORBIDDEN_OPTION_KEYS = [
  "subscriberId",
  "subscriber_id",
  "email",
  "token"
] as const

const FORBIDDEN_INDEXABLE_QUERY_KEYS = new Set([
  "subscriber",
  "subscriber_id",
  "subscriberid",
  "email",
  "token"
])

const TRACKING_QUERY_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term"
] as const

function isValidKind(kind: unknown): kind is EmailLinkKind {
  return kind === "weekly" || kind === "alert"
}

function parseInputUrl(rawUrl: string): URL {
  const trimmed = rawUrl.trim()
  if (!trimmed) {
    throw new Error("Email link URL must not be empty.")
  }
  if (trimmed.startsWith("//")) {
    throw new Error("Protocol-relative URLs are not allowed in email links.")
  }

  let parsed: URL
  try {
    parsed = trimmed.startsWith("/")
      ? new URL(trimmed, SITE_ORIGIN)
      : new URL(trimmed)
  } catch {
    throw new Error(`Invalid email link URL: ${rawUrl}`)
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(`Unsupported email link protocol: ${parsed.protocol}`)
  }

  return parsed
}

export function formatUtcIsoDate(date: Date): string {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime())) {
    throw new RangeError("sendDate must be a valid Date.")
  }
  const year = String(date.getUTCFullYear()).padStart(4, "0")
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function buildUtmCampaign(kind: EmailLinkKind, sendDate: Date): string {
  if (!isValidKind(kind)) {
    throw new RangeError(
      `Unsupported email campaign kind: ${String(kind)}. Expected "weekly" or "alert".`
    )
  }
  return `${kind}-${formatUtcIsoDate(sendDate)}`
}

export function isPitLaneTravelUrl(url: string | URL): boolean {
  try {
    const parsed = url instanceof URL ? url : parseInputUrl(url)
    return PITLANE_HOSTS.has(parsed.hostname.toLowerCase())
  } catch {
    return false
  }
}

export function isNewsletterTokenUrl(url: string | URL): boolean {
  let parsed: URL
  try {
    parsed = url instanceof URL ? url : parseInputUrl(url)
  } catch {
    return false
  }
  if (!PITLANE_HOSTS.has(parsed.hostname.toLowerCase())) {
    return false
  }
  const pathname = parsed.pathname.toLowerCase()
  return TOKEN_PATH_PREFIXES.some(
    prefix => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
}

function validateUtmContent(content: string): string {
  if (
    content.length === 0 ||
    content.length > MAX_UTM_CONTENT_LENGTH ||
    content.includes("@") ||
    UUID_PATTERN.test(content) ||
    LONG_HEX_PATTERN.test(content) ||
    LONG_TOKEN_SEGMENT_PATTERN.test(content) ||
    !SAFE_UTM_CONTENT_PATTERN.test(content)
  ) {
    throw new Error(
      "utm_content must be a short lowercase hyphenated position label and never a subscriber id, email or token."
    )
  }
  return content
}

function assertNoForbiddenOptionKeys(options: BuildEmailLinkOptions): void {
  const record = options as unknown as Record<string, unknown>
  for (const key of FORBIDDEN_OPTION_KEYS) {
    if (record[key] !== undefined) {
      throw new Error(
        `Email link options must not include ${key} for UTM tagging.`
      )
    }
  }
}

function assertCleanIndexableParams(parsed: URL): void {
  for (const [key, value] of parsed.searchParams.entries()) {
    if (FORBIDDEN_INDEXABLE_QUERY_KEYS.has(key.toLowerCase())) {
      throw new Error(
        `Indexable email links must not include sensitive query parameter "${key}".`
      )
    }
    if (value.includes("@") || UUID_PATTERN.test(value)) {
      throw new Error(
        `Indexable email links must not include personal identifiers in query parameter "${key}".`
      )
    }
  }
}

export function buildEmailLink(
  url: string,
  options: BuildEmailLinkOptions
): string {
  assertNoForbiddenOptionKeys(options)
  const campaign = buildUtmCampaign(options.kind, options.sendDate)
  const validatedContent =
    options.content !== undefined
      ? validateUtmContent(options.content)
      : undefined

  const trimmed = url.trim()
  if (trimmed.toLowerCase().startsWith("mailto:")) {
    return trimmed
  }

  const parsed = parseInputUrl(trimmed)

  if (!isPitLaneTravelUrl(parsed)) {
    return trimmed
  }

  if (isNewsletterTokenUrl(parsed)) {
    for (const key of TRACKING_QUERY_KEYS) {
      parsed.searchParams.delete(key)
    }
    return parsed.toString()
  }

  assertCleanIndexableParams(parsed)

  parsed.searchParams.set("utm_source", EMAIL_UTM_SOURCE)
  parsed.searchParams.set("utm_medium", EMAIL_UTM_MEDIUM)
  parsed.searchParams.set("utm_campaign", campaign)
  if (validatedContent !== undefined) {
    parsed.searchParams.set("utm_content", validatedContent)
  } else {
    parsed.searchParams.delete("utm_content")
  }

  return parsed.toString()
}
