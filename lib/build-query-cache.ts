/**
 * Shared reads for `next build`.
 *
 * Static generation renders many pages at once, spread over several worker
 * processes, against the connection pooler. During the build a given read runs
 * once for the whole build and every page, in every worker, gets the finished
 * result:
 *
 * - In memory, per worker process. Only settled results are kept here.
 * - On disk, across workers, when `next.config.mjs` has set
 *   `PLT_BUILD_DB_CACHE_DIR` for this build. A lock file elects one process to
 *   query Postgres for a key; the others poll for its result, which is written
 *   atomically. A lock left by a dead or stuck process is taken over.
 *
 * A read that never answers is the failure this guards against. Postgres.js has
 * no query timeout, so a lost response through the pooler holds a page for the
 * full 120s static-generation limit, and Next retries inside the same worker
 * with the same wedged pool. Each read is therefore bounded, and a timeout
 * recycles the worker's pool before the read is tried once more.
 *
 * Outside the build these helpers pass straight through, so ISR, request-time
 * and admin reads are never held here.
 */

import { createHash, randomUUID } from "node:crypto"
import { promises as fs } from "node:fs"
import path from "node:path"

export function isBuildPhase(
  env: Record<string, string | undefined> = process.env
): boolean {
  return env.NEXT_PHASE === "phase-production-build"
}

/** Directory shared by every worker of one `next build`, set by next.config.mjs. */
export const BUILD_CACHE_DIR_ENV = "PLT_BUILD_DB_CACHE_DIR"

/**
 * Timings, in milliseconds. A healthy read takes tens of milliseconds, so the
 * attempt limit only ever trips on a request that has been lost. Worst case for
 * a caller is `waitLimitMs` waiting plus `attempts * timeoutMs` reading, which
 * stays inside Next's 120s page limit.
 */
export const buildReadTuning = {
  timeoutMs: 20_000,
  attempts: 2,
  lockStaleMs: 60_000,
  waitLimitMs: 50_000,
  pollMs: 50
}

const reads = new Map<string, unknown>()

const DATE_TAG = "__pltBuildDate"
const INVALID_DATE = "Invalid Date"

function encodeValue(this: unknown, key: string, value: unknown): unknown {
  const raw = (this as Record<string, unknown>)[key]
  if (raw instanceof Date) {
    return {
      [DATE_TAG]: Number.isNaN(raw.getTime()) ? INVALID_DATE : raw.toISOString()
    }
  }
  return value
}

function decodeValue(_key: string, value: unknown): unknown {
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    const tagged = (value as Record<string, unknown>)[DATE_TAG]
    if (typeof tagged === "string" && Object.keys(value).length === 1) {
      return tagged === INVALID_DATE ? new Date(NaN) : new Date(tagged)
    }
  }
  return value
}

function entryPaths(dir: string, key: string) {
  const id = createHash("sha256").update(key).digest("hex").slice(0, 40)
  return {
    data: path.join(dir, `${id}.json`),
    lock: path.join(dir, `${id}.lock`)
  }
}

type Entry<T> = { hit: true; value: T } | { hit: false }

async function readEntry<T>(file: string): Promise<Entry<T>> {
  try {
    const text = await fs.readFile(file, "utf8")
    return { hit: true, value: JSON.parse(text, decodeValue) as T }
  } catch {
    return { hit: false }
  }
}

/** Writes to a temporary file and renames it, so a reader never sees half a file. */
async function writeEntry(file: string, value: unknown): Promise<void> {
  const tmp = `${file}.${process.pid}.${randomUUID()}.tmp`
  try {
    const text = JSON.stringify(value, encodeValue)
    // `undefined` and values JSON cannot hold (BigInt) are simply not shared.
    if (text === undefined) return
    await fs.writeFile(tmp, text)
    await fs.rename(tmp, file)
  } catch {
    await fs.rm(tmp, { force: true }).catch(() => {})
  }
}

/** Takes the lock for a key. Returns the owner token, or null if it is held. */
async function tryLock(lock: string): Promise<string | null> {
  const token = `${process.pid}:${randomUUID()}`
  let handle: Awaited<ReturnType<typeof fs.open>>
  try {
    handle = await fs.open(lock, "wx")
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") return null
    throw error
  }
  try {
    await handle.writeFile(token)
  } finally {
    await handle.close()
  }
  return token
}

async function releaseLock(lock: string, token: string): Promise<void> {
  try {
    // Only remove our own lock; a stale one may have been taken over already.
    if ((await fs.readFile(lock, "utf8")) === token) {
      await fs.rm(lock, { force: true })
    }
  } catch {
    // Already gone.
  }
}

function processIsAlive(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM"
  }
}

