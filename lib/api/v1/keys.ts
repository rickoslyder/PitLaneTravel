import { createHmac, randomBytes, timingSafeEqual } from "node:crypto"
import { z } from "zod"

/**
 * Stateless API keys. A key is its own record: a signed claim set that the
 * server checks with a secret it reads from the environment. Nothing is stored,
 * so issuing a key needs no table and no migration.
 *
 *   pltk_<claims, base64url JSON>.<signature, base64url HMAC-SHA256>
 *
 * The claims are readable by anyone who holds the key, so they carry nothing
 * personal: a random key id, the tier, an optional short subject, the issue
 * time and an optional expiry. The signature covers the prefix and the claims.
 *
 * Revoking one key before it expires means listing its id in
 * `API_KEY_REVOKED_IDS` (comma separated). Replacing the signing secret
 * invalidates every key at once.
 */

export const API_KEY_PREFIX = "pltk_"
export const API_KEY_SECRET_ENV = "API_KEY_SIGNING_SECRET"
export const API_KEY_REVOKED_ENV = "API_KEY_REVOKED_IDS"

/** A shorter secret is treated as not configured. */
export const MIN_SECRET_LENGTH = 32

const MAX_KEY_LENGTH = 512
const KEY_VERSION = 1

/** Tiers a key can carry. Only the free tier exists. */
export const API_KEY_TIERS = ["free"] as const
export type ApiKeyTier = (typeof API_KEY_TIERS)[number]

const subjectSchema = z.string().regex(/^[a-z0-9][a-z0-9._-]{0,39}$/)

export const apiKeyClaimsSchema = z
  .object({
    /** Claim format version. */
    v: z.literal(KEY_VERSION),
    /** Key id: 16 hex characters. The rate limit is counted per id. */
    kid: z.string().regex(/^[0-9a-f]{16}$/),
    tier: z.enum(API_KEY_TIERS),
    /** Short owner reference. Never an email address or a name. */
    sub: subjectSchema.optional(),
    /** Issued at, seconds since the Unix epoch. */
    iat: z.number().int().nonnegative(),
    /** Expires at, seconds since the Unix epoch. Absent means no expiry. */
    exp: z.number().int().positive().optional()
  })
  .strict()

export type ApiKeyClaims = z.infer<typeof apiKeyClaimsSchema>

function sign(secret: string, claimsPart: string): string {
  return createHmac("sha256", secret)
    .update(`${API_KEY_PREFIX}${claimsPart}`)
    .digest("base64url")
}

export type MintOptions = {
  secret: string
  tier?: ApiKeyTier
  subject?: string
  /** Days until the key expires. Omit for a key that does not expire. */
  expiresInDays?: number
  now?: Date
  /** For tests. Defaults to 8 random bytes. */
  keyId?: string
}

/** Builds a key. Throws on a weak secret or invalid options. */
export function mintApiKey(options: MintOptions): {
  key: string
  claims: ApiKeyClaims
} {
  if (options.secret.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `The signing secret must be at least ${MIN_SECRET_LENGTH} characters.`
    )
  }
  const now = options.now ?? new Date()
  const iat = Math.floor(now.getTime() / 1000)
  const days = options.expiresInDays
  if (days !== undefined && (!Number.isFinite(days) || days <= 0)) {
    throw new Error("expiresInDays must be a positive number.")
  }
  const claims = apiKeyClaimsSchema.parse({
    v: KEY_VERSION,
    kid: options.keyId ?? randomBytes(8).toString("hex"),
    tier: options.tier ?? "free",
    ...(options.subject !== undefined ? { sub: options.subject } : {}),
    iat,
    ...(days !== undefined ? { exp: iat + Math.round(days * 86_400) } : {})
  })
  const claimsPart = Buffer.from(JSON.stringify(claims)).toString("base64url")
  return {
    key: `${API_KEY_PREFIX}${claimsPart}.${sign(options.secret, claimsPart)}`,
    claims
  }
}

export type KeyRejection = "malformed" | "bad_signature" | "expired" | "revoked"

export type KeyCheck =
  | { ok: true; claims: ApiKeyClaims }
  | { ok: false; reason: KeyRejection }

export type VerifyOptions = {
  secret: string
  now?: Date
  revokedIds?: ReadonlySet<string>
}

/** Checks a presented key. Never throws on bad input. */
export function verifyApiKey(key: string, options: VerifyOptions): KeyCheck {
  if (
    key.length > MAX_KEY_LENGTH ||
    !key.startsWith(API_KEY_PREFIX) ||
    !/^[A-Za-z0-9_.-]+$/.test(key)
  ) {
    return { ok: false, reason: "malformed" }
  }
  const body = key.slice(API_KEY_PREFIX.length)
  const parts = body.split(".")
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { ok: false, reason: "malformed" }
  }
  const [claimsPart, signaturePart] = parts

  const expected = Buffer.from(sign(options.secret, claimsPart))
  const presented = Buffer.from(signaturePart)
  if (
    expected.length !== presented.length ||
    !timingSafeEqual(expected, presented)
  ) {
    return { ok: false, reason: "bad_signature" }
  }

  let claims: ApiKeyClaims
  try {
    claims = apiKeyClaimsSchema.parse(
      JSON.parse(Buffer.from(claimsPart, "base64url").toString("utf8"))
    )
  } catch {
    // A valid signature over unreadable claims: not a key we issued.
    return { ok: false, reason: "malformed" }
  }

  const nowSeconds = Math.floor((options.now ?? new Date()).getTime() / 1000)
  if (claims.exp !== undefined && claims.exp <= nowSeconds) {
    return { ok: false, reason: "expired" }
  }
  if (options.revokedIds?.has(claims.kid)) {
    return { ok: false, reason: "revoked" }
  }
  return { ok: true, claims }
}

/** The signing secret, or `null` when it is missing or too short. */
export function readSigningSecret(
  env: Record<string, string | undefined> = process.env
): string | null {
  const secret = env[API_KEY_SECRET_ENV]
  return secret && secret.length >= MIN_SECRET_LENGTH ? secret : null
}

export function readRevokedKeyIds(
  env: Record<string, string | undefined> = process.env
): Set<string> {
  return new Set(
    (env[API_KEY_REVOKED_ENV] ?? "")
      .split(",")
      .map(id => id.trim().toLowerCase())
      .filter(Boolean)
  )
}
