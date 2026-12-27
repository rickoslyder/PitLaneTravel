import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { z } from "zod"
import { httpsSourceUrl, type RaceFacts } from "@/lib/race-facts"

export const RACE_FACTS_CONTENT_DIR = path.join(
  process.cwd(),
  "content",
  "race-facts"
)

const httpsUrl = z
  .string()
  .refine(value => Boolean(httpsSourceUrl(value)), "https source required")

const optionalHttpsUrl = httpsUrl.nullable().optional()

const sessionSchema = z.object({
  name: z.string().min(1),
  start_local: z.string().min(1),
  start_utc: z.string().min(1),
  tz: z.string().min(1),
  source_url: optionalHttpsUrl,
  checked_on: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "checked_on must be yyyy-MM-dd"),
  status: z.string().min(1).nullable().optional()
})

const podiumSchema = z.object({
  pos: z.number().int().positive(),
  driver: z.string().min(1),
  team: z.string().min(1).nullable().optional(),
  time_or_gap: z.string().min(1).nullable().optional()
})

const poleSchema = z.object({
  driver: z.string().min(1),
  team: z.string().min(1).nullable().optional(),
  time: z.string().min(1).nullable().optional(),
  note: z.string().min(1).nullable().optional(),
  source_url: optionalHttpsUrl,
  session: z.string().min(1).nullable().optional()
})

const fastestLapSchema = z.object({
  driver: z.string().min(1).nullable(),
  team: z.string().min(1).nullable().optional(),
  time: z.string().min(1).nullable().optional(),
  source_url: optionalHttpsUrl,
  lap: z.number().int().positive().nullable().optional()
})

const lapRecordSchema = z.object({
  time: z.string().min(1),
  holder: z.string().min(1),
  year: z.number().int().nullable().optional(),
  definition: z.string().min(1).nullable().optional()
})

const resultsSchema = z.object({
  status: z.string().min(1),
  note: z.string().min(1).nullable().optional(),
  note_source_url: optionalHttpsUrl,
  podium: z.array(podiumSchema),
  pole: poleSchema.nullable().optional(),
  fastest_lap: fastestLapSchema.nullable().optional(),
  laps_completed: z.number().int().nonnegative().nullable().optional(),
  laps_source_url: optionalHttpsUrl,
  classification_url: optionalHttpsUrl,
  source_url: optionalHttpsUrl
})

const circuitSchema = z.object({
  length_km: z.number().positive().nullable(),
  laps: z.number().int().positive().nullable(),
  lap_record: lapRecordSchema.nullable().optional(),
  source_url: optionalHttpsUrl,
  note: z.string().min(1).nullable().optional(),
  length_mi: z.number().positive().nullable().optional()
})

const contentSchema = z
  .object({
    race_slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    series: z.string().min(1).optional(),
    season: z.union([z.string().min(1), z.number()]).optional(),
    round: z.number().int().nullable().optional(),
    circuit_slug: z.string().min(1).optional(),
    weekend_start: z.string().min(1).nullable().optional(),
    weekend_end: z.string().min(1).nullable().optional(),
    sessions: z.array(sessionSchema),
    sessions_note: z.string().min(1).nullable().optional(),
    results: resultsSchema,
    circuit: circuitSchema
  })
  .strict()

const cache = new Map<string, RaceFacts>()
let slugList: string[] | null = null

function assertPublishable(content: RaceFacts, filename: string) {
  const packed = JSON.stringify(content)
  if (
    /\bunverified\b/i.test(packed) ||
    /\bHOLD\b/.test(packed) ||
    /\bTODO\b/.test(packed)
  ) {
    throw new Error(`${filename} is not publishable`)
  }
  const internalResearchPath = ["/", "workspace", "/"].join("")
  if (packed.includes(internalResearchPath)) {
    throw new Error(`${filename} contains an internal path`)
  }
}

export function parseRaceFactsContent(
  source: string,
  filename: string
): RaceFacts {
  let raw: unknown
  try {
    raw = JSON.parse(source)
  } catch {
    throw new Error(`${filename} is not valid JSON`)
  }
  const parsed = contentSchema.safeParse(raw)
  if (!parsed.success) {
    const details = parsed.error.issues
      .map(issue => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ")
    throw new Error(`${filename} has invalid race facts (${details})`)
  }
  const expectedSlug = filename.replace(/\.json$/, "")
  if (parsed.data.race_slug !== expectedSlug) {
    throw new Error(`${filename} slug does not match the filename`)
  }
  assertPublishable(parsed.data, filename)
  return parsed.data
}

function loadAll(): Map<string, RaceFacts> {
  if (cache.size > 0) return cache
  const files = readdirSync(RACE_FACTS_CONTENT_DIR).filter(name =>
    name.endsWith(".json")
  )
  if (
    files.some(
      name => name.endsWith(".notes.json") || name.includes("manifest")
    )
  ) {
    throw new Error(
      "Notes or manifest files must not be published as race facts"
    )
  }
  for (const filename of files) {
    const source = readFileSync(
      path.join(RACE_FACTS_CONTENT_DIR, filename),
      "utf8"
    )
    const content = parseRaceFactsContent(source, filename)
    cache.set(content.race_slug, content)
  }
  slugList = [...cache.keys()].sort()
  return cache
}

export function listRaceFactsSlugs(): string[] {
  loadAll()
  return slugList ?? []
}

export function getRaceFactsContent(slug: string): RaceFacts | null {
  return loadAll().get(slug) ?? null
}
