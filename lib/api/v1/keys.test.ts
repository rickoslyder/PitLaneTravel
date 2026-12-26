import { describe, expect, it } from "vitest"
import {
  API_KEY_PREFIX,
  mintApiKey,
  readRevokedKeyIds,
  readSigningSecret,
  verifyApiKey
} from "@/lib/api/v1/keys"
import { NOW, TEST_SECRET } from "@/lib/api/v1/test-support/fixtures"

const options = { secret: TEST_SECRET, now: NOW }

describe("API keys", () => {
  it("accepts a key it signed", () => {
    const { key, claims } = mintApiKey({ ...options, subject: "local-dev" })
    expect(key.startsWith(API_KEY_PREFIX)).toBe(true)
    expect(verifyApiKey(key, options)).toEqual({ ok: true, claims })
  })

  it("rejects malformed keys without throwing", () => {
    for (const key of [
      "",
      "abc",
      API_KEY_PREFIX,
      `${API_KEY_PREFIX}a`,
      `${API_KEY_PREFIX}a.b.c`,
      `${API_KEY_PREFIX}a b.c`,
      `${API_KEY_PREFIX}${"a".repeat(600)}.b`
    ]) {
      expect(verifyApiKey(key, options)).toEqual({
        ok: false,
        reason: "malformed"
      })
    }
  })

  it("rejects a tampered claim set and another secret's key", () => {
    const { key } = mintApiKey(options)
    const [claims, signature] = key.slice(API_KEY_PREFIX.length).split(".")
    const forged = Buffer.from(
      Buffer.from(claims, "base64url").toString().replace('"free"', '"gold"')
    ).toString("base64url")
    expect(
      verifyApiKey(`${API_KEY_PREFIX}${forged}.${signature}`, options)
    ).toEqual({ ok: false, reason: "bad_signature" })
    expect(
      verifyApiKey(key, { ...options, secret: `${TEST_SECRET}x` })
    ).toEqual({ ok: false, reason: "bad_signature" })
  })

  it("rejects expired and revoked keys", () => {
    const { key, claims } = mintApiKey({ ...options, expiresInDays: 1 })
    const later = new Date(NOW.getTime() + 2 * 86_400_000)
    expect(verifyApiKey(key, { ...options, now: later })).toEqual({
      ok: false,
      reason: "expired"
    })
    expect(
      verifyApiKey(key, {
        ...options,
        revokedIds: readRevokedKeyIds({
          API_KEY_REVOKED_IDS: ` ${claims.kid} ,other`
        })
      })
    ).toEqual({ ok: false, reason: "revoked" })
  })

  it("treats a missing or short secret as not configured", () => {
    expect(readSigningSecret({})).toBeNull()
    expect(readSigningSecret({ API_KEY_SIGNING_SECRET: "short" })).toBeNull()
    expect(() => mintApiKey({ secret: "short" })).toThrow()
  })

  it("refuses personal data as a subject", () => {
    expect(() =>
      mintApiKey({ ...options, subject: "someone@example.com" })
    ).toThrow()
  })
})
