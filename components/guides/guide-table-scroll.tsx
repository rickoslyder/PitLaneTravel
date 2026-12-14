"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { tableOverflowState } from "@/lib/guide-table-scroll"
import "@/styles/guide-tracker.css"

/**
 * A labelled, keyboard-focusable box for a table that may scroll sideways.
 * The hint and edge fade appear only while the table actually overflows,
 * at every width, and the fade clears at the end of the scroll.
 */
export function GuideTableScroll({
  label,
  children,
  wrapClassName
}: {
  label: string
  children: ReactNode
  /** Extra classes for the scrolling box, such as a maximum height. */
  wrapClassName?: string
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
          className={`guide-tracker-scroll-wrap overflow-x-auto${wrapClassName ? ` ${wrapClassName}` : ""}`}
          role={overflows ? "region" : undefined}
          aria-label={label}
          tabIndex={overflows ? 0 : undefined}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