/** A lock is stale when its owner has died or has held it for too long. */
async function lockIsStale(lock: string): Promise<boolean> {
  try {
    const [stat, token] = await Promise.all([
      fs.stat(lock),
      fs.readFile(lock, "utf8")
    ])
    if (Date.now() - stat.mtimeMs > buildReadTuning.lockStaleMs) return true
    const pid = Number(token.split(":")[0])
    return Number.isInteger(pid) && pid > 0 && !processIsAlive(pid)
  } catch {
    return false
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => {
    const timer = setTimeout(resolve, ms)
    timer.unref?.()
  })
}

/** Drops this worker's pool so the next query opens fresh connections. */
async function recycleConnections(): Promise<void> {
  try {
    const { resetBuildConnection } = await import("@/db/db")
    await resetBuildConnection()
  } catch {
    // Nothing to recycle (no database in this process).
  }
}

const TIMED_OUT = Symbol("timed out")

/**
 * Runs `load` with a time limit. When it does not answer, the pool is recycled
 * and the read is tried again; a read that fails outright is thrown as is.
 */
async function readWithinLimit<T>(load: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    // `load` may return a lazy query builder whose every `.then()` or
    // `.catch()` runs the query. Turn it into one native promise first, so the
    // guard below and the race attach to that promise and the query runs once.
    const pending = Promise.resolve().then(load)
    // An abandoned read can still fail later; that must not crash the build.
    pending.catch(() => {})
    let timer: ReturnType<typeof setTimeout> | undefined
    const limit = new Promise<typeof TIMED_OUT>(resolve => {
      timer = setTimeout(() => resolve(TIMED_OUT), buildReadTuning.timeoutMs)
      timer.unref?.()
    })
    try {
      const result = await Promise.race([pending, limit])
      if (result !== TIMED_OUT) return result
    } finally {
      clearTimeout(timer)
    }
    await recycleConnections()
    if (attempt >= buildReadTuning.attempts) {
      throw new Error(
        `Build read did not answer within ${buildReadTuning.timeoutMs}ms (${attempt} attempts)`
      )
    }
  }
}

/**
 * Reads one key for the whole build: from disk if another worker already
 * finished it, otherwise by electing this process to run `load` while the
 * others wait for the file.
 */
async function readAcrossWorkers<T>(
  key: string,
  load: () => Promise<T>
): Promise<T> {
  const dir = process.env[BUILD_CACHE_DIR_ENV]
  if (!dir) return readWithinLimit(load)

  let paths: ReturnType<typeof entryPaths>
  try {
    await fs.mkdir(dir, { recursive: true })
    paths = entryPaths(dir, key)
  } catch {
    return readWithinLimit(load)
  }

  const deadline = Date.now() + buildReadTuning.waitLimitMs
  for (;;) {
    const cached = await readEntry<T>(paths.data)
    if (cached.hit) return cached.value

    let token: string | null
    try {
      token = await tryLock(paths.lock)
    } catch {
      return readWithinLimit(load)
    }

    if (token) {
      try {
        // Another process may have finished between our read and our lock.
        const late = await readEntry<T>(paths.data)
        if (late.hit) return late.value
        const value = await readWithinLimit(load)
        await writeEntry(paths.data, value)
        return value
      } finally {
        await releaseLock(paths.lock, token)
      }
    }

    if (await lockIsStale(paths.lock)) {
      await fs.rm(paths.lock, { force: true }).catch(() => {})
      continue
    }
    // The owner is taking too long; stop waiting and read it ourselves.
    if (Date.now() >= deadline) return readWithinLimit(load)
    await sleep(buildReadTuning.pollMs)
  }
}

/**
 * In the build, runs `load` once per key for the whole build and shares the
 * finished result with every caller, in this process and in the other build
 * workers. Callers that arrive while it runs wait for it, for a bounded time.
 * A failed read is not kept, so the next caller tries again. Callers must not
 * mutate the result.
 */
export async function buildOnce<T>(
  key: string,
  load: () => Promise<T>
): Promise<T> {
  if (!isBuildPhase()) return load()

  if (reads.has(key)) return reads.get(key) as T

  const value = await readAcrossWorkers(key, load)
  if (reads.has(key)) return reads.get(key) as T
  reads.set(key, value)
  return value
}

/**
 * The rows belonging to one parent record. The build reads every row once
 * under `key` and picks from it; otherwise only this parent's rows are
 * queried. `loadAll` must use the same ordering as `loadOne`.
 */
export async function rowsForParent<TRow>({
  key,
  parentId,
  parentIdOf,
  loadAll,
  loadOne
}: {
  key: string
  parentId: string
  parentIdOf: (row: TRow) => string | null
  loadAll: () => Promise<TRow[]>
  loadOne: () => Promise<TRow[]>
}): Promise<TRow[]> {
  if (!isBuildPhase()) return loadOne()
  const rows = await buildOnce(key, loadAll)
  return rows.filter(row => parentIdOf(row) === parentId)
}
