import { Check, X } from "lucide-react"
import {
  GRANDSTAND_PRICE_LEGEND,
  GRANDSTAND_VIEW_LEGEND
} from "@/lib/grandstand-copy"

/** The one key for the price bands, the view score and the icons on the stands. */
export function GrandstandLegend({
  showPrice = true,
  showView = true
}: {
  showPrice?: boolean
  showView?: boolean
} = {}) {
  const note = [
    showPrice ? GRANDSTAND_PRICE_LEGEND : "",
    showView ? GRANDSTAND_VIEW_LEGEND : ""
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <div
      data-grandstand-legend=""
      className="text-muted-foreground max-w-measure space-y-2"
    >
      {note ? <p className="text-base">{note}</p> : null}
      <ul aria-label="Icon key" className="text-small flex flex-wrap gap-x-4">
        <li className="flex items-center gap-1.5">
          <Check className="text-success size-3.5" aria-hidden="true" />
          Pro
        </li>
        <li className="flex items-center gap-1.5">
          <X className="text-destructive size-3.5" aria-hidden="true" />
          Con
        </li>
      </ul>
    </div>
  )
}
