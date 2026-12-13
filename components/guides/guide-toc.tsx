"use client"

import { ChevronDown, ListTree } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import type { GuideHeading } from "@/lib/guide-toc"
import "@/styles/guide-article.css"

/** Distance from the top of the window at which a heading counts as current. */
const ACTIVE_OFFSET_PX = 140

function TocLinks({
  headings,
  activeId,
  onNavigate
}: {
  headings: readonly GuideHeading[]
  activeId: string | null
  onNavigate?: (id: string) => void
}) {
  return (
    <ul className="guide-toc-list">
      {headings.map(heading => (
        <li key={heading.id}>
          <a
            href={`#${heading.id}`}
            data-level={heading.level}
            aria-current={heading.id === activeId ? "location" : undefined}
            onClick={() => onNavigate?.(heading.id)}
            className="guide-toc-link"
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ul>
  )
}

/**
 * Contents for a guide: a sticky list beside the article on wide screens, and
 * a compact jump menu near the top on phones. Both are plain links to the
 * headings, so they work without JavaScript. Script only marks the section
 * you are reading.
 */
export function GuideToc({ headings }: { headings: readonly GuideHeading[] }) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const detailsRef = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const elements = headings
      .map(heading => document.getElementById(heading.id))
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
  }, [headings])

  function closeJumpMenu(id: string) {
    setActiveId(id)
    detailsRef.current?.removeAttribute("open")
  }

  return (
    <>
      <details ref={detailsRef} className="guide-jump">
        <summary>
          <span className="guide-jump-label">
            <ListTree aria-hidden="true" className="guide-icon" />
            Jump to a section
          </span>
          <ChevronDown
            aria-hidden="true"
            className="guide-icon guide-jump-chevron"
          />
        </summary>
        <nav aria-label="Jump to a section" className="guide-jump-list">
          <TocLinks
            headings={headings}
            activeId={activeId}
            onNavigate={closeJumpMenu}
          />
        </nav>
      </details>

      <div className="guide-toc-aside">
        <nav aria-label="On this page" className="guide-toc">
          <p className="guide-toc-title">On this page</p>
          <TocLinks headings={headings} activeId={activeId} />
        </nav>
      </div>
    </>
  )
}
