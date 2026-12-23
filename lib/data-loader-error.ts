/**
 * Failure handling for the server reads behind public pages.
 *
 * A read that fails must never turn into an empty answer. The page that asked
 * would publish an empty section, or a 404 for a record that exists, and an
 * ISR refresh would replace the last good copy with it. Throwing instead fails
 * `next build` loudly, and during an ISR refresh Next keeps serving the last
 * good page when a render throws.
 *
 * Three ways a loader reports a failed read:
 * - `loaderFailure`: the loader throws. For reads only server code calls.
 * - `loaderFailureInBuild`: throws during `next build`, and at request time
 *   returns the `isSuccess: false` envelope. For reads that a client component
 *   also calls, and that component renders its own error from the envelope.
 *   Server callers of such a read use `requireLoaded`.
 * - `requireLoaded`: a page turns an unsuccessful envelope into a throw.
 *
 * A record that is genuinely not there is not a failure. Single-row readers
 * return `isSuccess: false` only for that, so callers may map it to `notFound()`.
 */
import { isBuildPhase } from "@/lib/build-query-cache"
import type { ActionState } from "@/types"

export class DataLoaderError extends Error {
  readonly loader: string

  constructor(loader: string, options?: { cause?: unknown }) {
    // The message stays free of the database's own text. The cause carries it,
    // and Next prints the cause with the build or server error.
    super(`Data loader ${loader} failed`, options)
    this.name = "DataLoaderError"
    this.loader = loader
  }
}

/** Wraps a read failure so it names the loader. An already wrapped error is kept. */
export function loaderFailure(loader: string, error: unknown): DataLoaderError {
  if (error instanceof DataLoaderError) return error
  return new DataLoaderError(loader, { cause: error })
}

/**
 * For reads a client component also calls. Throws during `next build`; at
 * request time hands back the envelope that component renders its own error from.
 */
export function loaderFailureInBuild(
  loader: string,
  error: unknown,
  message: string
): { isSuccess: false; message: string; data?: never } {
  if (isBuildPhase()) throw loaderFailure(loader, error)
  return { isSuccess: false, message }
}

/** Unwraps a read for a page: a failed read throws instead of becoming empty. */
export function requireLoaded<T>(loader: string, result: ActionState<T>): T {
  if (result.isSuccess) return result.data
  throw new DataLoaderError(loader, { cause: new Error(result.message) })
}
