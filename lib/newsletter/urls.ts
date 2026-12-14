import { SITE_ORIGIN } from "@/lib/site-metadata"

function trimOrigin(origin: string): string {
  return origin.replace(/\/+$/, "")
}

export function buildConfirmPath(rawToken: string): string {
  return `/n/confirm/${encodeURIComponent(rawToken)}`
}

export function buildConfirmUrl(
  rawToken: string,
  origin: string = SITE_ORIGIN
): string {
  return `${trimOrigin(origin)}${buildConfirmPath(rawToken)}`
}

export function buildPreferencesPath(rawToken: string): string {
  return `/n/preferences/${encodeURIComponent(rawToken)}`
}

export function buildPreferencesUrl(
  rawToken: string,
  origin: string = SITE_ORIGIN
): string {
  return `${trimOrigin(origin)}${buildPreferencesPath(rawToken)}`
}

export function buildUnsubscribePath(rawToken: string): string {
  return `/n/unsubscribe/${encodeURIComponent(rawToken)}`
}

export function buildUnsubscribeUrl(
  rawToken: string,
  origin: string = SITE_ORIGIN
): string {
  return `${trimOrigin(origin)}${buildUnsubscribePath(rawToken)}`
}
