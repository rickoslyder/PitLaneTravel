import type { ReactNode } from "react"

/**
 * A labelled, keyboard-focusable box for a table that may scroll sideways.
 * The edge fade and hint are shown from 640px, where the table is used.
 */
export function GuideTableScroll({
  label,
  children
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="my-6">
      <p className="text-muted-foreground text-small mb-2 max-[639px]:hidden">
        Scroll sideways to see every column
      </p>
      <div className="guide-tracker-scroll-frame">
        <div
          className="guide-tracker-scroll-wrap overflow-x-auto"
          role="region"
          aria-label={label}
          tabIndex={0}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
