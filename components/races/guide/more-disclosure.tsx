import type { ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * A closed disclosure for the part of a section that most visitors do not
 * need. Everything inside stays in the page, and the summary says how much is
 * there, for example "Show all 12 seating areas".
 */
export function MoreDisclosure({
  label,
  count,
  children,
  className,
  name,
  summary
}: {
  /** What is inside, for example "seating areas". */
  label: string
  /** The whole summary line, when "Show all N label" does not fit. */
  summary?: string
  /** How many items are inside; shown in the summary. */
  count?: number
  children: ReactNode
  className?: string
  /** A stable hook for tests and for the page's own scripts. */
  name?: string
}) {
  const text =
    summary ?? (count != null ? `Show all ${count} ${label}` : `Show ${label}`)
  return (
    <details className={cn("rg-more", className)} data-more={name ?? ""}>
      <summary>
        <span>{text}</span>
        <ChevronDown aria-hidden="true" />
      </summary>
      <div>{children}</div>
    </details>
  )
}

/**
 * The first few items in view and the rest behind a closed disclosure that
 * counts them. With the cap or fewer, nothing is hidden.
 */
export function CappedItems({
  items,
  visible = 3,
  label,
  layout = "grid",
  className,
  name
}: {
  items: ReactNode[]
  visible?: number
  /** The plural noun for the summary: "airports", "routes". */
  label: string
  layout?: "grid" | "list"
  className?: string
  name?: string
}) {
  const head = items.slice(0, visible)
  const rest = items.slice(visible)
  const wrap = (children: ReactNode[], extra?: string) =>
    layout === "list" ? (
      <ul className={cn("divide-border divide-y", className, extra)}>
        {children}
      </ul>
    ) : (
      <div className={cn("grid gap-3 sm:grid-cols-2", className, extra)}>
        {children}
      </div>
    )
  return (
    <>
      {wrap(head)}
      {rest.length > 0 ? (
        <MoreDisclosure label={label} count={items.length} name={name}>
          {wrap(rest)}
        </MoreDisclosure>
      ) : null}
    </>
  )
}
