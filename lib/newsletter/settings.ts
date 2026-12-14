/*
<ai_context>
Newsletter settings reader and sending kill-switch evaluation.

Bulk newsletter sending (weekly digests and alerts) is gated by
getSendingState(), which fails closed unless every condition holds:
  1. The single nl_settings row (id = 1) is readable from Postgres.
  2. nl_settings.sending_enabled is true.
  3. process.env.NEWSLETTER_SENDING_ENABLED is strictly "true".
  4. nl_settings.postal_address is set and not "[POSTAL ADDRESS PENDING]".
  5. nl_settings.sender_name and nl_settings.sender_address are present.

Transactional mail (double opt-in confirmation emails requested directly by a
person signing up) is governed separately by isTransactionalAllowed(): it is
allowed whenever NEWSLETTER_SIGNUP_ENABLED === "true", even while the bulk
sending kill switch or postal-address gate is off.
</ai_context>
*/

import "server-only"

import { eq } from "drizzle-orm"
import { db } from "@/db/db"
import {
  nlSettingsTable,
  type SelectNlSetting
} from "@/db/schema/newsletter-schema"

export const NEWSLETTER_SETTINGS_ROW_ID = 1
export const POSTAL_ADDRESS_PLACEHOLDER = "[POSTAL ADDRESS PENDING]"

const SENDER_ADDRESS_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type SendingBlockReason =
  | "settings_read_error"
  | "settings_row_missing"
  | "db_sending_disabled"
  | "env_sending_disabled"
  | "postal_address_placeholder"
  | "sender_name_missing"
  | "sender_address_missing"

export interface SendingState {
  enabled: boolean
  reasons: SendingBlockReason[]
}

export type EnvRecord = Record<string, string | undefined>

export interface SettingsStore {
  readSettings(): Promise<SelectNlSetting | null>
}

export interface SettingsOptions {
  env?: EnvRecord
  store?: SettingsStore
}

export const drizzleSettingsStore: SettingsStore = {
  async readSettings() {
    const [row] = await db
      .select()
      .from(nlSettingsTable)
      .where(eq(nlSettingsTable.id, NEWSLETTER_SETTINGS_ROW_ID))
      .limit(1)
    return row ?? null
  }
}

export function isPlaceholderPostalAddress(
  address: string | null | undefined
): boolean {
  if (!address) return true
  const trimmed = address.trim()
  if (!trimmed) return true
  return trimmed.toUpperCase().includes(POSTAL_ADDRESS_PLACEHOLDER)
}

export function isValidSenderAddress(
  address: string | null | undefined
): boolean {
  if (!address) return false
  return SENDER_ADDRESS_RE.test(address.trim())
}

/**
 * True only when `NEWSLETTER_SIGNUP_ENABLED` is strictly `"true"`.
 * Default off: public signup routes and forms stay inert until enabled.
 */
export function isNewsletterSignupEnabled(
  env: EnvRecord = process.env
): boolean {
  return env.NEWSLETTER_SIGNUP_ENABLED === "true"
}

/**
 * Whether transactional confirmation emails may be sent.
 *
 * Separated from `getSendingState()` by design:
 * - Bulk newsletter sending (digests and alerts) requires the DB kill switch,
 *   `NEWSLETTER_SENDING_ENABLED === "true"`, a real postal address, and valid
 *   sender settings.
 * - Transactional double opt-in confirmation emails are directly requested by
 *   a reader submitting the signup form, so they are allowed whenever the
 *   signup feature flag (`NEWSLETTER_SIGNUP_ENABLED === "true"`) is on, even
 *   while bulk newsletter sending is switched off or blocked on the postal
 *   address gate.
 */
export function isTransactionalAllowed(env: EnvRecord = process.env): boolean {
  return isNewsletterSignupEnabled(env)
}

/** Read the single `nl_settings` row (`id = 1`), or `null` if absent. */
export async function readNewsletterSettings(
  options: Pick<SettingsOptions, "store"> = {}
): Promise<SelectNlSetting | null> {
  const store = options.store ?? drizzleSettingsStore
  return store.readSettings()
}

/**
 * Pure evaluation of bulk newsletter sending eligibility given a loaded
 * `nl_settings` row and environment variables. Collects every active blocker
 * rather than stopping at the first one.
 */
export function evaluateSendingState(
  settings: SelectNlSetting | null,
  env: EnvRecord = process.env
): SendingState {
  const reasons: SendingBlockReason[] = []
  const envEnabled = env.NEWSLETTER_SENDING_ENABLED === "true"

  if (!settings) {
    reasons.push("settings_row_missing")
    if (!envEnabled) {
      reasons.push("env_sending_disabled")
    }
    return { enabled: false, reasons }
  }

  if (settings.sendingEnabled !== true) {
    reasons.push("db_sending_disabled")
  }

  if (!envEnabled) {
    reasons.push("env_sending_disabled")
  }

  if (isPlaceholderPostalAddress(settings.postalAddress)) {
    reasons.push("postal_address_placeholder")
  }

  if (!settings.senderName || !settings.senderName.trim()) {
    reasons.push("sender_name_missing")
  }

  if (!isValidSenderAddress(settings.senderAddress)) {
    reasons.push("sender_address_missing")
  }

  return {
    enabled: reasons.length === 0,
    reasons
  }
}

/**
 * Determine whether bulk newsletter sending is currently allowed.
 *
 * Fails closed: if `nl_settings` cannot be read or is missing, returns
 * `{ enabled: false, reasons: [...] }`. Both the database flag
 * (`nl_settings.sending_enabled`) and the environment flag
 * (`NEWSLETTER_SENDING_ENABLED === "true"`), plus a non-placeholder postal
 * address and valid sender identity, must all hold for `enabled` to be `true`.
 */
export async function getSendingState(
  options: SettingsOptions = {}
): Promise<SendingState> {
  const env = options.env ?? process.env
  const store = options.store ?? drizzleSettingsStore

  try {
    const settings = await store.readSettings()
    return evaluateSendingState(settings, env)
  } catch (error) {
    console.error(
      "[newsletter/settings] Failed to read nl_settings; failing closed:",
      error
    )
    const reasons: SendingBlockReason[] = ["settings_read_error"]
    if (env.NEWSLETTER_SENDING_ENABLED !== "true") {
      reasons.push("env_sending_disabled")
    }
    return { enabled: false, reasons }
  }
}
