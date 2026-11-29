import type { ReactNode } from "react"
import { Hourglass } from "lucide-react"
import { cn } from "@/lib/utils"

export function FactTile({
  label,
  children,
  pending,
  pendingLabel,
  className
}: {
  label: string
  children?: ReactNode
  pending?: boolean
  pendingLabel?: string
  className?: string
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-muted-foreground text-[0.8125rem] font-semibold uppercase tracking-wider">
        {label}
      </dt>
      <dd className="text-small text-foreground mt-0.5 font-medium leading-5">
        {pending ? (
          <span className="text-muted-foreground inline-flex items-center gap-1 font-normal">
            <Hourglass
              className="text-copper-700 size-3.5 shrink-0"
              aria-hidden="true"
            />
            {pendingLabel}
          </span>
        ) : (
          children
        )}
      </dd>
    </div>
  )
}
