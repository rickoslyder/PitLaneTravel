/**
 * Template for the 2027 IndyCar on-sale tracker: summary, season line and
 * sortable list from the tracker data, then the guide file's own sections.
 */

import {
  GuideHeroBand,
  Inline,
  RaceCardPhoto
} from "@/components/guides/indycar-shared"
import { GuideMarkdown } from "@/components/guides/guide-markdown"
import type { GuideHeroModel } from "@/components/guides/guide-hero"
import { StatusChip } from "@/components/guides/indycar-status"
import { IndycarTrackerTable } from "@/components/guides/indycar-tracker-table"
import {
  INDYCAR_2027_TRACKER,
  INDYCAR_TRACKER_CHECKED_ON
} from "@/data/guides/indycar-2027-ticket-tracker"
import type { Guide } from "@/lib/guides"
import {
  splitAtHeadings,
  splitFaq,
  type MarkdownSection
} from "@/lib/indycar-guide-sections"
import {
  seasonPosition,
  trackerRaceDay,
  trackerStatusCounts
} from "@/lib/indycar-tracker"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import { Check, Ticket } from "lucide-react"
import Link from "next/link"

const MONTHS = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"]

function Summary() {
  const counts = trackerStatusCounts(INDYCAR_2027_TRACKER)
  const total = INDYCAR_2027_TRACKER.length
  return (
    <div className="icg-card">
      <p className="text-sm font-semibold">{total} races</p>
      <div className="icg-sumbar" aria-hidden="true">
        {counts.map(({ status, count }) => (
          <span
            key={status}
            data-status={status}
            style={{ width: `${(count / total) * 100}%` }}
          />
        ))}
      </div>
      <ul className="icg-sumlist">
        {counts.map(({ status, count }) => (
          <li key={status}>
            <StatusChip status={status} />
            <strong>{count}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

function SeasonLine() {
  return (
    <section aria-labelledby="season-at-a-glance" className="icg-section">
      <h2 id="season-at-a-glance" className="text-h2 font-semibold">
        Season at a glance
      </h2>
      <div className="icg-card">
        <div className="icg-season">
          <div className="icg-months" aria-hidden="true">
            {MONTHS.map((month, index) => (
              <span
                key={month}
                style={{
                  left: `${seasonPosition(`2027-${String(index + 3).padStart(2, "0")}-01`)}%`
                }}
              >
                {month}
              </span>
            ))}
          </div>
          <ol className="icg-markers">
            {INDYCAR_2027_TRACKER.map((row, index) => (
              <li
                key={row.round}
                style={{
                  left: `${seasonPosition(row.raceDay)}%`,
                  ["--row" as string]: index % 3
                }}
              >
                <span className="sr-only">
                  {row.name}, race {trackerRaceDay(row.raceDay)}:{" "}
                </span>
                <StatusChip status={row.status} iconOnly />
              </li>
            ))}
          </ol>
        </div>
        <p className="text-muted-foreground text-sm">
          Each marker is one race, placed on its race day.
        </p>
      </div>
    </section>
  )
}

function Prose({ section }: { section: MarkdownSection | undefined }) {
  if (!section) return null
  return (
    <section aria-labelledby={section.id} className="icg-section">
      <h2 id={section.id} className="text-h2 font-semibold">
        {section.title}
      </h2>
      <div className="icg-card">
        <GuideMarkdown source={section.body} />
      </div>
    </section>
  )
}

function RaceByRace({ section }: { section: MarkdownSection | undefined }) {
  if (!section) return null
  const { sections: races } = splitAtHeadings(section.body, 3)
  return (
    <section aria-labelledby={section.id} className="icg-section">
      <h2 id={section.id} className="text-h2 font-semibold">
        {section.title}
      </h2>
      <div className="icg-grid icg-grid-2">
        {races.map(race => {
          const round = Number.parseInt(race.title, 10)
          const row = INDYCAR_2027_TRACKER.find(item => item.round === round)
          return (
            <div key={race.id} className="icg-card icg-racecard">
              {row ? <RaceCardPhoto circuitSlug={row.circuitSlug} /> : null}
              {row ? <StatusChip status={row.status} /> : null}
              <h3 id={race.id} className="icg-cardtitle icg-racetitle">
                <Inline>{race.heading.replace(/^(\d+)\./, "$1\\.")}</Inline>
              </h3>
              <GuideMarkdown source={race.body} />
              {row ? (
                <p className="text-sm">
                  <Link
                    className="icg-textlink"
                    href={`/races/${row.raceSlug}`}
                  >
                    {row.name} 2027 race page
                  </Link>
                </p>
              ) : null}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function IndycarOnSaleTracker({
  guide,
  hero
}: {
  guide: Guide
  hero: GuideHeroModel
}) {
  const { intro, sections } = splitAtHeadings(
    guide.body.replace(/^# .+\n+/, ""),
    2
  )
  const left = new Map(sections.map(section => [section.title, section]))
  const take = (title: string) => {
    const section = left.get(title)
    left.delete(title)
    return section
  }
  const glance = take("At a glance")
  const reading = take("How to read the tracker")
  // The table below carries these rows, from the same checked data.
  const all = take(`All ${INDYCAR_2027_TRACKER.length} races`)
  const byRace = take("Race by race")
  const dates = take("Dates to watch")
  const faq = take("FAQ")
  const sources = take("Sources")

  return (
    <div className="icg">
      <div className="icg-trackerhead">
        <div>
          <p className="icg-eyebrow">
            <Ticket aria-hidden="true" className="size-4" />
            IndyCar 2027
          </p>
          <h1 className="text-h1 mt-2 font-bold">{guide.headline}</h1>
          <div className="icg-lead">
            <GuideMarkdown source={intro} />
          </div>
          <p className="text-muted-foreground flex items-start gap-1.5 text-sm">
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Last checked {formatIsoCalendarDay(INDYCAR_TRACKER_CHECKED_ON)}, on
            each official seller&apos;s site
          </p>
        </div>
        <Summary />
      </div>

      <GuideHeroBand hero={hero} />

      <SeasonLine />

      {all ? (
        <section aria-labelledby={all.id} className="icg-section">
          <h2 id={all.id} className="text-h2 font-semibold">
            {all.title}
          </h2>
          <IndycarTrackerTable rows={INDYCAR_2027_TRACKER} />
          <p className="text-muted-foreground text-sm">
            Currencies are not converted, so sorting by price compares face
            values only.
          </p>
        </section>
      ) : null}

      <Prose section={glance} />
      <Prose section={reading} />
      <RaceByRace section={byRace} />
      <Prose section={dates} />

      {faq ? (
        <section aria-labelledby={faq.id} className="icg-section">
          <h2 id={faq.id} className="text-h2 font-semibold">
            {faq.title}
          </h2>
          <div className="icg-grid icg-grid-2">
            {splitFaq(faq.body).map(item => (
              <div key={item.question} className="icg-card">
                <h3 className="icg-cardtitle">{item.question}</h3>
                <p>{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {[...left.values()].map(section => (
        <Prose key={section.id} section={section} />
      ))}
      <Prose section={sources} />
    </div>
  )
}
