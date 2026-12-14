import "server-only"

import crypto from "node:crypto"
import { and, eq, isNull, sql } from "drizzle-orm"
import { MissingServerEnvError, requiredServerEnv } from "@/config/server-env"
import { db } from "@/db/db"
import { circuitsTable } from "@/db/schema/circuits-schema"
import {
  nlConsentsTable,
  nlPreferencesTable,
  nlSubscribersTable,
  nlSuppressionsTable,
  nlTokensTable,
  type InsertNlConsent,
  type InsertNlSubscriber,
  type SelectNlConsent,
  type SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import rateLimit from "@/lib/rate-limit"
import { slugify } from "@/lib/series"
import {
  createResendConfirmationEmailSender,
  unconfiguredConfirmationEmailSender,
  type ConfirmationEmailSender
} from "./confirmation-email"
import {
  isNewsletterSignupEnabled,
  isTransactionalAllowed,
  type EnvRecord
} from "./settings"
import { hashToken, issueToken, rotateTokens, type TokenStore } from "./tokens"
import { isValidPreferenceKey, parseTopicKey } from "./topic-keys"

export const NEWSLETTER_SIGNUP_DISABLED_RESPONSE: NewsletterSignupResult = {
  success: false,
  message: "Newsletter signup is not available yet.",
  validating: false
}

export const NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE =
  "If that address can receive email, a confirmation link is on its way."

export const NEWSLETTER_CONSENT_VERSION = "2026-12-14-v1"

export const NEWSLETTER_CONSENT_TEXT =
  "Yes, email me PitLane Travel race updates. I can unsubscribe at any time."

export const NEWSLETTER_HONEYPOT_FIELD = "website"

export const MAX_EMAIL_LENGTH = 254
export const MAX_EMAIL_LOCAL_LENGTH = 64
export const MAX_EMAIL_DOMAIN_LENGTH = 253
export const MAX_USER_AGENT_LENGTH = 256
export const MAX_SOURCE_URL_LENGTH = 500
export const MAX_TOPIC_KEYS = 100

export const SIGNUP_IP_RATE_LIMIT = 5
export const SIGNUP_IP_RATE_WINDOW_MS = 60_000
export const SIGNUP_EMAIL_RATE_LIMIT = 3
export const SIGNUP_EMAIL_RATE_WINDOW_MS = 15 * 60_000

const SIGNUP_LOCK_NAMESPACE = "nl_signup"
const ROTATION_LOCK_NAMESPACE = "nl_tokens_rotate"
const EMAIL_LOCAL_RE = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/
const DOMAIN_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/
const TLD_LABEL_RE = /^[a-z]{2,63}$/
const CONTROL_CHAR_RE = /[\x00-\x1f\x7f]/
const CONTROL_CHAR_GLOBAL_RE = /[\x00-\x1f\x7f]+/g
const COUNTRY_CODE_RE = /^[A-Z]{2}$/

const TRUTHY_FORM_VALUES: ReadonlySet<string> = new Set([
  "true",
  "on",
  "1",
  "yes"
])

const BLOCKED_SUBSCRIBER_STATUSES: ReadonlySet<SelectNlSubscriber["status"]> =
  new Set(["suppressed", "bounced", "complained"])

const INVALID_EMAIL_TLDS: ReadonlySet<string> = new Set([
  "arpa",
  "home",
  "internal",
  "invalid",
  "lan",
  "local",
  "localdomain",
  "localhost"
])

const DISPOSABLE_EMAIL_DOMAINS: ReadonlySet<string> = new Set([
  "10minutemail.com",
  "10minutemail.net",
  "burnermail.io",
  "discard.email",
  "dispostable.com",
  "emailondeck.com",
  "fakeinbox.com",
  "getairmail.com",
  "getnada.com",
  "grr.la",
  "guerrillamail.biz",
  "guerrillamail.com",
  "guerrillamail.de",
  "guerrillamail.info",
  "guerrillamail.net",
  "guerrillamail.org",
  "guerrillamailblock.com",
  "inboxbear.com",
  "maildrop.cc",
  "mailinator.com",
  "mailinator.net",
  "mailnesia.com",
  "mintemail.com",
  "mohmal.com",
  "sharklasers.com",
  "spamgourmet.com",
  "temp-mail.io",
  "temp-mail.org",
  "tempail.com",
  "tempmail.com",
  "tempmail.net",
  "tempr.email",
  "throwaway.email",
  "trashmail.com",
  "trashmail.me",
  "trashmail.net",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net"
])

const INVALID_EMAIL_MESSAGE = "Please enter a valid email address."
const CONSENT_REQUIRED_MESSAGE =
  "Please confirm you want to receive PitLane Travel race updates."
const INVALID_TOPICS_MESSAGE = "One or more selected topics are not valid."
const FREQUENCY_REQUIRED_MESSAGE = "Please choose at least one email frequency."
const RATE_LIMITED_MESSAGE = "Too many signup attempts. Please try again later."
const UNAVAILABLE_MESSAGE =
  "Newsletter signup is temporarily unavailable. Please try again later."

export type NewsletterSignupField =
  | "email"
  | "consent"
  | "topicKeys"
  | "frequency"

export interface NewsletterSignupResult {
  success: boolean
  message: string
  validating: boolean
  fieldErrors?: Partial<Record<NewsletterSignupField, string>>
}

export interface NewsletterSignupInput {
  email: string
  topicKeys?: readonly string[]
  frequencyInstant?: boolean
  frequencyWeekly?: boolean
  frequencyMonthly?: boolean
  consent: boolean
  sourceUrl?: string | null
  honeypot?: string | null
}

export interface PendingSubscriberUpdate {
  userId: string | null
  frequencyInstant: boolean
  frequencyWeekly: boolean
  frequencyMonthly: false
  canaryBucket: number
  countryHint: string | null
}

export interface SignupTransactionRepo {
  isEmailSuppressed(normalizedEmail: string): Promise<boolean>
  findSubscriberByEmail(
    normalizedEmail: string
  ): Promise<SelectNlSubscriber | null>
  createPendingSubscriber(row: InsertNlSubscriber): Promise<SelectNlSubscriber>
  updateSubscriberToPending(
    subscriberId: string,
    patch: PendingSubscriberUpdate
  ): Promise<SelectNlSubscriber>
  setPreferences(
    subscriberId: string,
    topicKeys: readonly string[],
    replaceExisting: boolean
  ): Promise<void>
  insertConsent(row: InsertNlConsent): Promise<SelectNlConsent>
  tokenStore: TokenStore
}

export interface SignupStore {
  listValidCircuitSlugs(): Promise<ReadonlySet<string>>
  withEmailTransaction<T>(
    normalizedEmail: string,
    fn: (repo: SignupTransactionRepo) => Promise<T>
  ): Promise<T>
}

export interface SignupRateLimiter {
  checkIpHash(ipHash: string): Promise<boolean>
  checkEmail(emailHash: string): Promise<boolean>
}

export interface SignupRateLimiterConfig {
  ipLimit?: number
  ipWindowMs?: number
  emailLimit?: number
  emailWindowMs?: number
  uniqueTokenPerInterval?: number
}

export interface SignupExecutionOptions {
  ip?: string | null
  userAgent?: string | null
  referer?: string | null
  countryHint?: string | null
  userId?: string | null
  resolveUserId?: () => Promise<string | null>
  now?: Date
  env?: EnvRecord
  store?: SignupStore
  rateLimiter?: SignupRateLimiter
  confirmationEmailSender?: ConfirmationEmailSender
}

type SignupLogStatus =
  | "ok"
  | "already_active"
  | "suppressed"
  | "honeypot"
  | "rate_limited"
  | "validation_error"
  | "config_error"
  | "email_error"
  | "error"

function logSignupEvent(status: SignupLogStatus, requestId: string): void {
  console.log("newsletter_signup", { status, requestId })
}

function neutralConfirmationResult(): NewsletterSignupResult {
  return {
    success: true,
    message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
    validating: false
  }
}

function validationErrorResult(
  field: NewsletterSignupField,
  message: string
): NewsletterSignupResult {
  return {
    success: false,
    message,
    validating: false,
    fieldErrors: { [field]: message }
  }
}

function rateLimitedResult(): NewsletterSignupResult {
  return {
    success: false,
    message: RATE_LIMITED_MESSAGE,
    validating: false
  }
}

function unavailableResult(): NewsletterSignupResult {
  return {
    success: false,
    message: UNAVAILABLE_MESSAGE,
    validating: false
  }
}

function isDisposableDomain(labels: readonly string[]): boolean {
  for (let i = 0; i <= labels.length - 2; i += 1) {
    const candidate = labels.slice(i).join(".")
    if (DISPOSABLE_EMAIL_DOMAINS.has(candidate)) {
      return true
    }
  }
  return false
}

export function normalizeAndValidateEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null
  if (CONTROL_CHAR_RE.test(raw)) return null

  const normalized = raw.trim().toLowerCase()
  if (normalized.length < 3 || normalized.length > MAX_EMAIL_LENGTH) {
    return null
  }

  const atIndex = normalized.indexOf("@")
  if (atIndex <= 0 || atIndex !== normalized.lastIndexOf("@")) {
    return null
  }

  const local = normalized.slice(0, atIndex)
  const domain = normalized.slice(atIndex + 1)

  if (
    local.length === 0 ||
    local.length > MAX_EMAIL_LOCAL_LENGTH ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..") ||
    !EMAIL_LOCAL_RE.test(local)
  ) {
    return null
  }

  if (
    domain.length === 0 ||
    domain.length > MAX_EMAIL_DOMAIN_LENGTH ||
    !domain.includes(".") ||
    domain.startsWith(".") ||
    domain.endsWith(".") ||
    domain.includes("..")
  ) {
    return null
  }

  const labels = domain.split(".")
  if (labels.length < 2) return null

  for (const label of labels) {
    if (!DOMAIN_LABEL_RE.test(label)) {
      return null
    }
  }

  const tld = labels[labels.length - 1]
  if (!TLD_LABEL_RE.test(tld) || INVALID_EMAIL_TLDS.has(tld)) {
    return null
  }

  if (isDisposableDomain(labels)) {
    return null
  }

  return normalized
}

