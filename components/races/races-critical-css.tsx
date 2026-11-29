"use client"

import { useEffect } from "react"
import { racesDeferredStylesheetHrefs } from "@/lib/races-deferred-stylesheets"

/**
 * /races defers the full Tailwind sheet (print media, then promote). The
 * links and the critical style live in the document head, not in the page
 * body: React hoists stylesheet and style tags, and a body copy was left
 * as a text/element mismatch during hydration.
 *
 * This component still runs on the calendar page so a client navigation
 * onto /races can attach the deferred links if the head does not already
 * have them.
 */
export function RacesCriticalCss() {
  useEffect(() => {
    const head = document.head
    for (const href of racesDeferredStylesheetHrefs()) {
      const already = [...head.querySelectorAll("link[data-races-defer]")].some(
        link => link.getAttribute("href") === href
      )
      if (already) continue
      const link = document.createElement("link")
      link.rel = "stylesheet"
      link.href = href
      link.media = "print"
      link.setAttribute("data-races-defer", "")
      const enable = () => {
        link.media = "all"
      }
      link.addEventListener("load", () => {
        setTimeout(enable, 0)
      })
      head.appendChild(link)
      if (link.sheet) setTimeout(enable, 0)
    }
  }, [])

  return null
}
