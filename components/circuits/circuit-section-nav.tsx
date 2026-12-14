"use client"

import { useEffect, useState } from "react"

export interface CircuitSectionNavItem {
  id: string
  label: string
}

const ACTIVE_OFFSET_PX = 160

/**
 * Sticky horizontal jump-link bar for circuit pages.
 * Renders plain anchor links on the server so it works without JavaScript;
 * on the client it marks the section currently in view.
 */
export function CircuitSectionNav({
  items,
  includeIndyCar = false
}: {
  items: readonly CircuitSectionNavItem[]
  includeIndyCar?: boolean
}) {
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    const ids = [
      ...items.map(item => item.id),
      ...(includeIndyCar ? ["indycar"] : [])
    ]
    const elements = ids
      .map(id => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)
    if (elements.length === 0) return

    let frame = 0
    function update() {
      frame = 0
      let current: string | null = null
      for (const element of elements) {
        if (element.getBoundingClientRect().top <= ACTIVE_OFFSET_PX) {
          current = element.id
        } else {
          break
        }
      }
      setActiveId(current)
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
  }, [items, includeIndyCar])

  if (items.length === 0 && !includeIndyCar) return null

  return (
    <div className="ch-sticky-nav-wrap">
      <nav aria-label="On this page" className="mx-auto max-w-screen-xl">
        <ul className="ch-nav-list">
          {items.map(item => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={activeId === item.id ? "location" : undefined}
                onClick={() => setActiveId(item.id)}
                className="ch-nav-link"
              >
                {item.label}
              </a>
            </li>
          ))}
          {includeIndyCar ? (
            <li>
              <a
                href="#indycar"
                aria-current={activeId === "indycar" ? "location" : undefined}
                onClick={() => setActiveId("indycar")}
                className="ch-nav-link"
              >
                IndyCar
              </a>
            </li>
          ) : null}
        </ul>
      </nav>
    </div>
  )
}
