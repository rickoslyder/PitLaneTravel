"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { tableOverflowState } from "@/lib/guide-table-scroll"
import "@/styles/history-table-scroll.css"

/**
 * Wraps a race history table in a sideways scroll box. When the table is
 * wider than the column (for example on a 390px phone), the box scrolls
 * instead of the table being clipped by the page's overflow-x: clip.
 * The box only becomes a labelled, keyboard-focusable region while the
 * table actually overflows, so narrow tables add no extra Tab stop.
 */
export function HistoryTableScroll({
  label,
  children
}: {
  label: string
  children: ReactNode
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [overflows, setOverflows] = useState(false)

  const update = useCallback(() => {
    const el = wrapRef.current
    if (!el) return
    setOverflows(
      tableOverflowState(el.scrollWidth, el.clientWidth, el.scrollLeft)
        .overflows
    )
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
    window.addEventListener("resize", update)
    document.fonts?.ready.then(update)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", update)
    }
  }, [update])

  return (
    <div
      ref={wrapRef}
      className="history-table-scroll"
      data-overflow={overflows ? "true" : "false"}
      role={overflows ? "region" : undefined}
      aria-label={overflows ? label : undefined}
      tabIndex={overflows ? 0 : undefined}
    >
      {children}
    </div>
  )
}
