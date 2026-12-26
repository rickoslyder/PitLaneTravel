/**
 * Mints one API key and prints it to stdout. Stores nothing.
 *
 *   API_KEY_SIGNING_SECRET=... npm run --silent api:mint-key -- \
 *     --subject local-dev --days 30
 *
 * The secret is read from the environment, or from `.env.local` when that file
 * exists. It must be the same secret the server checks keys with.
 */
import { existsSync } from "node:fs"
import { parseArgs } from "node:util"
import {
  mintApiKey,
  readSigningSecret,
  API_KEY_SECRET_ENV,
  MIN_SECRET_LENGTH
} from "@/lib/api/v1/keys"

if (existsSync(".env.local")) process.loadEnvFile(".env.local")

try {
  const { values } = parseArgs({
    options: { subject: { type: "string" }, days: { type: "string" } }
  })
  const secret = readSigningSecret()
  if (!secret) {
    throw new Error(
      `Set ${API_KEY_SECRET_ENV} to at least ${MIN_SECRET_LENGTH} random characters.`
    )
  }
  const { key, claims } = mintApiKey({
    secret,
    subject: values.subject,
    expiresInDays: values.days === undefined ? undefined : Number(values.days)
  })
  // The key alone goes to stdout; the note goes to stderr.
  process.stderr.write(
    `key id ${claims.kid}, tier ${claims.tier}, ${claims.exp ? `expires ${new Date(claims.exp * 1000).toISOString()}` : "no expiry"}\n`
  )
  process.stdout.write(`${key}\n`)
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : error}\n`)
  process.exitCode = 1
}
