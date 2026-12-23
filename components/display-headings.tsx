import "@/styles/display-headings.css"
import { raceDisplayFont } from "@/lib/race-display-font"
import type { ReactNode } from "react"

/**
 * Loads the Archivo heading face and switches the H1 and H2 inside to it (see
 * styles/display-headings.css). It adds no box of its own: `contents` keeps the
 * page layout as it was, so a page can sit inside it without any change.
 */
export function DisplayHeadings({ children }: { children: ReactNode }) {
  return (
    <div className={`${raceDisplayFont.variable} display-headings contents`}>
      {children}
    </div>
  )
}
