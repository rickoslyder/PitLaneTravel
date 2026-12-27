import {
  getRaceByIdAction,
  getRaceBySlugAction
} from "@/actions/db/races-actions"

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Race slugs are lowercase words joined by hyphens ("monaco-grand-prix-2027-f1-2027").
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const SLUG_MAX_LENGTH = 200

/**
 * Turns the `[id]` segment of a race URL into the race's uuid. Race pages are
 * addressed by slug, but tables such as `tickets` and `ticket_packages` hold the
 * uuid, and comparing a slug with a uuid column makes Postgres raise 22P02.
 *
 * Returns null when the segment is neither a uuid nor a slug, or names no
 * stored race. Nothing reaches the database for a segment that is neither.
 * A database failure is not "no such race": the readers throw it, and so does
 * this.
 */
export async function resolveRaceIdParam(
  param: string
): Promise<string | null> {
  if (UUID_RE.test(param)) {
    const byId = await getRaceByIdAction(param)
    return byId.isSuccess ? byId.data.id : null
  }
  if (param.length > SLUG_MAX_LENGTH || !SLUG_RE.test(param)) return null
  const bySlug = await getRaceBySlugAction(param)
  return bySlug.isSuccess ? bySlug.data.id : null
}
