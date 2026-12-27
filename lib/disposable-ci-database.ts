/**
 * The CI workflow builds and runs the app against a disposable Postgres that
 * is migrated but deliberately never seeded, so reads that production treats
 * as "must have rows" legitimately come back empty there.
 *
 * Relaxing that is narrow. All of these must hold:
 * - CI is exactly "true" (GitHub Actions sets this in every job, including the
 *   build and e2e jobs);
 * - the build is not running on Vercel (Vercel also sets CI, so this matters);
 * - DATABASE_URL points at a loopback host and the database named pitlane_ci
 *   (the DATABASE_URL of the build and e2e jobs in .github/workflows/ci.yml).
 *
 * A Vercel preview or production build, or any other database, fails these, so
 * an empty or failed production read still stops the build. Even when this
 * holds, a read that throws is still an error: only a successful read that
 * returned zero rows is allowed.
 */
export const DISPOSABLE_CI_DATABASE = "pitlane_ci"

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]", "::1"])

export function allowsEmptyCircuitStore(
  env: Record<string, string | undefined> = process.env
): boolean {
  if (env.CI !== "true") return false
  if (env.VERCEL) return false
  const url = env.DATABASE_URL
  if (!url) return false
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== "postgresql:" && parsed.protocol !== "postgres:") {
      return false
    }
    return (
      LOOPBACK_HOSTS.has(parsed.hostname) &&
      parsed.pathname === `/${DISPOSABLE_CI_DATABASE}`
    )
  } catch {
    return false
  }
}
