import { z } from "zod"
import { isoDateSchema } from "@/lib/companion/dates"

/**
 * One published source behind a fact. Official publishers only: a government,
 * a standards body, or the organiser of the venue or event.
 */
export const sourceSchema = z
  .object({
    url: z
      .string()
      .url()
      .refine(
        value => value.startsWith("https://"),
        "source url must be https"
      ),
    publisher: z.string().min(1),
    licence: z.string().min(1),
    /** Day the page or file was last fetched, when that differs from verified_at. */
    fetched_at: isoDateSchema.optional()
  })
  .strict()

export type Source = z.infer<typeof sourceSchema>

/**
 * Fields every factual companion record carries.
 *
 * - `sources`: at least one.
 * - `verified_at`: the day a person or a script last checked the record
 *   against those sources.
 * - `review_by`: the day the record must be checked again. Never before
 *   `verified_at`.
 */
export const provenanceShape = {
  sources: z.array(sourceSchema).min(1, "at least one source is required"),
  verified_at: isoDateSchema,
  review_by: isoDateSchema
}

export const provenanceSchema = z.object(provenanceShape).strict()

export type Provenance = z.infer<typeof provenanceSchema>

type WithDates = { verified_at: string; review_by: string }

/** Zod refinement: `review_by` must not be earlier than `verified_at`. */
export function reviewNotBeforeVerified(
  value: WithDates,
  ctx: z.RefinementCtx
): void {
  // ISO dates sort lexicographically.
  if (value.review_by < value.verified_at) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["review_by"],
      message: "review_by must not be earlier than verified_at"
    })
  }
}
