import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { CheckedStamp } from "./checked-stamp"

/**
 * A titled block of a race-trip page: a heading, one line of context and the
 * checked stamp of the source behind it. Titles are h2s of the page.
 */
export function TripSection({
  id,
  title,
  description,
  checkedOn,
  sourceUrl,
  sourceLabel,
  children,
  className
}: {
  id: string
  title: string
  description?: string | null
  checkedOn?: string | null
  sourceUrl?: string | null
  sourceLabel?: string | null
  children: ReactNode
  className?: string
}) {
  const headingId = `${id}-heading`
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      data-trip-section={id}
      className={cn("min-w-0 scroll-mt-24 space-y-4", className)}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0 space-y-1">
          <h2 id={headingId} className="text-2xl font-bold">
            {title}
          </h2>
          {description ? (
            <p className="text-muted-foreground max-w-[70ch]">{description}</p>
          ) : null}
        </div>
        {checkedOn ? (
          <CheckedStamp
            checkedOn={checkedOn}
            sourceUrl={sourceUrl}
            sourceLabel={sourceLabel}
          />
        ) : null}
      </div>
      {children}
    </section>
  )
}
