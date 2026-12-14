"use client"

import { useEffect, useRef, useState } from "react"
import "@/styles/circuit-hub.css"

export type CircuitSectionNavItem = {
  /** The id the link jumps to. */
  target: string
  label: string
}

/** How far below the top of the window a section counts as the current one. */
const ACTIVE_OFFSET_PX = 150

/**
 * The sticky section bar on a circuit page. Plain links to the headings, so
 * it works without JavaScript. Script only marks the section being read and
 * keeps its link in view on a phone.
 */
export function CircuitSectionNav({
  items
}: {
  items: readonly CircuitSectionNavItem[]
}) {
  const [active, setActive] = useState<string | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const elements = items
      .map(item => document.getElementById(item.target))
      .filter((element): element is HTMLElement => element !== null)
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
    <nav aria-label="On this page" className="ch-nav">
      <ul ref={listRef}>
        {items.map(item => (
          <li key={item.target}>
            <a
              href={`#${item.target}`}
              aria-current={item.target === active ? "location" : undefined}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
