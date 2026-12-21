/**
 * Shared reads for `next build`.
 *
 * Static generation renders many pages at once against the connection pooler.
 * During the build each worker process runs a given read once and hands the
 * finished result to every page that asks for it. Only settled results are
 * kept: an in-flight read belongs to the render that started it, and Next
 * retries a timed-out route inside the same worker process, so sharing a
 * pending promise would leave every retry waiting on an abandoned request.
 * Outside the build these helpers pass straight through, so ISR, request-time
 * and admin reads are never held here.
 */

export function isBuildPhase(
  env: Record<string, string | undefined> = process.env
): boolean {
  return env.NEXT_PHASE === "phase-production-build"
}

const reads = new Map<string, unknown>()

/**
 * In the build, runs `load` once per key and shares the finished result with
 * later callers. Callers that arrive before it settles run their own read, so
 * a slow or stalled request cannot block another render or its retry. A failed
 * read is not kept, so the next caller tries again. Callers must not mutate
 * the result.
 */
export async function buildOnce<T>(
  key: string,
  load: () => Promise<T>
): Promise<T> {
  if (!isBuildPhase()) return load()

  if (reads.has(key)) return reads.get(key) as T

  const value = await load()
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
