"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"

/**
 * Whether a scroll box overflows, and whether the fade should clear.
 * A 1px tolerance covers sub-pixel rounding.
 */
export function tableOverflowState(
  scrollWidth: number,
  clientWidth: number,
  scrollLeft: number
): { overflows: boolean; atEnd: boolean } {
  const overflows = scrollWidth > clientWidth + 1
  const atEnd = !overflows || scrollLeft + clientWidth >= scrollWidth - 1
  return { overflows, atEnd }
}

/**
 * Builds a unique region name from the page label and the heading
 * above the table, e.g. "Two races in one trip: dates and sources".
 */
export function regionLabelForTable(
  pageLabel: string,
  heading?: string
): string {
  if (!heading) return pageLabel
  let suffix = heading.replace(/^The quick answer:\s*/i, "").trim()
  suffix = suffix.replace(/\s*\(checked\s+[^)]+\)\s*$/i, "").trim()
  if (/^key dates and official sources$/i.test(suffix)) {
    suffix = "dates and sources"
  }
  if (suffix.toLowerCase() === pageLabel.toLowerCase()) return pageLabel
  return `${pageLabel}: ${suffix}`
}

/**
 * A labelled, keyboard-focusable box for a table that may scroll sideways.
 * The hint and edge fade appear only while the table actually overflows,
 * at every width, and the fade clears at the end of the scroll.
 */
export function GuideTableScroll({
  label,
  children
}: {
  label: string
  children: ReactNode
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [overflows, setOverflows] = useState(false)
  const [atEnd, setAtEnd] = useState(true)

  const update = useCallback(() => {
    const el = wrapRef.current
    if (!el) return
    const next = tableOverflowState(
      el.scrollWidth,
      el.clientWidth,
      el.scrollLeft
    )
    setOverflows(next.overflows)
    setAtEnd(next.atEnd)
  }, [])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    for (const child of el.children) {
      ro.observe(child)
    }
    el.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    const fonts = document.fonts
    fonts?.ready.then(update)
    return () => {
      ro.disconnect()
      el.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [update])

  return (
    <div className="my-6">
      {overflows ? (
        <p className="text-muted-foreground text-small mb-2">
          Scroll sideways to see every column
        </p>
      ) : null}
      <div
        className="guide-tracker-scroll-frame"
        data-overflow={overflows ? "true" : "false"}
        data-at-end={atEnd ? "true" : "false"}
      >
        <div
          ref={wrapRef}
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