export function sanitizeUserAgent(
  raw: string | null | undefined
): string | null {
  if (typeof raw !== "string") return null
  const cleaned = raw.replace(CONTROL_CHAR_GLOBAL_RE, " ").trim()
  if (!cleaned) return null
  return cleaned.slice(0, MAX_USER_AGENT_LENGTH)
}

export function sanitizeSourceUrl(
  raw: string | null | undefined
): string | null {
  if (typeof raw !== "string") return null
  if (CONTROL_CHAR_RE.test(raw)) return null
  const trimmed = raw.trim()
  if (!trimmed) return null

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    try {
      const parsed = new URL(trimmed, "https://www.pitlanetravel.com")
      return parsed.pathname.slice(0, MAX_SOURCE_URL_LENGTH)
    } catch {
      return null
    }
  }

  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null
    }
    return `${parsed.origin}${parsed.pathname}`.slice(0, MAX_SOURCE_URL_LENGTH)
  } catch {
    return null
  }
}

export function sanitizeCountryHint(
  raw: string | null | undefined
): string | null {
  if (typeof raw !== "string") return null
  const normalized = raw.trim().toUpperCase()
  return COUNTRY_CODE_RE.test(normalized) ? normalized : null
}

export function hashIpAddress(
  ip: string,
  env: EnvRecord = process.env
): string {
  const salt = requiredServerEnv("NEWSLETTER_IP_HASH_SALT", env)
  const normalized = ip.trim().toLowerCase() || "unknown"
  return crypto
    .createHmac("sha256", salt)
    .update(normalized, "utf8")
    .digest("hex")
}

