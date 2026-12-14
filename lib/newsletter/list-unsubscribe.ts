import { SITE_ORIGIN } from "@/lib/site-metadata"

export const LIST_UNSUBSCRIBE_MAILTO =
  "mailto:unsubscribe@notifications.pitlanetravel.com?subject=unsubscribe"

export const LIST_UNSUBSCRIBE_POST_VALUE = "List-Unsubscribe=One-Click" as const

export const ONE_CLICK_UNSUBSCRIBE_PATH_PREFIX = "/n/u"
export const UNSUBSCRIBE_PAGE_PATH_PREFIX = "/n/unsubscribe"

const INVALID_TOKEN_RE = /[\s\u0000-\u001f\u007f<>]/
const INVALID_MAILTO_RE = /[\r\n<>]/

export type EnvRecord = Record<string, string | undefined>

export interface ListUnsubscribeOptions {
  siteOrigin?: string
  env?: EnvRecord
  mailto?: string
}

export interface ListUnsubscribeHeaders {
  "List-Unsubscribe": string
  "List-Unsubscribe-Post": typeof LIST_UNSUBSCRIBE_POST_VALUE
}

function normalizeHttpOrigin(raw: string, label: string): string {
  const trimmed = raw.trim()
  if (!trimmed) {
    throw new Error(`${label} must not be empty`)
  }
  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    throw new Error(`${label} must be a valid URL`)
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(`${label} must use http or https`)
  }
  return parsed.origin
}

function normalizePreviewHost(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null
    }
    return parsed.origin
  } catch {
    return null
  }
}

function assertRawToken(rawToken: string): string {
  if (typeof rawToken !== "string" || rawToken.length === 0) {
    throw new Error("Unsubscribe token is required")
  }
  if (INVALID_TOKEN_RE.test(rawToken)) {
    throw new Error("Unsubscribe token contains invalid characters")
  }
  return rawToken
}

function normalizeMailto(mailto: string | undefined): string {
  const value = (mailto ?? LIST_UNSUBSCRIBE_MAILTO).trim()
  if (
    !value.toLowerCase().startsWith("mailto:") ||
    INVALID_MAILTO_RE.test(value)
  ) {
    throw new Error("List-Unsubscribe mailto value is invalid")
  }
  return value
}

export function resolveNewsletterSiteOrigin(
  options: Pick<ListUnsubscribeOptions, "siteOrigin" | "env"> = {}
): string {
  if (options.siteOrigin !== undefined) {
    return normalizeHttpOrigin(options.siteOrigin, "siteOrigin")
  }

  const env = options.env ?? process.env

  const configured = env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) {
    return normalizeHttpOrigin(configured, "NEXT_PUBLIC_SITE_URL")
  }

  if (env.VERCEL_ENV === "preview" && env.VERCEL_URL) {
    const previewOrigin = normalizePreviewHost(env.VERCEL_URL)
    if (previewOrigin) {
      return previewOrigin
    }
  }

  return SITE_ORIGIN
}

export function buildOneClickUnsubscribeUrl(
  rawToken: string,
  options: Pick<ListUnsubscribeOptions, "siteOrigin" | "env"> = {}
): string {
  const token = assertRawToken(rawToken)
  const origin = resolveNewsletterSiteOrigin(options)
  return `${origin}${ONE_CLICK_UNSUBSCRIBE_PATH_PREFIX}/${encodeURIComponent(token)}`
}

export function buildUnsubscribePageUrl(
  rawToken: string,
  options: Pick<ListUnsubscribeOptions, "siteOrigin" | "env"> = {}
): string {
  const token = assertRawToken(rawToken)
  const origin = resolveNewsletterSiteOrigin(options)
  return `${origin}${UNSUBSCRIBE_PAGE_PATH_PREFIX}/${encodeURIComponent(token)}`
}

export function buildListUnsubscribeHeaders(
  rawToken: string,
  options: ListUnsubscribeOptions = {}
): ListUnsubscribeHeaders {
  const oneClickUrl = buildOneClickUnsubscribeUrl(rawToken, options)
  const mailto = normalizeMailto(options.mailto)
  return {
    "List-Unsubscribe": `<${oneClickUrl}>, <${mailto}>`,
    "List-Unsubscribe-Post": LIST_UNSUBSCRIBE_POST_VALUE
  }
}
