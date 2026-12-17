import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import {
  RACE_GUIDE_EYEBROWS,
  type RaceGuideSectionId
} from "./race-guide-sections"
import "@/styles/race-guide.css"

export type RaceGuideTone = "paper" | "stone" | "ink"

/**
 * One section of the race page: its id, an eyebrow, the h2 and a lead.
 * The h2 takes focus when the jump nav lands on the section.
 */
export function RaceGuideSection({
  id,
  title,
  eyebrow,
  lead,
  tone = "paper",
  first = false,
  children,
  className
}: {
  id: RaceGuideSectionId
  title: ReactNode
  eyebrow?: string
  lead?: ReactNode
  tone?: RaceGuideTone
  first?: boolean
  children: ReactNode
  className?: string
}) {
  const headingId = `${id}-heading`
  // An eyebrow that only repeats the heading is for the eye, not the reader.
  const eyebrowText = eyebrow ?? RACE_GUIDE_EYEBROWS[id]
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      data-race-section={id}
      data-tone={tone}
      data-first={first ? "" : undefined}
      className={cn("rg-section min-w-0", className)}
    >
      <div className="rg-wrap">
        <div className="rg-section-head">
          <div>
            <p
              className="rg-eyebrow"
              aria-hidden={eyebrowText === title ? "true" : undefined}
            >
              {eyebrowText}
            </p>
            <h2 id={headingId} tabIndex={-1} className="rg-h2">
              {title}
            </h2>
          </div>
          {lead ? <div className="rg-lead">{lead}</div> : null}
        </div>
        {children}
      </div>
    </section>
  )
}

/** A section with no heading of its own: the facts row under the nav. */
export function RaceGuideBareSection({
  id,
  label,
  first = false,
  children
}: {
  id: RaceGuideSectionId
  label: string
  first?: boolean
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      data-race-section={id}
      data-tone="paper"
      data-first={first ? "" : undefined}
      className="rg-section min-w-0"
    >
      <div className="rg-wrap">
        <h2 id={`${id}-heading`} tabIndex={-1} className="sr-only">
          {label}
        </h2>
        {children}
      </div>
    </section>
  )
}
