"use client"

import { useEffect, useRef, useState } from "react"
import "@/styles/indycar-venue.css"

export type IndyCarNavItem = { id: string; label: string }

/**
 * The sticky "On this page" chips under the site header. The chip of the
 * section being read is marked with `aria-current`.
 */
export function IndyCarSecNav({ items }: { items: readonly IndyCarNavItem[] }) {
  const [active, setActive] = useState(items[0]?.id)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(
      entries => {
        const entry = entries.find(item => item.isIntersecting)
        if (entry) setActive(entry.target.id)
      },
      // A thin band just below the sticky bars decides which section is read.
      { rootMargin: "-25% 0px -70% 0px" }
    )
    for (const item of items) {
      const section = document.getElementById(item.id)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [items])

  // Keep the current chip in view without moving the page.
  useEffect(() => {
    const row = list.current
    const chip = row?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!row || !chip) return
    const left = chip.offsetLeft - row.offsetLeft
    if (
      left < row.scrollLeft ||
      left + chip.offsetWidth > row.scrollLeft + row.clientWidth
    ) {
      row.scrollLeft = left
    }
  }, [active])

  return (
    <nav
      aria-label="On this page"
      data-indycar-secnav=""
      className="bg-background/95 sticky top-[var(--site-header-height)] z-30 min-w-0 border-b backdrop-blur"
    >
      <ul
        ref={list}
        className="indycar-nav-list flex gap-1 overflow-x-auto py-1.5"
      >
        {items.map(item => (
          <li key={item.id} className="shrink-0">
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? "true" : undefined}
              onClick={() => setActive(item.id)}
              className="indycar-nav-chip inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 text-sm font-medium"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
