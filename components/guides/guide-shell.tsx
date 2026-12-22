import { format, parseISO } from "date-fns"
import type { ReactNode } from "react"
import {
  GuideHeroVisual,
  type GuideHeroModel
} from "@/components/guides/guide-hero"
import { GuideToc } from "@/components/guides/guide-toc"
import type { GuideFact } from "@/lib/guide-presentation"
import type { GuideHeading } from "@/lib/guide-toc"
import "@/styles/guide-article.css"

/** A contents list is only worth its space when there is something to jump to. */
export const MIN_TOC_HEADINGS = 3

function longDate(isoDate: string): string {
  return format(parseISO(isoDate), "MMMM d, yyyy")
}

function FactStrip({ facts }: { facts: readonly GuideFact[] }) {
  return (
    <dl aria-label="At a glance" className="guide-facts">
      {facts.map(fact => (
        <div key={fact.label} className="guide-fact">
          <dt>{fact.label}</dt>
          <dd className="guide-fact-value">{fact.value}</dd>
          {fact.note ? <dd className="guide-fact-note">{fact.note}</dd> : null}
        </div>
      ))}
    </dl>
  )
}

/**
 * The shared guide page frame: a full-width title block with the guide's
 * hero image slot, optional at-a-glance facts, then a sticky contents list
 * beside an article that uses the rest of the page width. Prose keeps a
 * readable line length inside it; tables, cards and charts run the full width
 * of the article.
 *
 * `hero` is required. It is the venue's credited photograph, a grid of venue
 * cards, or the hero figure the article draws for itself.
 */
export function GuideShell({
  title,
  publishedAt,
  updatedAt,
  readingMinutes,
  headings,
  facts,
  hero,
  children
}: {
  title: string
  publishedAt: string
  updatedAt: string
  readingMinutes?: number
  headings: readonly GuideHeading[]
  facts?: readonly GuideFact[]
  hero: GuideHeroModel
  children: ReactNode
}) {
  const showToc = headings.length >= MIN_TOC_HEADINGS
  const hasFacts = facts !== undefined && facts.length > 0
  return (
    <div>
      <header className="guide-hero" data-hero={hero.kind}>
        <div className="guide-hero-bar" aria-hidden="true" />
        <div className="guide-hero-main">
          <div className="guide-hero-body guide-hero-intro">
            <p className="guide-kicker">Guide</p>
            <h1 className="text-h1 text-foreground guide-title font-bold">
              {title}
            </h1>
            <p className="guide-meta">
              <time dateTime={publishedAt}>{longDate(publishedAt)}</time>
              {updatedAt !== publishedAt ? (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>
                    Updated{" "}
                    <time dateTime={updatedAt}>{longDate(updatedAt)}</time>
                  </span>
                </>
              ) : null}
              {readingMinutes ? (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>{readingMinutes} min read</span>
                </>
              ) : null}
            </p>
          </div>
          {hero.kind === "venues" ? (
            <div className="guide-hero-body guide-hero-visual">
              <GuideHeroVisual hero={hero} />
            </div>
          ) : (
            <GuideHeroVisual hero={hero} />
          )}
        </div>
        {hasFacts ? (
          <div className="guide-hero-body guide-hero-facts">
            <FactStrip facts={facts} />
          </div>
        ) : null}
      </header>

      <div className="guide-layout" data-toc={showToc ? "" : undefined}>
        {showToc ? <GuideToc headings={headings} /> : null}
        <div className="guide-article">{children}</div>
      </div>
    </div>
  )
}
