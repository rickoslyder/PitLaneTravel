import { Check, X } from "lucide-react"
import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { INDYCAR_SECTION_IDS, hasItems } from "./indycar-format"
import { IndyCarSection, SourceLink } from "./indycar-section"

/** Items per column on the race page, which links to the full list. */
export const COMPACT_BRING_ITEMS = 4

function Column({
  title,
  items,
  tone,
  limit
}: {
  title: string
  items: readonly string[]
  tone: "allowed" | "not-allowed"
  limit?: number
}) {
  const shown = limit ? items.slice(0, limit) : items
  const Icon = tone === "allowed" ? Check : X
  return (
    <div data-bring={tone} className="bg-card min-w-0 rounded-lg border p-4">
      <p className="font-semibold">{title}</p>
      <ul className="mt-2 space-y-2">
        {shown.map(item => (
          <li key={item} className="flex gap-2 text-sm">
            <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span className="min-w-0 break-words">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Two cards: what the venue allows, and what it does not. */
export function IndyCarWhatToBring({
  venue,
  compact = false,
  headingLevel = "section"
}: {
  venue: IndyCarVenue
  compact?: boolean
  headingLevel?: "section" | "plain"
}) {
  const bring = venue.whatToBring
  if (!bring) return null
  const allowed = hasItems(bring.allowed) ? bring.allowed : []
  const notAllowed = hasItems(bring.notAllowed) ? bring.notAllowed : []
  const bagRule = bring.bagRule?.trim() || null
  if (allowed.length === 0 && notAllowed.length === 0 && !bagRule) return null

  const limit = compact ? COMPACT_BRING_ITEMS : undefined
  const body = (
    <>
      {bagRule ? (
        <p className="max-w-[70ch] break-words rounded-lg border border-dashed px-4 py-3 text-sm">
          <span className="font-medium">Bag rule: </span>
          {bagRule}
        </p>
      ) : null}
      {allowed.length > 0 || notAllowed.length > 0 ? (
        <div
          data-indycar-what-to-bring=""
          className="grid gap-3 sm:grid-cols-2"
        >
          {allowed.length > 0 ? (
            <Column
              title="Allowed"
              items={allowed}
              tone="allowed"
              limit={limit}
            />
          ) : null}
          {notAllowed.length > 0 ? (
            <Column
              title="Not allowed"
              items={notAllowed}
              tone="not-allowed"
              limit={limit}
            />
          ) : null}
        </div>
      ) : null}
      {!compact ? <SourceLink href={bring.sourceUrl} /> : null}
    </>
  )

  if (headingLevel === "plain") {
    return <div className="min-w-0 space-y-3">{body}</div>
  }
  return (
    <IndyCarSection id={INDYCAR_SECTION_IDS.whatToBring} title="What to bring">
      {body}
    </IndyCarSection>
  )
}
