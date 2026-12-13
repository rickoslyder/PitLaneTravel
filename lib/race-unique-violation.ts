/*
Turns a Postgres unique violation (SQLSTATE 23505) on the races table into a message that
names the rule that was actually broken, instead of assuming it was always the round.
*/

export const PG_UNIQUE_VIOLATION = "23505"

type PgErrorLike = {
  code?: unknown
  constraint_name?: unknown
  constraint?: unknown
  cause?: unknown
}

function asPgError(error: unknown): PgErrorLike | null {
  return typeof error === "object" && error !== null
    ? (error as PgErrorLike)
    : null
}

/** The underlying Postgres error, unwrapping one level of `cause` if a wrapper threw. */
function pgError(error: unknown): PgErrorLike | null {
  const outer = asPgError(error)
  if (!outer) return null
  if (outer.code === PG_UNIQUE_VIOLATION) return outer
  const inner = asPgError(outer.cause)
  if (inner && inner.code === PG_UNIQUE_VIOLATION) return inner
  return null
}

export function isUniqueViolation(error: unknown): boolean {
  return pgError(error) !== null
}

/** Name of the constraint or unique index that fired, when the driver reports it. */
export function uniqueViolationConstraint(error: unknown): string | null {
  const err = pgError(error)
  if (!err) return null
  const name = err.constraint_name ?? err.constraint
  return typeof name === "string" && name.length > 0 ? name : null
}

export type RaceWriteContext = {
  operation: "create" | "update"
  round?: number
  slug?: string | null
}

/**
 * A user-facing message for a unique violation on races, or null when the error is not a
 * unique violation (callers then fall back to their generic failure handling).
 */
export function describeRaceUniqueViolation(
  error: unknown,
  context: RaceWriteContext
): string | null {
  if (!isUniqueViolation(error)) return null
  const constraint = uniqueViolationConstraint(error)

  switch (constraint) {
    case "races_series_season_round_active_idx":
      return context.operation === "create"
        ? `Round ${context.round ?? "?"} is already taken by another race in this series and season. Cancelled races keep their slot — give this race a different round.`
        : "That round is already taken by an active race in this series and season. Un-cancelling a race requires giving it a round that isn't already in use."
    case "races_slug_key":
      return context.slug
        ? `Another race already uses the URL slug "${context.slug}". Choose a different slug.`
        : "Another race already uses this URL slug. Choose a different slug."
    case "races_openf1_meeting_key_key":
    case "races_openf1_meeting_key_unique":
      return "That OpenF1 meeting key is already linked to another race."
    case "races_openf1_session_key_key":
    case "races_openf1_session_key_unique":
      return "That OpenF1 session key is already linked to another race."
    case "races_pkey":
      return "A race with this id already exists."
    default:
      return constraint
        ? `This race conflicts with an existing race (unique rule: ${constraint}).`
        : "This race conflicts with an existing race on a field that must be unique."
  }
}