export function hashEmailForRateLimit(
  normalizedEmail: string,
  env: EnvRecord = process.env
): string {
  const salt = requiredServerEnv("NEWSLETTER_IP_HASH_SALT", env)
  return crypto
    .createHmac("sha256", salt)
    .update(`email:${normalizedEmail}`, "utf8")
    .digest("hex")
}

export function canaryBucketForSubscriberId(subscriberId: string): number {
  const digest = crypto
    .createHash("sha256")
    .update(subscriberId, "utf8")
    .digest()
  return digest.readUInt32BE(0) % 100
}

function readOptionalBooleanField(
  formData: FormData,
  names: readonly string[]
): boolean | undefined {
  const values: FormDataEntryValue[] = []
  for (const name of names) {
    values.push(...formData.getAll(name))
  }
  if (values.length === 0) return undefined

  for (const value of values) {
    if (
      typeof value === "string" &&
      TRUTHY_FORM_VALUES.has(value.trim().toLowerCase())
    ) {
      return true
    }
  }
  return false
}

function readFirstStringField(
  formData: FormData,
  names: readonly string[]
): string {
  for (const name of names) {
    const value = formData.get(name)
    if (typeof value === "string" && value.length > 0) {
      return value
    }
  }
  return ""
}

export function parseSignupFormData(formData: FormData): NewsletterSignupInput {
  const emailValue = formData.get("email")
  const email = typeof emailValue === "string" ? emailValue : ""

  const rawTopicEntries = [
    ...formData.getAll("topicKeys"),
    ...formData.getAll("topics")
  ]
  let topicKeys: string[] = []
  if (
    rawTopicEntries.length === 1 &&
    typeof rawTopicEntries[0] === "string" &&
    rawTopicEntries[0] === ""
  ) {
    topicKeys = []
  } else {
    topicKeys = rawTopicEntries.map(entry =>
      typeof entry === "string" ? entry : "\0invalid"
    )
  }

  const frequencyInstant = readOptionalBooleanField(formData, [
    "frequencyInstant",
    "frequency_instant"
  ])
  const frequencyWeekly = readOptionalBooleanField(formData, [
    "frequencyWeekly",
    "frequency_weekly"
  ])
  const frequencyMonthly = readOptionalBooleanField(formData, [
    "frequencyMonthly",
    "frequency_monthly"
  ])

  const consent = readOptionalBooleanField(formData, ["consent"]) === true
  const sourceUrl =
    readFirstStringField(formData, ["sourceUrl", "source_url"]) || null
  const honeypot =
    readFirstStringField(formData, [NEWSLETTER_HONEYPOT_FIELD, "honeypot"]) ||
    null

  return {
    email,
    topicKeys,
    frequencyInstant,
    frequencyWeekly,
    frequencyMonthly,
    consent,
    sourceUrl,
    honeypot
  }
}

