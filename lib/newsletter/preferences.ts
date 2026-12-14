import "server-only"

import crypto from "node:crypto"
import { and, eq, gte, ne, sql } from "drizzle-orm"
import { db } from "@/db/db"
import { circuitsTable, type SelectCircuit } from "@/db/schema/circuits-schema"
import {
  nlConsentsTable,
  nlPreferencesTable,
  nlSubscribersTable,
  type SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import { racesTable } from "@/db/schema/races-schema"
import { seriesTable } from "@/db/schema/series-schema"
import {
  FIRST_HUB_SEASON,
  hubCircuitsFromRows,
  type HubCircuit
} from "@/lib/circuit-hubs"
import {
  NEUTRAL_INVALID_TOKEN_MESSAGE,
  PREFERENCES_CONSENT_STATEMENT,
  PREFERENCES_CONSENT_VERSION,
  SERIES_OPTIONS,
  SIGNUP_DISABLED_MESSAGE,
  UNSUBSCRIBE_CONSENT_STATEMENT,
  maskEmailAddress,
  type CircuitOption
} from "./preferences-summary"
import { isNewsletterSignupEnabled } from "./settings"
import { consumeToken, type EnvRecord, type TokenStore } from "./tokens"
import {
  CHANGE_TYPE_SLUGS,
  SERIES_SLUGS,
  circuitKeyFromName,
  isValidPreferenceKey,
  parseTopicKey,
  type ChangeTypeSlug,
  type SeriesSlug
} from "./topic-keys"

export const PREFERENCES_SOURCE_PATH = "/n/preferences"
export const MAX_PREFERENCE_TOPIC_KEYS = 100

const PREFERENCES_LOCK_NAMESPACE = "nl_preferences_write"
const MAX_USER_AGENT_LENGTH = 512
const TEST_IP_SALT = "test-newsletter-ip-salt"

const SERIES_CHIP_BY_SLUG: ReadonlyMap<string, string> = new Map(
  SERIES_OPTIONS.map(option => [option.slug, option.chipLabel])
)
const SERIES_SLUG_SET: ReadonlySet<string> = new Set(SERIES_SLUGS)

export interface RequestConsentMeta {
  ip?: string | null
  userAgent?: string | null
}

export interface SavePreferencesInput {
  frequencyInstant: boolean
  frequencyWeekly: boolean
  topicKeys: readonly string[]
  allChangeTypes?: boolean
}

export interface ValidatedSaveInput {
  frequencyInstant: boolean
  frequencyWeekly: boolean
  topicKeys: string[]
}

export interface ReplacePreferencesParams {
  subscriberId: string
  frequencyInstant: boolean
  frequencyWeekly: boolean
  topicKeys: string[]
  consentText: string
  consentVersion: string
  sourceUrl: string
  ipHash: string | null
  userAgent: string | null
  now: Date
}

export interface UnsubscribeSubscriberParams {
  subscriberId: string
  consentText: string
  consentVersion: string
  sourceUrl: string
  ipHash: string | null
  userAgent: string | null
  now: Date
}

export interface PreferencesStore {
  findSubscriberById(subscriberId: string): Promise<SelectNlSubscriber | null>
  listPreferenceKeys(subscriberId: string): Promise<string[]>
  listCircuits(): Promise<CircuitOption[]>
  replacePreferencesAndRecordConsent(
    params: ReplacePreferencesParams
  ): Promise<SelectNlSubscriber | null>
  unsubscribeActiveSubscriber(
    params: UnsubscribeSubscriberParams
  ): Promise<SelectNlSubscriber | null>
}

export interface PreferencesOptions {
  now?: Date
  env?: EnvRecord
  store?: PreferencesStore
  tokenStore?: TokenStore
}

export type LoadPreferencesResult =
  | { status: "disabled" }
  | { status: "invalid" }
  | {
      status: "ready"
      maskedEmail: string
      frequencyInstant: boolean
      frequencyWeekly: boolean
      topicKeys: string[]
      circuits: CircuitOption[]
    }

export type SavePreferencesResult =
  | {
      ok: true
      frequencyInstant: boolean
      frequencyWeekly: boolean
      topicKeys: string[]
      savedAt: string
    }
  | {
      ok: false
      code: "disabled" | "invalid_token" | "validation_error"
      error: string
      invalidKeys?: string[]
    }

export type UnsubscribePreferencesResult =
  | { ok: true }
  | {
      ok: false
      code: "disabled" | "invalid_token"
      error: string
    }

type CircuitLike = Pick<SelectCircuit, "name" | "location" | "country">
type HubCircuitLike = CircuitLike & {
  series: ReadonlyArray<Pick<HubCircuit["series"][number], "slug" | "name">>
}

function formatCircuitPlace(circuit: CircuitLike): string {
  const location = circuit.location?.trim()
  const country = circuit.country?.trim()
  const parts: string[] = []
  if (
    location &&
    location.toLowerCase() !== circuit.name.trim().toLowerCase()
  ) {
    parts.push(location)
  }
  if (
    country &&
    (!location || country.toLowerCase() !== location.toLowerCase())
  ) {
    parts.push(country)
  }
  return parts.join(", ")
}

export function buildCircuitOptions(
  hubCircuits: readonly HubCircuitLike[],
  allCircuits: readonly CircuitLike[] = []
): CircuitOption[] {
  const byKey = new Map<string, CircuitOption>()

  const upsert = (circuit: CircuitLike, seriesSlugs: SeriesSlug[]) => {
    const label = circuit.name.trim()
    if (!label) return
    const key = circuitKeyFromName(label)
    const parsed = parseTopicKey(key)
    if (!parsed || parsed.kind !== "circuit") return
    if (byKey.has(key)) return

    const orderedSeries = SERIES_SLUGS.filter(slug =>
      seriesSlugs.includes(slug)
    )
    byKey.set(key, {
      key,
      slug: parsed.slug,
      label,
      place: formatCircuitPlace(circuit),
      seriesSlugs: orderedSeries,
      seriesLabels: orderedSeries.map(
        slug => SERIES_CHIP_BY_SLUG.get(slug) ?? slug
      )
    })
  }

  for (const circuit of hubCircuits) {
    const seriesSlugs = circuit.series
      .map(entry => entry.slug)
      .filter((slug): slug is SeriesSlug => SERIES_SLUG_SET.has(slug))
    upsert(circuit, seriesSlugs)
  }

  for (const circuit of allCircuits) {
    upsert(circuit, [])
  }

  return [...byKey.values()].sort((a, b) =>
    a.label.localeCompare(b.label, "en-GB")
  )
}

export function hashRequestIp(
  ip: string | null | undefined,
  env: EnvRecord = process.env
): string | null {
  const trimmed = ip?.trim()
  if (!trimmed) return null

  const salt = env.NEWSLETTER_IP_HASH_SALT?.trim()
  if (salt) {
    return crypto
      .createHmac("sha256", salt)
      .update(trimmed, "utf8")
      .digest("hex")
  }
  if (env.NODE_ENV === "test") {
    return crypto
      .createHmac("sha256", TEST_IP_SALT)
      .update(trimmed, "utf8")
      .digest("hex")
  }
  return null
}

export function sanitizeUserAgent(
  userAgent: string | null | undefined
): string | null {
  const trimmed = userAgent?.trim()
  if (!trimmed) return null
  return trimmed.slice(0, MAX_USER_AGENT_LENGTH)
}

export function buildPreferencesConsentText(input: ValidatedSaveInput): string {
  const frequencies: string[] = []
  if (input.frequencyWeekly) frequencies.push("weekly")
  if (input.frequencyInstant) frequencies.push("instant")
  const topics =
    input.topicKeys.length > 0 ? input.topicKeys.join(", ") : "all-topics"
  return `${PREFERENCES_CONSENT_STATEMENT} [frequencies: ${frequencies.join(", ")}; topics: ${topics}]`
}

export function validatePreferenceSaveInput(
  input: SavePreferencesInput,
  knownCircuitKeys: ReadonlySet<string>
):
  | { ok: true; data: ValidatedSaveInput }
  | { ok: false; error: string; invalidKeys?: string[] } {
  if (
    typeof input.frequencyInstant !== "boolean" ||
    typeof input.frequencyWeekly !== "boolean"
  ) {
    return {
      ok: false,
      error:
        "Choose at least one email frequency, or use the unsubscribe link below."
    }
  }

  if (!input.frequencyInstant && !input.frequencyWeekly) {
    return {
      ok: false,
      error:
        "Choose at least one email frequency, or use the unsubscribe link below."
    }
  }

  if (!Array.isArray(input.topicKeys)) {
    return {
      ok: false,
      error: "One or more selected topics are not valid."
    }
  }

  if (input.topicKeys.length > MAX_PREFERENCE_TOPIC_KEYS) {
    return {
      ok: false,
      error: `Select at most ${MAX_PREFERENCE_TOPIC_KEYS} topics.`
    }
  }

  const invalidKeys: string[] = []
  const seriesSet = new Set<SeriesSlug>()
  const circuitSet = new Set<string>()
  const typeSet = new Set<ChangeTypeSlug>()

  for (const rawKey of input.topicKeys) {
    if (typeof rawKey !== "string" || !isValidPreferenceKey(rawKey)) {
      invalidKeys.push(String(rawKey))
      continue
    }
    const parsed = parseTopicKey(rawKey)
    if (!parsed) {
      invalidKeys.push(rawKey)
      continue
    }
    if (parsed.kind === "circuit") {
      if (!knownCircuitKeys.has(rawKey)) {
        invalidKeys.push(rawKey)
        continue
      }
      circuitSet.add(rawKey)
    } else if (parsed.kind === "series") {
      seriesSet.add(parsed.slug as SeriesSlug)
    } else if (parsed.kind === "type") {
      typeSet.add(parsed.slug as ChangeTypeSlug)
    }
  }

  if (invalidKeys.length > 0) {
    return {
      ok: false,
      error: "One or more selected topics are not valid.",
      invalidKeys
    }
  }

  if (input.allChangeTypes === false && typeSet.size === 0) {
    return {
      ok: false,
      error:
        "Select at least one update type, or use the unsubscribe link below."
    }
  }

  const orderedKeys: string[] = [
    ...SERIES_SLUGS.filter(slug => seriesSet.has(slug)).map(
      slug => `series:${slug}`
    ),
    ...[...circuitSet].sort(),
    ...CHANGE_TYPE_SLUGS.filter(slug => typeSet.has(slug)).map(
      slug => `type:${slug}`
    )
  ]

  return {
    ok: true,
    data: {
      frequencyInstant: input.frequencyInstant,
      frequencyWeekly: input.frequencyWeekly,
      topicKeys: orderedKeys
    }
  }
}

export const drizzlePreferencesStore: PreferencesStore = {
  async findSubscriberById(subscriberId) {
    const [row] = await db
      .select()
      .from(nlSubscribersTable)
      .where(eq(nlSubscribersTable.id, subscriberId))
      .limit(1)
    return row ?? null
  },

  async listPreferenceKeys(subscriberId) {
    const rows = await db
      .select({ topicKey: nlPreferencesTable.topicKey })
      .from(nlPreferencesTable)
      .where(eq(nlPreferencesTable.subscriberId, subscriberId))
    return rows.map(row => row.topicKey).sort()
  },

  async listCircuits() {
    const [hubRows, allCircuits] = await Promise.all([
      db
        .selectDistinct({
          circuit: circuitsTable,
          season: racesTable.season,
          status: racesTable.status,
          series: {
            slug: seriesTable.slug,
            name: seriesTable.name,
            sortOrder: seriesTable.sortOrder
          }
        })
        .from(racesTable)
        .innerJoin(circuitsTable, eq(racesTable.circuitId, circuitsTable.id))
        .innerJoin(seriesTable, eq(racesTable.seriesId, seriesTable.id))
        .where(
          and(
            ne(racesTable.status, "cancelled"),
            gte(racesTable.season, FIRST_HUB_SEASON)
          )
        ),
      db
        .select({
          name: circuitsTable.name,
          location: circuitsTable.location,
          country: circuitsTable.country
        })
        .from(circuitsTable)
    ])

    return buildCircuitOptions(hubCircuitsFromRows(hubRows), allCircuits)
  },

  async replacePreferencesAndRecordConsent(params) {
    return db.transaction(async tx => {
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtext(${PREFERENCES_LOCK_NAMESPACE}::text), hashtext(${params.subscriberId}::text))`
      )

      const [updatedSubscriber] = await tx
        .update(nlSubscribersTable)
        .set({
          frequencyInstant: params.frequencyInstant,
          frequencyWeekly: params.frequencyWeekly,
          frequencyMonthly: false,
          updatedAt: params.now
        })
        .where(
          and(
            eq(nlSubscribersTable.id, params.subscriberId),
            eq(nlSubscribersTable.status, "active")
          )
        )
        .returning()

      if (!updatedSubscriber) {
        return null
      }

      await tx
        .delete(nlPreferencesTable)
        .where(eq(nlPreferencesTable.subscriberId, params.subscriberId))

      if (params.topicKeys.length > 0) {
        await tx.insert(nlPreferencesTable).values(
          params.topicKeys.map(topicKey => ({
            subscriberId: params.subscriberId,
            topicKey
          }))
        )
      }

      await tx.insert(nlConsentsTable).values({
        subscriberId: params.subscriberId,
        event: "preferences_change",
        consentText: params.consentText,
        consentVersion: params.consentVersion,
        sourceUrl: params.sourceUrl,
        ipHash: params.ipHash,
        userAgent: params.userAgent,
        occurredAt: params.now
      })

      return updatedSubscriber
    })
  },

  async unsubscribeActiveSubscriber(params) {
    return db.transaction(async tx => {
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtext(${PREFERENCES_LOCK_NAMESPACE}::text), hashtext(${params.subscriberId}::text))`
      )

      const [updatedSubscriber] = await tx
        .update(nlSubscribersTable)
        .set({
          status: "unsubscribed",
          unsubscribedAt: params.now,
          frequencyInstant: false,
          frequencyWeekly: false,
          frequencyMonthly: false,
          updatedAt: params.now
        })
        .where(
          and(
            eq(nlSubscribersTable.id, params.subscriberId),
            eq(nlSubscribersTable.status, "active")
          )
        )
        .returning()

      if (!updatedSubscriber) {
        return null
      }

      await tx.insert(nlConsentsTable).values({
        subscriberId: params.subscriberId,
        event: "unsubscribe",
        consentText: params.consentText,
        consentVersion: params.consentVersion,
        sourceUrl: params.sourceUrl,
        ipHash: params.ipHash,
        userAgent: params.userAgent,
        occurredAt: params.now
      })

      return updatedSubscriber
    })
  }
}

