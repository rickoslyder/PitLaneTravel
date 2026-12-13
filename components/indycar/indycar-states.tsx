import type { ReactNode } from "react"
import { Hourglass } from "lucide-react"
import { cn } from "@/lib/utils"
import "@/styles/indycar-venue.css"

/** A data gap, said plainly. Nothing is hidden and nothing is guessed. */
export function IndyCarPendingNote({
  title,
  children,
  className
}: {
  title?: string
  children?: ReactNode
  className?: string
}) {
  return (
    <div
      data-indycar-pending=""
      className={cn(
        "bg-muted flex min-w-0 items-start gap-3 self-start rounded-lg border border-dashed p-4",
        className
      )}
    >
      <Hourglass
        aria-hidden="true"
        className="text-brand-text mt-0.5 size-5 shrink-0"
      />
      <div className="min-w-0 break-words">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? (
          <div className="text-muted-foreground text-sm">{children}</div>
        ) : null}
      </div>
    </div>
  )
}
