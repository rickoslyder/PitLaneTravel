import type { ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import type { Source } from "@/lib/companion/provenance"
import { formatCompanionDay } from "@/lib/companion/format"
import { cn } from "@/lib/utils"

/**
 * A card of the essentials section: a closed disclosure whose summary is the
 * card's heading. The whole card stays in the server HTML for readers that do
 * not open it; the section's key-facts strip carries the headline of each one.
 */
export function CompanionCard({
  id,
  title,
  children
}: {
  id: string
  title: string
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={`${id}-heading`}
      data-companion-card={id}
      className="rc-card"
    >
      <details className="rc-acc" data-more={`companion-${id}`}>
        <summary>
          <h3 id={`${id}-heading`} className="rc-title">
            {title}
          </h3>
          <ChevronDown aria-hidden="true" />
        </summary>
        <div className="rc-acc-body">{children}</div>
      </details>
    </section>
  )
}

/** A short label such as "Not a forecast", for the state of a fact. */
export function CompanionPill({
  children,
  tone = "plain"
}: {
  children: ReactNode
  tone?: "plain" | "warn"
}) {
  return (
    <span className="rc-pill" data-tone={tone}>
      {children}
    </span>
  )
}

/** A publisher name with any ISO date in it written month first. */
export function displayPublisher(publisher: string): string {
  return publisher.replace(/\b\d{4}-\d{2}-\d{2}\b/g, formatCompanionDay)
}

/** Source links, one tap target each, named by publisher and never by bare URL. */
export function SourceLinks({ sources }: { sources: readonly Source[] }) {
  // One link per publisher: two pages from the same body read as a repeat.
  const unique = sources.filter(
    (source, index) =>
      sources.findIndex(s => s.publisher === source.publisher) === index
  )
  return (
    <>
      {unique.map(source => (
        <a
          key={source.url}
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="rc-source"
        >
          {displayPublisher(source.publisher)}
        </a>
      ))}
    </>
  )
}

/**
 * The quiet line under a card: when the facts were last checked and where they
 * come from. Dates are month first.
 */
export function Freshness({
  label = "Checked",
  day,
  sources,
  className
}: {
  label?: string
  day: string
  sources?: readonly Source[]
  className?: string
}) {
  return (
    <p className={cn("rc-fresh", className)} data-companion-freshness="">
      <span>
        {label}{" "}
        <time dateTime={day.slice(0, 10)}>{formatCompanionDay(day)}</time>
      </span>
      {sources && sources.length > 0 ? (
        <>
          <span aria-hidden="true">·</span>
          <span>{sources.length > 1 ? "Sources:" : "Source:"}</span>
          <SourceLinks sources={sources} />
        </>
      ) : null}
    </p>
  )
}
