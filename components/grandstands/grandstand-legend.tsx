import { Check, X } from "lucide-react"
import { GRANDSTAND_METHOD_NOTE } from "@/lib/grandstand-copy"

/** The one key for the price bands, the view score and the icons on the stands. */
export function GrandstandLegend() {
  return (
    <div
      data-grandstand-legend=""
      className="text-muted-foreground max-w-measure space-y-2"
    >
      <p className="text-base">{GRANDSTAND_METHOD_NOTE}</p>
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
