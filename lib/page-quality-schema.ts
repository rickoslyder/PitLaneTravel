import { z } from "zod"

const countSchema = z.number().int().nonnegative()
const prNumbersSchema = z.array(z.number().int().positive())

const groupCountsSchema = z.object({
  rows: countSchema,
  filled: countSchema,
  thin: countSchema
})

const pageStatusSchema = z.enum(["FILLED", "IN_PROGRESS", "THIN"])

export type PageQualityStatus = z.infer<typeof pageStatusSchema>

// [path, group, type, severity, status, reason codes, words, photos, blocked PRs]
const pageRowSchema = z.tuple([
  z.string().min(1),
  z.string().min(1),
  z.string().min(1),
  z.string().min(1),
  pageStatusSchema,
  z.array(z.string()),
  countSchema,
  countSchema,
  prNumbersSchema
])

const prRefSchema = z.object({
  number: z.number().int().positive(),
  state: z.string(),
  draft: z.boolean()
})

export const pageScorecardSchema = z.object({
  generated_at: z.string().refine(v => !Number.isNaN(Date.parse(v)), {
    message: "generated_at must be an ISO date-time"
  }),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  totals: z.object({
    rows: countSchema,
    filled: countSchema,
    thin: countSchema,
    in_progress: countSchema,
    thin_unchanged: countSchema,
    blocked_on_open_pr: countSchema,
    waiting_on_work: countSchema,
    filled_pct: z.number().min(0).max(100)
  }),
  history: z.array(
    z.object({
      date: z.string(),
      filled: countSchema,
      thin: countSchema
    })
  ),
  by_group: z.record(groupCountsSchema),
  by_type: z.record(groupCountsSchema),
  thin_reasons: z.array(
    z.object({
      code: z.string(),
      label: z.string(),
      pages: countSchema,
      primary_pages: countSchema
    })
  ),
  next10: z.array(
    z.object({
      label: z.string(),
      severity: z.string(),
      type: z.string(),
      action: z.string(),
      blocked_on_prs: prNumbersSchema
    })
  ),
  deltas: z.record(
    z.object({
      filled_then: countSchema,
      thin_then: countSchema,
      filled_change: z.number().int(),
      thin_change: z.number().int(),
      newly_filled: z.array(z.string()),
      corrections: z.array(z.string())
    })
  ),
  blocked: z.array(
    z.object({
      label: z.string(),
      pages: countSchema,
      waiting_on: z.string(),
      prs: z.array(prRefSchema),
      unblocks: z.string()
    })
  ),
  known_issues: z.array(
    z.object({
      label: z.string(),
      open: z.boolean(),
      waiting_on: z.string()
    })
  ),
  leak_scan: z.object({ pages: countSchema, hits: countSchema }),
  untracked: z.object({ total: countSchema, thin: countSchema }),
  no_track_map: countSchema,
  wording_watch: countSchema,
  watch_prs: z.array(
    z.object({
      number: z.number().int().positive(),
      note: z.string(),
      state: z.string()
    })
  ),
  pages: z.array(pageRowSchema)
})

export type PageScorecard = z.infer<typeof pageScorecardSchema>
export type PageScorecardRow = PageScorecard["pages"][number]

export type PageScorecardResult =
  | { isSuccess: true; data: PageScorecard }
  | { isSuccess: false; message: string }

/**
 * Validates an unknown value against the scorecard shape. Never throws:
 * a malformed file comes back as a failure with a readable message.
 */
export function parsePageScorecard(input: unknown): PageScorecardResult {
  const parsed = pageScorecardSchema.safeParse(input)
  if (parsed.success) return { isSuccess: true, data: parsed.data }

  const issue = parsed.error.issues[0]
  const where = issue?.path.length ? issue.path.join(".") : "(root)"
  return {
    isSuccess: false,
    message: `Page scorecard data is malformed at ${where}: ${issue?.message ?? "invalid"}`
  }
}

/** The most recent key of `deltas` (keys are ISO dates), if any. */
export function latestDeltaKey(deltas: PageScorecard["deltas"]): string | null {
  const keys = Object.keys(deltas).sort()
  return keys.length > 0 ? keys[keys.length - 1] : null
}
