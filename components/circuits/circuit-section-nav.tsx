"use client"

import { useEffect, useRef, useState, type FocusEvent } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import "@/styles/circuit-hub.css"

export type CircuitSectionNavItem = {
  /** The id the link jumps to. */
  target: string
  label: string
}

/** How far below the top of the window a section counts as the current one. */
const ACTIVE_OFFSET_PX = 150

/**
 * Brings a link reached by keyboard fully into view, clear of the fade at
 * each edge. A browser leaves a link that is partly visible where it is.
 */
function revealLink(event: FocusEvent<HTMLAnchorElement>) {
  event.currentTarget.scrollIntoView({ inline: "nearest", block: "nearest" })
}

/**
 * The sticky section bar on a circuit page. Plain links to the headings, so
 * it works without JavaScript. Script only marks the section being read,
 * keeps its link in view on a phone, and shows a fade and chevron on an edge
 * that has more links to scroll to.
 */
export function CircuitSectionNav({
  items
}: {
  items: readonly CircuitSectionNavItem[]
}) {
  const [active, setActive] = useState<string | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  // Before the script measures the list, a phone assumes more links follow.
  const [more, setMore] = useState<{ start: boolean; end: boolean } | null>(
    null
  )

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    let frame = 0
    function measure() {
      frame = 0
      if (!list) return
      const start = list.scrollLeft > 4
      const end = list.scrollLeft + list.clientWidth < list.scrollWidth - 4
      setMore(previous =>
        previous && previous.start === start && previous.end === end
          ? previous
          : { start, end }
      )
    }
    function onChange() {
      if (frame === 0) frame = window.requestAnimationFrame(measure)
    }
    measure()
    list.addEventListener("scroll", onChange, { passive: true })
    window.addEventListener("resize", onChange)
    return () => {
      list.removeEventListener("scroll", onChange)
      window.removeEventListener("resize", onChange)
      if (frame !== 0) window.cancelAnimationFrame(frame)
    }
  }, [items])

  useEffect(() => {
    // In page order, so the mark never depends on the order of the links.
    const elements = items
      .map(item => document.getElementById(item.target))
      .filter((element): element is HTMLElement => element !== null)
      .sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
      )
    if (elements.length === 0) return

    let frame = 0
    function update() {
      frame = 0
      let current: string | null = null
      for (const element of elements) {
        if (element.getBoundingClientRect().top <= ACTIVE_OFFSET_PX) {
          current = element.id
        }
      }
      setActive(current)
    }
    function onScroll() {
      if (frame === 0) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (frame !== 0) window.cancelAnimationFrame(frame)
    }
  }, [items])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    if (!active) {
      if (list.scrollLeft > 0) list.scrollTo({ left: 0, behavior: "smooth" })
      return
    }
    const link = list.querySelector<HTMLElement>('a[aria-current="location"]')
    if (!link) return
    const left = link.offsetLeft - list.offsetLeft
    const right = left + link.offsetWidth
    if (left < list.scrollLeft || right > list.scrollLeft + list.clientWidth) {
      list.scrollTo({ left: Math.max(0, left - 16), behavior: "smooth" })
    }
  }, [active])

  return (
    <nav
      aria-label="On this page"
      className="ch-nav"
      data-more-start={more?.start ? "" : undefined}
      data-more-end={more ? (more.end ? "" : undefined) : "pending"}
    >
      <ul ref={listRef}>
        {items.map(item => (
          <li key={item.target}>
            <a
              href={`#${item.target}`}
              aria-current={item.target === active ? "location" : undefined}
              onFocus={revealLink}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
      <span className="ch-nav-cue" data-edge="start" aria-hidden="true">
        <ChevronLeft />
      </span>
      <span className="ch-nav-cue" data-edge="end" aria-hidden="true">
        <ChevronRight />
      </span>
    </nav>
  )
}
