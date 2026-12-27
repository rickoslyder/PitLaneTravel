import "@/styles/display-headings.css"
import type { ReactNode } from "react"

/**
 * Switches the H1 and H2 inside to the Archivo heading face (see
 * styles/display-headings.css). The font itself is loaded by the route
 * layouts, which put `raceDisplayFont.variable` on an ancestor. This adds no
 * box of its own: `contents` keeps the page layout as it was, so a page can sit
 * inside it without any change.
 */
export function DisplayHeadings({ children }: { children: ReactNode }) {
  return <div className="display-headings contents">{children}</div>
}
