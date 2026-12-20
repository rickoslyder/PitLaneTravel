import { Check } from "lucide-react"
import { checkedLine, sourceHostName } from "@/lib/dated-check"
import { cn } from "@/lib/utils"

/**
 * The visible "Checked [date]" stamp. Give the page it was read from and the
 * stamp links to it, so a reader can see where the fact came from.
 */
export function CheckedStamp({
  checkedOn,
  sourceUrl,
  sourceLabel,
  className
}: {
  /** `yyyy-MM-dd`. */
  checkedOn: string
  sourceUrl?: string | null
  sourceLabel?: string | null
  className?: string
}) {
  return (
    <p
      data-checked-on={checkedOn}
      className={cn(
        "text-muted-foreground inline-flex flex-wrap items-center gap-x-1.5 text-sm",
        className
      )}
    >
      <Check aria-hidden="true" className="size-4 shrink-0" />
      <span>{checkedLine(checkedOn)}</span>
      {sourceUrl ? (
        <>
          <span aria-hidden="true">·</span>
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-6 underline underline-offset-4"
          >
            {sourceLabel ?? sourceHostName(sourceUrl)}
          </a>
        </>
      ) : null}
    </p>
  )
}
