/**
 * Template for the 2027 IndyCar trip-cost comparison: a ranked table, a
 * separate "From Europe" row, two unranked groups, then one card per race.
 * Any section this layout does not place is still printed, at the end.
 */

import {
  GuideHeroBand,
  Inline,
  RaceCardPhoto
} from "@/components/guides/indycar-shared"
import { GuideMarkdown } from "@/components/guides/guide-markdown"
import type { GuideHeroModel } from "@/components/guides/guide-hero"
import { resolveGuideFacts } from "@/lib/guide-facts"
import type { Guide } from "@/lib/guides"
import {
  splitAtHeadings,
  splitFaq,
  splitList,
  type MarkdownSection
} from "@/lib/indycar-guide-sections"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import { CalendarDays, Check, Flag, Ticket } from "lucide-react"
import Link from "next/link"

interface RaceLinks {
  races: string[]
  circuit: string
}

/** Heading titles of the "Race by race" section, as the guide writes them. */
const RACE_CARDS: Record<string, RaceLinks> = {
  Detroit: {
    races: ["detroit-grand-prix-2027-indycar-2027"],
    circuit: "streets-of-detroit"
  },
  "Mid-Ohio": {
    races: ["indy-at-mid-ohio-2027-indycar-2027"],
    circuit: "mid-ohio-sports-car-course"
  },
  "Indianapolis road course": {
    races: ["sonsio-grand-prix-2027-indycar-2027"],
    circuit: "indianapolis-motor-speedway-road-course"
  },
  Phoenix: {
    races: ["indycar-at-phoenix-2027-indycar-2027"],
    circuit: "phoenix-raceway"
  },
  "Road America": {
    races: ["grand-prix-at-road-america-2027-indycar-2027"],
    circuit: "road-america"
  },
  Arlington: {
    races: ["grand-prix-of-arlington-2027-indycar-2027"],
    circuit: "streets-of-arlington"
  },
  Barcelona: {
    races: ["grand-prix-of-barcelona-2027-indycar-2027"],
    circuit: "circuit-de-barcelona-catalunya"
  },
  "Monterey (Laguna Seca)": {
    races: ["grand-prix-of-monterey-2027-indycar-2027"],
    circuit: "weathertech-raceway-laguna-seca"
  },
  "Indianapolis 500": {
    races: ["111th-running-of-the-indianapolis-500-2027-indycar-2027"],
    circuit: "indianapolis-motor-speedway"
  },
  "Long Beach": {
    races: ["grand-prix-of-long-beach-2027-indycar-2027"],
    circuit: "streets-of-long-beach"
  },
  Barber: {
    races: ["indy-grand-prix-at-barber-2027-indycar-2027"],
    circuit: "barber-motorsports-park"
  },
  Kansas: {
    races: ["indycar-at-kansas-speedway-2027-indycar-2027"],
    circuit: "kansas-speedway"
  },
  Gateway: {
    races: ["indy-at-world-wide-technology-raceway-2027-indycar-2027"],
    circuit: "world-wide-technology-raceway-gateway"
  },
  "St. Petersburg": {
    races: ["grand-prix-of-st-petersburg-2027-indycar-2027"],
    circuit: "streets-of-st-petersburg"
  },
  Portland: {
    races: ["grand-prix-of-portland-2027-indycar-2027"],
    circuit: "portland-international-raceway"
  },
  Markham: {
    races: ["indy-at-markham-2027-indycar-2027"],
    circuit: "streets-of-markham"
  },
  Milwaukee: {
    races: [
      "milwaukee-mile-race-1-2027-indycar-2027",
      "milwaukee-mile-race-2-2027-indycar-2027"
    ],
    circuit: "milwaukee-mile"
  }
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

function AtAGlance({ section }: { section: MarkdownSection | undefined }) {
  if (!section) return null
  const { items } = splitList(section.body)
  return (
    <section aria-labelledby={section.id} className="icg-section">
      <h2 id={section.id} className="text-h2 font-semibold">
        {section.title}
      </h2>
      <div className="icg-grid icg-grid-2">
        {items.map(item => (
          <div key={item} className="icg-card">
            <Flag aria-hidden="true" className="icg-brand size-5" />
            <p>
              <Inline>{item}</Inline>
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

function RaceCard({
  race,
  links
}: {
  race: MarkdownSection
  links: RaceLinks
}) {
  const single = links.races.length === 1
  return (
    <div className="icg-card icg-racecard">
      <RaceCardPhoto circuitSlug={links.circuit} />
      <h3 id={race.id} className="icg-cardtitle icg-racetitle">
        {single ? (
          <Link className="icg-racelink" href={`/races/${links.races[0]}`}>
            {race.title}
          </Link>
        ) : (
          <span>{race.title}</span>
        )}
      </h3>
      <GuideMarkdown source={race.body} />
      <div className="icg-ctas">
        {links.races.map((slug, index) => (
          <Link key={slug} className="icg-btn" href={`/races/${slug}`}>
            {single ? "Race page" : `Race ${index + 1} page`}
          </Link>
        ))}
        <Link className="icg-btn" href={`/circuits/${links.circuit}`}>
          Circuit guide
        </Link>
      </div>
    </div>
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
          const links = RACE_CARDS[race.title]
          if (!links) {
            return (
              <div key={race.id} className="icg-card icg-racecard">
                <h3 id={race.id} className="icg-cardtitle icg-racetitle">
                  {race.title}
                </h3>
                <GuideMarkdown source={race.body} />
              </div>
            )
          }
          return <RaceCard key={race.id} race={race} links={links} />
        })}
      </div>
    </section>
  )
}

function Faq({ section }: { section: MarkdownSection | undefined }) {
  if (!section) return null
  return (
    <section aria-labelledby={section.id} className="icg-section">
      <h2 id={section.id} className="text-h2 font-semibold">
        {section.title}
      </h2>
      <div className="icg-grid icg-grid-2">
        {splitFaq(section.body).map(item => (
          <div key={item.question} className="icg-card">
            <h3 className="icg-cardtitle">{item.question}</h3>
            <p>{item.answer}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function IndycarTripCost({
  guide,
  hero
}: {
  guide: Guide
  hero: GuideHeroModel
}) {
  const body = resolveGuideFacts(guide.body).replace(/^# .+\n+/, "")
  const { intro, sections } = splitAtHeadings(body, 2)
  const left = new Map(sections.map(section => [section.title, section]))
  const take = (title: string) => {
    const section = left.get(title)
    left.delete(title)
    return section
  }
  const glance = take("At a glance")
  const comparison = take("Comparison")
  const europe = take("From Europe")
  const unrankedComplete = take("Not ranked: Barber, Kansas and Gateway")
  const unranked2026 = take("Not ranked: official 2026 prices")
  const raceByRace = take("Race by race")
  const method = take("How we worked this out")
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
          <p className="icg-chips">
            <span className="icg-chip">
              <CalendarDays aria-hidden="true" className="size-4" />
              18 races
            </span>
            <span className="icg-chip">
              <Check aria-hidden="true" className="size-4" />
              Checked {formatIsoCalendarDay(guide.updatedAt)}
            </span>
          </p>
        </div>
      </div>

      <GuideHeroBand hero={hero} />

      <AtAGlance section={glance} />
      <Prose section={comparison} />
      <Prose section={europe} />
      <Prose section={unrankedComplete} />
      <Prose section={unranked2026} />
      <RaceByRace section={raceByRace} />
      <Prose section={method} />
      <Faq section={faq} />

      {[...left.values()].map(section => (
        <Prose key={section.id} section={section} />
      ))}
      <Prose section={sources} />
    </div>
  )
}