function resolveFrequencies(input: NewsletterSignupInput):
  | {
      ok: true
      frequencyInstant: boolean
      frequencyWeekly: boolean
      frequencyMonthly: false
    }
  | { ok: false } {
  const hasExplicitFrequency =
    input.frequencyInstant !== undefined || input.frequencyWeekly !== undefined

  if (!hasExplicitFrequency) {
    return {
      ok: true,
      frequencyInstant: false,
      frequencyWeekly: true,
      frequencyMonthly: false
    }
  }

  const frequencyInstant = input.frequencyInstant === true
  const frequencyWeekly = input.frequencyWeekly === true
  if (!frequencyInstant && !frequencyWeekly) {
    return { ok: false }
  }

  return {
    ok: true,
    frequencyInstant,
    frequencyWeekly,
    frequencyMonthly: false
  }
}

function validateTopicKeysSyntax(rawKeys: readonly string[] | undefined):
  | {
      ok: true
      topicKeys: string[]
      circuitSlugs: string[]
    }
  | { ok: false } {
  if (!rawKeys || rawKeys.length === 0) {
    return { ok: true, topicKeys: [], circuitSlugs: [] }
  }
  if (rawKeys.length > MAX_TOPIC_KEYS) {
    return { ok: false }
  }

  const deduped = new Set<string>()
  const circuitSlugs = new Set<string>()

  for (const key of rawKeys) {
    if (typeof key !== "string" || !isValidPreferenceKey(key)) {
      return { ok: false }
    }
    const parsed = parseTopicKey(key)
    if (!parsed) {
      return { ok: false }
    }
    deduped.add(key)
    if (parsed.kind === "circuit") {
      circuitSlugs.add(parsed.slug)
    }
  }

  return {
    ok: true,
    topicKeys: [...deduped],
    circuitSlugs: [...circuitSlugs]
  }
}

