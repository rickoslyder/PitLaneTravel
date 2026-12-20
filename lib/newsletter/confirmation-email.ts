import "server-only"

import { eq } from "drizzle-orm"
import { renderNewsletterConfirmEmail } from "@/components/emails/newsletter-confirm"
import { brand } from "@/config/brand"
import { NEWSLETTER_POSTAL_ADDRESS } from "@/config/newsletter"
import { db } from "@/db/db"
import { circuitsTable } from "@/db/schema/circuits-schema"
import {
  nlPreferencesTable,
  type SelectNlSetting,
  type SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import { resend } from "@/lib/resend"
import { slugify } from "@/lib/series"
import { SITE_ORIGIN } from "@/lib/site-metadata"
import { buildListUnsubscribeHeaders } from "./list-unsubscribe"
import {
  isTransactionalAllowed,
  isValidSenderAddress,
  readNewsletterSettings,
  type EnvRecord
} from "./settings"
import { drizzleTokenStore, rotateTokens, type TokenStore } from "./tokens"
import { resolveTopicLabels } from "./topic-keys"
import { buildConfirmUrl, buildUnsubscribeUrl } from "./urls"

export const DEFAULT_NEWSLETTER_SENDER_NAME = brand.name
export const DEFAULT_NEWSLETTER_SENDER_ADDRESS =
  "updates@notifications.pitlanetravel.com"

const HEADER_CONTROL_CHAR_RE = /[\r\n\x00-\x1f\x7f]/

let hasWarnedMissingReplyTo = false
let hasWarnedInvalidReplyTo = false

export function resetReplyToWarningStateForTests(): void {
  hasWarnedMissingReplyTo = false
  hasWarnedInvalidReplyTo = false
}

export interface ConfirmationEmailSender {
  sendConfirmationEmail(
    subscriber: SelectNlSubscriber,
    rawToken: string
  ): Promise<void>
}

export class ConfirmationEmailNotWiredError extends Error {
  constructor() {
    super("Newsletter confirmation email sender is not wired")
    this.name = "ConfirmationEmailNotWiredError"
  }
}

export class NewsletterSignupDisabledError extends Error {
  constructor() {
    super("Newsletter signup is disabled")
    this.name = "NewsletterSignupDisabledError"
  }
}

export const unconfiguredConfirmationEmailSender: ConfirmationEmailSender = {
  async sendConfirmationEmail() {
    throw new ConfirmationEmailNotWiredError()
  }
}

export type NoopConfirmationEmailLogger = (
  event: "newsletter_confirmation_email_noop",
  metadata: {
    subscriberId: string
    status: SelectNlSubscriber["status"]
  }
) => void

export function createNoopConfirmationEmailSender(
  logger: NoopConfirmationEmailLogger = (event, metadata) => {
    console.info(event, metadata)
  }
): ConfirmationEmailSender {
  return {
    async sendConfirmationEmail(subscriber) {
      logger("newsletter_confirmation_email_noop", {
        subscriberId: subscriber.id,
        status: subscriber.status
      })
    }
  }
}

export interface ConfirmationEmailSendPayload {
  from: string
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string
  headers: Record<string, string>
}

export interface ConfirmationEmailClient {
  send(payload: ConfirmationEmailSendPayload): Promise<{
    data: { id: string } | null
    error: { name?: string; message?: string } | null
  }>
}

export interface ConfirmationEmailDataStore {
  readSettings(): Promise<SelectNlSetting | null>
  listPreferenceTopicKeys(subscriberId: string): Promise<string[]>
  listCircuitNamesBySlug(): Promise<ReadonlyMap<string, string>>
  tokenStore: TokenStore
}

export interface ResendConfirmationEmailSenderOptions {
  env?: EnvRecord
  now?: Date
  origin?: string
  client?: ConfirmationEmailClient
  dataStore?: ConfirmationEmailDataStore
  warn?: (event: string, metadata: Record<string, string>) => void
}

const defaultConfirmationEmailClient: ConfirmationEmailClient = {
  async send(payload) {
    return resend.emails.send(payload)
  }
}

export const drizzleConfirmationEmailDataStore: ConfirmationEmailDataStore = {
  async readSettings() {
    return readNewsletterSettings()
  },

  async listPreferenceTopicKeys(subscriberId) {
    const rows = await db
      .select({ topicKey: nlPreferencesTable.topicKey })
      .from(nlPreferencesTable)
      .where(eq(nlPreferencesTable.subscriberId, subscriberId))
    return rows.map(row => row.topicKey)
  },

  async listCircuitNamesBySlug() {
    const rows = await db
      .select({ name: circuitsTable.name })
      .from(circuitsTable)
    const map = new Map<string, string>()
    for (const row of rows) {
      const slug = slugify(row.name)
      if (slug && !map.has(slug)) {
        map.set(slug, row.name)
      }
    }
    return map
  },

  tokenStore: drizzleTokenStore
}

function sanitizeHeaderName(
  value: string | null | undefined,
  fallback: string
): string {
  if (!value) return fallback
  const cleaned = value.replace(HEADER_CONTROL_CHAR_RE, " ").trim()
  return cleaned || fallback
}

function resolveReplyTo(
  env: EnvRecord,
  warn: (event: string, metadata: Record<string, string>) => void
): string | undefined {
  const raw = env.NEWSLETTER_REPLY_TO
  if (!raw || !raw.trim()) {
    if (!hasWarnedMissingReplyTo) {
      hasWarnedMissingReplyTo = true
      warn("newsletter_reply_to_unset", {
        reason: "NEWSLETTER_REPLY_TO is not set; omitting Reply-To header"
      })
    }
    return undefined
  }

  const trimmed = raw.trim()
  if (HEADER_CONTROL_CHAR_RE.test(trimmed) || !isValidSenderAddress(trimmed)) {
    if (!hasWarnedInvalidReplyTo) {
      hasWarnedInvalidReplyTo = true
      warn("newsletter_reply_to_invalid", {
        reason: "NEWSLETTER_REPLY_TO is invalid; omitting Reply-To header"
      })
    }
    return undefined
  }

  return trimmed
}

export function createResendConfirmationEmailSender(
  options: ResendConfirmationEmailSenderOptions = {}
): ConfirmationEmailSender {
  const client = options.client ?? defaultConfirmationEmailClient
  const dataStore = options.dataStore ?? drizzleConfirmationEmailDataStore
  const origin = options.origin ?? SITE_ORIGIN
  const warn =
    options.warn ??
    ((event, metadata) => {
      console.warn(event, metadata)
    })

  return {
    async sendConfirmationEmail(subscriber, rawToken) {
      const env = options.env ?? process.env
      if (!isTransactionalAllowed(env)) {
        throw new NewsletterSignupDisabledError()
      }
      if (typeof rawToken !== "string" || !rawToken.trim()) {
        throw new Error("Confirmation token is required")
      }

      const now = options.now ?? new Date()
      const [settings, topicKeys, unsubscribeToken] = await Promise.all([
        dataStore.readSettings(),
        dataStore.listPreferenceTopicKeys(subscriber.id),
        rotateTokens(subscriber.id, "unsubscribe", {
          now,
          env,
          store: dataStore.tokenStore
        })
      ])

      const hasCircuitTopic = topicKeys.some(key => key.startsWith("circuit:"))
      const circuitNamesBySlug = hasCircuitTopic
        ? await dataStore.listCircuitNamesBySlug()
        : undefined
      const topicLabels = resolveTopicLabels(topicKeys, circuitNamesBySlug)

      const senderName = sanitizeHeaderName(
        settings?.senderName,
        DEFAULT_NEWSLETTER_SENDER_NAME
      )
      const senderAddress =
        settings?.senderAddress &&
        !HEADER_CONTROL_CHAR_RE.test(settings.senderAddress) &&
        isValidSenderAddress(settings.senderAddress)
          ? settings.senderAddress.trim()
          : DEFAULT_NEWSLETTER_SENDER_ADDRESS
      const postalAddress =
        settings?.postalAddress?.trim() || NEWSLETTER_POSTAL_ADDRESS

      const confirmUrl = buildConfirmUrl(rawToken, origin)
      const unsubscribeUrl = buildUnsubscribeUrl(unsubscribeToken.token, origin)
      const listUnsubscribeHeaders = buildListUnsubscribeHeaders(
        unsubscribeToken.token,
        { siteOrigin: origin }
      )

      const { subject, html, text } = await renderNewsletterConfirmEmail({
        confirmUrl,
        unsubscribeUrl,
        topicLabels,
        postalAddress,
        senderName,
        senderAddress,
        frequencyInstant: subscriber.frequencyInstant,
        frequencyWeekly: subscriber.frequencyWeekly
      })

      const replyTo = resolveReplyTo(env, warn)
      const payload: ConfirmationEmailSendPayload = {
        from: `${senderName} <${senderAddress}>`,
        to: subscriber.email,
        subject,
        html,
        text,
        ...(replyTo ? { replyTo } : {}),
        headers: {
          "List-Unsubscribe": listUnsubscribeHeaders["List-Unsubscribe"],
          "List-Unsubscribe-Post":
            listUnsubscribeHeaders["List-Unsubscribe-Post"]
        }
      }

      const result = await client.send(payload)
      if (result.error) {
        const code = result.error.name || "provider_error"
        throw new Error(`Failed to send confirmation email: ${code}`)
      }
    }
  }
}

export const resendConfirmationEmailSender: ConfirmationEmailSender =
  createResendConfirmationEmailSender()

export async function sendConfirmationEmail(
  subscriber: SelectNlSubscriber,
  rawToken: string,
  sender: ConfirmationEmailSender = resendConfirmationEmailSender
): Promise<void> {
  await sender.sendConfirmationEmail(subscriber, rawToken)
}
