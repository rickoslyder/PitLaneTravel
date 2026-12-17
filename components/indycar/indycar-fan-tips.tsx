import { Lightbulb } from "lucide-react"
import type { IndyCarFanTip } from "@/content/indycar-venues/types"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { indyCarDate } from "./indycar-format"
import { SourceLink } from "./indycar-section"

/** Fan tips as short cards, each with its bold lead-in and where it came from. */
export function IndyCarFanTips({ tips }: { tips: readonly IndyCarFanTip[] }) {
  if (tips.length === 0) return null
  const rest = tips.slice(VISIBLE_TIPS)
  return (
    <>
      <TipList tips={tips.slice(0, VISIBLE_TIPS)} />
      {rest.length > 0 ? (
        <MoreDisclosure label="fan tips" count={tips.length} name="fan-tips">
          <TipList tips={rest} />
        </MoreDisclosure>
      ) : null}
    </>
  )
}

/** Tips in view before "Show all N fan tips". */
const VISIBLE_TIPS = 3

function TipList({ tips }: { tips: readonly IndyCarFanTip[] }) {
  return (
    <ul data-indycar-fan-tips="" className="grid gap-3 md:grid-cols-2">
      {tips.map(tip => (
        <li
          key={`${tip.lead ?? ""}${tip.text}`}
          className="bg-card flex min-w-0 gap-3 rounded-lg border p-4"
        >
          <span
            aria-hidden="true"
            className="bg-brand-halo flex size-10 shrink-0 items-center justify-center rounded-full"
          >
            <Lightbulb className="size-5" />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <p className="break-words">
              {tip.lead ? <strong>{tip.lead}</strong> : null} {tip.text}
            </p>
            <SourceLink
              href={tip.sourceUrl}
              label={`${tip.sourceLabel}${tip.dated ? `, ${indyCarDate(tip.dated)}` : ""}`}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
