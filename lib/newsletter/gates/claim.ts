/*
<ai_context>
Deterministic claim fragments: the short, stable strings an item's structured
fact and headline reduce to, used by gate 1 to confirm a source still carries
the claim. The list is the fact_key plus every scalar inside fact_value (for
example "status" and "cancelled"), falling back to the headline when there is
no structured fact.
</ai_context>
*/

import type { NewsletterItemInput } from "./types"

function collect(value: unknown, out: string[]) {
  if (value === null || value === undefined) return
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    out.push(String(value))
    return
  }
  if (Array.isArray(value)) {
    for (const entry of value) collect(entry, out)
    return
  }
  if (typeof value === "object") {
    for (const entry of Object.values(value as Record<string, unknown>)) {
      collect(entry, out)
    }
  }
}

export function factClaimFragments(item: NewsletterItemInput): string[] {
  const fragments: string[] = []
  // Only the claimed values count as the claim — the field name ("status",
  // "date") is not evidence, and matching it alone must not satisfy the gate.
  collect(item.factValue, fragments)
  if (fragments.length === 0 && item.headline) fragments.push(item.headline)
  return [
    ...new Set(fragments.map(fragment => String(fragment).trim()))
  ].filter(fragment => fragment.length >= 2)
}
