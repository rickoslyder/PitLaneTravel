import { Hourglass } from "lucide-react"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"

export function PendingNote({
  message,
  href,
  hrefLabel
}: {
  message: string
  href?: string | null
  hrefLabel?: string | null
}) {
  return (
    <div className="border-muted-foreground/30 bg-muted text-muted-foreground text-small flex gap-2 rounded-md border border-dashed px-3 py-2.5">
      <Hourglass
        className="text-copper-700 mt-0.5 size-4 shrink-0"
        aria-hidden="true"
      />
      <div>
        <p>
          <span className="text-foreground font-semibold">
            {TRAVEL_HUB_UI.notAddedYet}
          </span>{" "}
          {message}
        </p>
        {href ? (
          <p className="mt-1">
            <a
              href={href}
              target={href.startsWith("https://") ? "_blank" : undefined}
              rel={
                href.startsWith("https://") ? "noopener noreferrer" : undefined
              }
              className="text-foreground underline underline-offset-2"
            >
              {hrefLabel ?? TRAVEL_HUB_UI.officialTravel}
            </a>
          </p>
        ) : null}
      </div>
    </div>
  )
}