export async function loadPreferencesForToken(
  rawToken: string,
  options: PreferencesOptions = {}
): Promise<LoadPreferencesResult> {
  const env = options.env ?? process.env
  if (!isNewsletterSignupEnabled(env)) {
    return { status: "disabled" }
  }

  const now = options.now ?? new Date()
  const store = options.store ?? drizzlePreferencesStore

  const tokenResult = await consumeToken(rawToken, "preferences", {
    now,
    env,
    store: options.tokenStore
  })
  if (tokenResult.status !== "valid") {
    return { status: "invalid" }
  }

  const subscriber = await store.findSubscriberById(tokenResult.subscriberId)
  if (!subscriber || subscriber.status !== "active") {
    return { status: "invalid" }
  }

  const [topicKeys, circuits] = await Promise.all([
    store.listPreferenceKeys(subscriber.id),
    store.listCircuits()
  ])

  return {
    status: "ready",
    maskedEmail: maskEmailAddress(subscriber.email),
    frequencyInstant: subscriber.frequencyInstant,
    frequencyWeekly: subscriber.frequencyWeekly,
    topicKeys,
    circuits
  }
}

export async function savePreferencesForToken(
  rawToken: string,
  input: SavePreferencesInput,
  requestMeta: RequestConsentMeta = {},
  options: PreferencesOptions = {}
): Promise<SavePreferencesResult> {
  const env = options.env ?? process.env
  if (!isNewsletterSignupEnabled(env)) {
    return {
      ok: false,
      code: "disabled",
      error: SIGNUP_DISABLED_MESSAGE
    }
  }

  const now = options.now ?? new Date()
  const store = options.store ?? drizzlePreferencesStore

  const tokenResult = await consumeToken(rawToken, "preferences", {
    now,
    env,
    store: options.tokenStore
  })
  if (tokenResult.status !== "valid") {
    return {
      ok: false,
      code: "invalid_token",
      error: NEUTRAL_INVALID_TOKEN_MESSAGE
    }
  }

  const subscriber = await store.findSubscriberById(tokenResult.subscriberId)
  if (!subscriber || subscriber.status !== "active") {
    return {
      ok: false,
      code: "invalid_token",
      error: NEUTRAL_INVALID_TOKEN_MESSAGE
    }
  }

  const circuits = await store.listCircuits()
  const knownCircuitKeys = new Set(circuits.map(circuit => circuit.key))

  const validated = validatePreferenceSaveInput(input, knownCircuitKeys)
  if (!validated.ok) {
    return {
      ok: false,
      code: "validation_error",
      error: validated.error,
      ...(validated.invalidKeys ? { invalidKeys: validated.invalidKeys } : {})
    }
  }

  const updated = await store.replacePreferencesAndRecordConsent({
    subscriberId: tokenResult.subscriberId,
    frequencyInstant: validated.data.frequencyInstant,
    frequencyWeekly: validated.data.frequencyWeekly,
    topicKeys: validated.data.topicKeys,
    consentText: buildPreferencesConsentText(validated.data),
    consentVersion: PREFERENCES_CONSENT_VERSION,
    sourceUrl: PREFERENCES_SOURCE_PATH,
    ipHash: hashRequestIp(requestMeta.ip, env),
    userAgent: sanitizeUserAgent(requestMeta.userAgent),
    now
  })

  if (!updated) {
    return {
      ok: false,
      code: "invalid_token",
      error: NEUTRAL_INVALID_TOKEN_MESSAGE
    }
  }

  return {
    ok: true,
    frequencyInstant: updated.frequencyInstant,
    frequencyWeekly: updated.frequencyWeekly,
    topicKeys: validated.data.topicKeys,
    savedAt: now.toISOString()
  }
}

