/**
 * Shared reads for `next build`.
 *
 * Static generation renders many pages at once against the connection pooler.
 * During the build each worker process runs a given read once and hands the
 * result to every page that asks for it. Outside the build these helpers pass
 * straight through, so ISR, request-time and admin reads are never held here.
 */

export function isBuildPhase(
  env: Record<string, string | undefined> = process.env
): boolean {
  return env.NEXT_PHASE === "phase-production-build"
}

const reads = new Map<string, Promise<unknown>>()

/**
 * In the build, runs `load` once per key and shares the promise, including with
 * callers that arrive while it is still running. A failed read is forgotten so
 * the next caller tries again. Callers must not mutate the result.
 */
export function buildOnce<T>(key: string, load: () => Promise<T>): Promise<T> {
  if (!isBuildPhase()) return load()

  const shared = reads.get(key)
  if (shared) return shared as Promise<T>

  const read = load().catch(error => {
    reads.delete(key)
    throw error
  })
  reads.set(key, read)
  return read
}

/**
 * The rows belonging to one parent record. The build reads every row once under
 * `key` and picks from it; otherwise only this parent's rows are queried.
 * `loadAll` must use the same ordering as `loadOne`.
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
