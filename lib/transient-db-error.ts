import { isBuildPhase } from "@/lib/build-query-cache"

/**
 * Errors that mean the connection pooler had no room, not that the query was
 * wrong. Supabase's pooler answers (EMAXCONN) "max client connections reached"
 * once every client slot is taken, and postgres-js raises CONNECT_TIMEOUT when
 * a new connection cannot be opened in time. Both clear within moments, so one
 * short retry usually gets an answer.
 *
 * Anything else (a bad column, a dropped table, a constraint) is not transient
 * and is never retried.
 */
const TRANSIENT_POOL_ERROR =
  /EMAXCONN|max client connections reached|MaxClientsInSessionMode|CONNECT_TIMEOUT/i

const MAX_CAUSE_DEPTH = 5

export function isTransientPoolError(error: unknown): boolean {
  let current: unknown = error
  for (let depth = 0; depth < MAX_CAUSE_DEPTH; depth++) {
    if (!current || typeof current !== "object") return false
    const record = current as {
      code?: unknown
      message?: unknown
      cause?: unknown
    }
    if (
      (typeof record.code === "string" &&
        TRANSIENT_POOL_ERROR.test(record.code)) ||
      (typeof record.message === "string" &&
        TRANSIENT_POOL_ERROR.test(record.message))
    ) {
      return true
    }
    current = record.cause
  }
  return false
}

/**
 * Waits before retry 1 to 5. Jittered, so a burst does not retry in step.
 * Two short retries (about a second in all) were not enough: on the PR #393
 * preview, 18 of 25 cold /circuits/<slug>/grandstands renders retried twice and
 * still failed with (EMAXCONN) "max client connections reached, limit: 200",
 * because the shared pooler stayed full for several seconds while other
 * deployments' requests also hit its client limit. These waits span about
 * 7.5 s at the middle jitter (3.7 s to 11.2 s across the jitter range), and a
 * pooler error after the last retry still throws.
 */
export const TRANSIENT_RETRY_DELAYS_MS = [150, 400, 1000, 2000, 4000] as const

export interface TransientRetryOptions {
  delaysMs?: readonly number[]
  sleep?: (ms: number) => Promise<void>
  random?: () => number
  /** Request time only by default; `next build` has its own bounded retry. */
  isBuild?: () => boolean
}

/**
 * Runs a database read and, if the pooler had no room, tries again a couple of
 * times. A bounded number of attempts, and the last error is rethrown as it
 * was, so a real outage still fails the request. During `next build` it runs
 * the read once: the build's own retry (lib/build-query-cache.ts) applies, and
 * a build must fail rather than wait on a struggling pooler.
 */
export async function retryTransientPoolError<T>(
  run: () => Promise<T>,
  options: TransientRetryOptions = {}
): Promise<T> {
  const {
    delaysMs = TRANSIENT_RETRY_DELAYS_MS,
    sleep = (ms: number) =>
      new Promise<void>(resolve => setTimeout(resolve, ms)),
    random = Math.random,
    isBuild = isBuildPhase
  } = options
  if (isBuild()) return run()

  for (let attempt = 0; ; attempt++) {
    try {
      return await run()
    } catch (error) {
      if (attempt >= delaysMs.length || !isTransientPoolError(error)) {
        throw error
      }
      console.warn(
        `[db] Connection pooler had no room; retrying read (${attempt + 1} of ${delaysMs.length})`
      )
      await sleep(delaysMs[attempt] * (0.5 + random()))
    }
  }
}