export function createSignupRateLimiter(
  config: SignupRateLimiterConfig = {}
): SignupRateLimiter {
  const ipLimit = config.ipLimit ?? SIGNUP_IP_RATE_LIMIT
  const emailLimit = config.emailLimit ?? SIGNUP_EMAIL_RATE_LIMIT
  const uniqueTokenPerInterval = config.uniqueTokenPerInterval ?? 2000

  const ipLimiter = rateLimit({
    interval: config.ipWindowMs ?? SIGNUP_IP_RATE_WINDOW_MS,
    uniqueTokenPerInterval
  })
  const emailLimiter = rateLimit({
    interval: config.emailWindowMs ?? SIGNUP_EMAIL_RATE_WINDOW_MS,
    uniqueTokenPerInterval
  })

  return {
    async checkIpHash(ipHash: string) {
      try {
        await ipLimiter.check(ipLimit, ipHash)
        return true
      } catch {
        return false
      }
    },

    async checkEmail(emailHash: string) {
      try {
        await emailLimiter.check(emailLimit, emailHash)
        return true
      } catch {
        return false
      }
    }
  }
}

const defaultSignupRateLimiter = createSignupRateLimiter()

export const drizzleSignupStore: SignupStore = {
  async listValidCircuitSlugs() {
    const rows = await db
      .select({ name: circuitsTable.name })
      .from(circuitsTable)
    const slugs = new Set<string>()
    for (const row of rows) {
      const slug = slugify(row.name)
      if (slug) slugs.add(slug)
    }
    return slugs
  },

  async withEmailTransaction(normalizedEmail, fn) {
    return db.transaction(async tx => {
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtext(${SIGNUP_LOCK_NAMESPACE}::text), hashtext(${normalizedEmail}::text))`
      )

      const txTokenStore: TokenStore = {
        async insert(row) {
          const [inserted] = await tx
            .insert(nlTokensTable)
            .values(row)
            .returning()
          if (!inserted) {
            throw new Error("Failed to insert newsletter token")
          }
          return inserted
        },

        async findByHash(tokenHash) {
          const [row] = await tx
            .select()
            .from(nlTokensTable)
            .where(eq(nlTokensTable.tokenHash, tokenHash))
            .limit(1)
          return row ?? null
        },

        async markUsedIfUnused(id, purpose, usedAt) {
          const updated = await tx
            .update(nlTokensTable)
            .set({ usedAt })
            .where(
              and(
                eq(nlTokensTable.id, id),
                eq(nlTokensTable.purpose, purpose),
                isNull(nlTokensTable.usedAt)
              )
            )
            .returning({ id: nlTokensTable.id })
          return updated.length > 0
        },

        async replaceForPurpose(subscriberId, purpose, nextRow) {
          const lockKey = `${subscriberId}:${purpose}`
          await tx.execute(
            sql`SELECT pg_advisory_xact_lock(hashtext(${ROTATION_LOCK_NAMESPACE}::text), hashtext(${lockKey}::text))`
          )
          await tx
            .delete(nlTokensTable)
            .where(
              and(
                eq(nlTokensTable.subscriberId, subscriberId),
                eq(nlTokensTable.purpose, purpose)
              )
            )
          const [inserted] = await tx
            .insert(nlTokensTable)
            .values(nextRow)
            .returning()
          if (!inserted) {
            throw new Error("Failed to insert rotated newsletter token")
          }
          return inserted
        }
      }

      const repo: SignupTransactionRepo = {
        async isEmailSuppressed(email) {
          const [row] = await tx
            .select({ id: nlSuppressionsTable.id })
            .from(nlSuppressionsTable)
            .where(eq(sql`lower(${nlSuppressionsTable.email})`, email))
            .limit(1)
          return Boolean(row)
        },

        async findSubscriberByEmail(email) {
          const [row] = await tx
            .select()
            .from(nlSubscribersTable)
            .where(eq(sql`lower(${nlSubscribersTable.email})`, email))
            .limit(1)
          return row ?? null
        },

        async createPendingSubscriber(row) {
          const [inserted] = await tx
            .insert(nlSubscribersTable)
            .values(row)
            .returning()
          if (!inserted) {
            throw new Error("Failed to insert newsletter subscriber")
          }
          return inserted
        },

        async updateSubscriberToPending(subscriberId, patch) {
          const [updated] = await tx
            .update(nlSubscribersTable)
            .set({
              status: "pending",
              confirmedAt: null,
              unsubscribedAt: null,
              userId: patch.userId,
              frequencyInstant: patch.frequencyInstant,
              frequencyWeekly: patch.frequencyWeekly,
              frequencyMonthly: false,
              canaryBucket: patch.canaryBucket,
              countryHint: patch.countryHint
            })
            .where(eq(nlSubscribersTable.id, subscriberId))
            .returning()
          if (!updated) {
            throw new Error("Failed to update newsletter subscriber")
          }
          return updated
        },

        async setPreferences(subscriberId, topicKeys, replaceExisting) {
          if (replaceExisting) {
            await tx
              .delete(nlPreferencesTable)
              .where(eq(nlPreferencesTable.subscriberId, subscriberId))
          }
          if (topicKeys.length > 0) {
            await tx.insert(nlPreferencesTable).values(
              topicKeys.map(topicKey => ({
                subscriberId,
                topicKey
              }))
            )
          }
        },

        async insertConsent(row) {
          const [inserted] = await tx
            .insert(nlConsentsTable)
            .values(row)
            .returning()
          if (!inserted) {
            throw new Error("Failed to insert newsletter consent")
          }
          return inserted
        },

        tokenStore: txTokenStore
      }

      return fn(repo)
    })
  }
}

type SignupTransactionOutcome =
  | { kind: "suppressed" }
  | { kind: "already_active" }
  | {
      kind: "send_confirmation"
      subscriber: SelectNlSubscriber
      rawToken: string
    }

export async function executeNewsletterSignup(
  input: NewsletterSignupInput,
  options: SignupExecutionOptions = {}
): Promise<NewsletterSignupResult> {
  const env = options.env ?? process.env
  if (!isNewsletterSignupEnabled(env)) {
    return { ...NEWSLETTER_SIGNUP_DISABLED_RESPONSE }
  }

  const requestId = crypto.randomUUID()

  if (typeof input.honeypot === "string" && input.honeypot.trim().length > 0) {
    logSignupEvent("honeypot", requestId)
    return neutralConfirmationResult()
  }

  const store = options.store ?? drizzleSignupStore
  const rateLimiter = options.rateLimiter ?? defaultSignupRateLimiter
  const now = options.now ?? new Date()
  const confirmationEmailSender =
    options.confirmationEmailSender ??
    createResendConfirmationEmailSender({ env, now })

  try {
    const ipHash = hashIpAddress(options.ip ?? "unknown", env)
    hashToken("preflight", env)

    if (
      !isTransactionalAllowed(env) ||
      confirmationEmailSender === unconfiguredConfirmationEmailSender
    ) {
      logSignupEvent("config_error", requestId)
      return unavailableResult()
    }

    const ipAllowed = await rateLimiter.checkIpHash(ipHash)
    if (!ipAllowed) {
      logSignupEvent("rate_limited", requestId)
      return rateLimitedResult()
    }

    const normalizedEmail = normalizeAndValidateEmail(input.email)
    if (!normalizedEmail) {
      logSignupEvent("validation_error", requestId)
      return validationErrorResult("email", INVALID_EMAIL_MESSAGE)
    }

    if (input.consent !== true) {
      logSignupEvent("validation_error", requestId)
      return validationErrorResult("consent", CONSENT_REQUIRED_MESSAGE)
    }

    const frequencies = resolveFrequencies(input)
    if (!frequencies.ok) {
      logSignupEvent("validation_error", requestId)
      return validationErrorResult("frequency", FREQUENCY_REQUIRED_MESSAGE)
    }

    const topics = validateTopicKeysSyntax(input.topicKeys)
    if (!topics.ok) {
      logSignupEvent("validation_error", requestId)
      return validationErrorResult("topicKeys", INVALID_TOPICS_MESSAGE)
    }

    if (topics.circuitSlugs.length > 0) {
      const validCircuitSlugs = await store.listValidCircuitSlugs()
      const allExist = topics.circuitSlugs.every(slug =>
        validCircuitSlugs.has(slug)
      )
      if (!allExist) {
        logSignupEvent("validation_error", requestId)
        return validationErrorResult("topicKeys", INVALID_TOPICS_MESSAGE)
      }
    }

    const emailRateKey = hashEmailForRateLimit(normalizedEmail, env)
    const emailAllowed = await rateLimiter.checkEmail(emailRateKey)
    if (!emailAllowed) {
      logSignupEvent("rate_limited", requestId)
      return rateLimitedResult()
    }

    const userId =
      options.userId !== undefined
        ? options.userId
        : options.resolveUserId
          ? await options.resolveUserId()
          : null
    const sourceUrl =
      sanitizeSourceUrl(input.sourceUrl) ?? sanitizeSourceUrl(options.referer)
    const userAgent = sanitizeUserAgent(options.userAgent)
    const countryHint = sanitizeCountryHint(options.countryHint)

    const outcome = await store.withEmailTransaction<SignupTransactionOutcome>(
      normalizedEmail,
      async repo => {
        if (await repo.isEmailSuppressed(normalizedEmail)) {
          return { kind: "suppressed" }
        }

        const existing = await repo.findSubscriberByEmail(normalizedEmail)
        if (existing) {
          if (BLOCKED_SUBSCRIBER_STATUSES.has(existing.status)) {
            return { kind: "suppressed" }
          }
          if (existing.status === "active") {
            return { kind: "already_active" }
          }

          const consentEvent =
            existing.status === "unsubscribed" ? "resubscribe" : "signup"
          const subscriber = await repo.updateSubscriberToPending(existing.id, {
            userId: userId ?? existing.userId,
            frequencyInstant: frequencies.frequencyInstant,
            frequencyWeekly: frequencies.frequencyWeekly,
            frequencyMonthly: false,
            canaryBucket:
              existing.canaryBucket ?? canaryBucketForSubscriberId(existing.id),
            countryHint: countryHint ?? existing.countryHint
          })

          await repo.setPreferences(subscriber.id, topics.topicKeys, true)
          await repo.insertConsent({
            subscriberId: subscriber.id,
            event: consentEvent,
            consentText: NEWSLETTER_CONSENT_TEXT,
            consentVersion: NEWSLETTER_CONSENT_VERSION,
            sourceUrl,
            ipHash,
            userAgent,
            occurredAt: now
          })

          const issued = await rotateTokens(subscriber.id, "confirm", {
            now,
            env,
            store: repo.tokenStore
          })

          return {
            kind: "send_confirmation",
            subscriber,
            rawToken: issued.token
          }
        }

        const subscriberId = crypto.randomUUID()
        const subscriber = await repo.createPendingSubscriber({
          id: subscriberId,
          email: normalizedEmail,
          userId,
          status: "pending",
          confirmedAt: null,
          unsubscribedAt: null,
          frequencyInstant: frequencies.frequencyInstant,
          frequencyWeekly: frequencies.frequencyWeekly,
          frequencyMonthly: false,
          canaryBucket: canaryBucketForSubscriberId(subscriberId),
          countryHint
        })

        await repo.setPreferences(subscriber.id, topics.topicKeys, false)
        await repo.insertConsent({
          subscriberId: subscriber.id,
          event: "signup",
          consentText: NEWSLETTER_CONSENT_TEXT,
          consentVersion: NEWSLETTER_CONSENT_VERSION,
          sourceUrl,
          ipHash,
          userAgent,
          occurredAt: now
        })

        const issued = await issueToken(subscriber.id, "confirm", {
          now,
          env,
          store: repo.tokenStore
        })

        return {
          kind: "send_confirmation",
          subscriber,
          rawToken: issued.token
        }
      }
    )

    if (outcome.kind === "suppressed") {
      logSignupEvent("suppressed", requestId)
      return neutralConfirmationResult()
    }

    if (outcome.kind === "already_active") {
      logSignupEvent("already_active", requestId)
      return neutralConfirmationResult()
    }

    try {
      await confirmationEmailSender.sendConfirmationEmail(
        outcome.subscriber,
        outcome.rawToken
      )
    } catch {
      logSignupEvent("email_error", requestId)
      return neutralConfirmationResult()
    }

    logSignupEvent("ok", requestId)
    return neutralConfirmationResult()
  } catch (error) {
    if (error instanceof MissingServerEnvError) {
      logSignupEvent("config_error", requestId)
      return unavailableResult()
    }
    logSignupEvent("error", requestId)
    return unavailableResult()
  }
}
