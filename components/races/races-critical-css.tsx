"use client"

import { useEffect } from "react"
import { promoteRacesDeferredStylesheets } from "@/lib/races-deferred-stylesheets"

/**
 * /races defers the full Tailwind sheet (print media, then promote). The
 * links and the critical style live in the document head, not in the page
 * body: React hoists stylesheet and style tags, and a body copy was left
 * as a text/element mismatch during hydration.
 *
 * Promotion runs after mount so the SSR media=print links are not mutated
 * before hydration. On client navigation onto /races, this also attaches
 * any deferred links the current document head does not already have.
 */
export function RacesCriticalCss() {
  useEffect(() => {
    promoteRacesDeferredStylesheets()
  }, [])

  return null
}
