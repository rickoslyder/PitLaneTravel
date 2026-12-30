import { useSyncExternalStore } from "react"
import { COUNTRY_COOKIE, readCookie } from "@/lib/units/preference"

// The cookie is set with the page load and does not change while it is open.
const subscribe = () => () => {}

/**
 * True only when the country cookie says exactly "US". The units and currency
 * choices are deliberately ignored: they say nothing about where someone is.
 */
export function readUsVisitor(): boolean {
  return readCookie(document.cookie, COUNTRY_COOKIE) === "US"
}

const serverSnapshot = () => false

/**
 * False on the server and during hydration, so the cached HTML is the same for
 * everyone; a US visitor's view updates after mount.
 */
export function useUsVisitor(): boolean {
  return useSyncExternalStore(subscribe, readUsVisitor, serverSnapshot)
}