export async function unsubscribeForPreferencesToken(
  rawToken: string,
  requestMeta: RequestConsentMeta = {},
  options: PreferencesOptions = {}
): Promise<UnsubscribePreferencesResult> {
  const env = options.env ?? process.env
  if (!isNewsletterSignupEnabled(env)) {
    return {
      ok: false,
      code: "disabled",
      error: SIGNUP_DISABLED_MESSAGE
    }
  }

  const now = options.now ?? new Date()
  const store = options.store ?? drizzlePreferencesStore

  const tokenResult = await consumeToken(rawToken, "preferences", {
    now,
    env,
    store: options.tokenStore
  })
  if (tokenResult.status !== "valid") {
    return {
      ok: false,
      code: "invalid_token",
      error: NEUTRAL_INVALID_TOKEN_MESSAGE
    }
  }

  const updated = await store.unsubscribeActiveSubscriber({
    subscriberId: tokenResult.subscriberId,
    consentText: UNSUBSCRIBE_CONSENT_STATEMENT,
    consentVersion: PREFERENCES_CONSENT_VERSION,
    sourceUrl: PREFERENCES_SOURCE_PATH,
    ipHash: hashRequestIp(requestMeta.ip, env),
    userAgent: sanitizeUserAgent(requestMeta.userAgent),
    now
  })

  if (!updated) {
    return {
      ok: false,
      code: "invalid_token",
      error: NEUTRAL_INVALID_TOKEN_MESSAGE
    }
  }

  return { ok: true }
}
