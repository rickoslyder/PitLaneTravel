import { Metadata } from "next"
import Link from "next/link"
import { getRacesAction } from "@/actions/db/races-actions"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { ToolCard } from "@/components/hub/tool-card"
import { RaceCompare } from "@/components/races/race-compare"
import { RaceTrail } from "@/components/races/race-trail"
import { requireLoaded } from "@/lib/data-loader-error"
import { SERIES } from "@/config/series"
import { seriesSeason } from "@/data/series-season-facts"
import { hubPhoto } from "@/lib/hub-photos"
import { COMPARE_MAX, COMPARE_ROW_LABELS } from "@/lib/race-compare-rows"
import { raceCompareTrail } from "@/lib/race-trail"

/**
 * With no races picked the page is an empty tool, so search engines are asked
 * not to index it. Links on it are still followed.
 */
export const revalidate = 3600

export const metadata: Metadata = {
  title: "Compare Race Weekends | PitLane Travel",
  description:
    "Compare race weekends side by side — dates, circuits, countries and series — to decide which trip to book across F1, MotoGP, Formula E, IndyCar, NASCAR Cup Series and WEC.",
  robots: { index: false, follow: true }
}

const ROW_NOTES: Readonly<Record<(typeof COMPARE_ROW_LABELS)[number], string>> =
  {
    Series: "Which championship the race belongs to.",
    Date: "The race date, in the circuit's own time zone.",
    Circuit: "The name of the track the race is held at.",
    Location: "The town or city, then the country.",
    Round:
      "The round number in that series' season, or a dash for a cancelled race.",
    "Sprint weekend": "Yes or no: whether it is a sprint weekend.",
    Status: "Where the race stands on the calendar."
  }

export default async function CompareRacesPage() {
  const races = requireLoaded(
    "getRacesAction",
    await getRacesAction({ excludeCancelled: true })
  )
  const series = [...SERIES].sort((a, b) => a.sortOrder - b.sortOrder)

  return (
    <PageContainer className="pb-section space-y-8">
      <RaceTrail items={raceCompareTrail} />
      <PageIntro
        title="Compare Race Weekends"
        lede={`Pick two or three races to compare side by side and decide where to go. The table holds up to ${COMPARE_MAX} races and shows ${COMPARE_ROW_LABELS.length} facts for each.`}
      />

      <RaceCompare races={races} />

      <section aria-labelledby="compare-rows" className="space-y-4">
        <h2 id="compare-rows" className="text-h2 text-foreground font-bold">
          What the table compares
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COMPARE_ROW_LABELS.map(label => (
            <div key={label} className="bg-card rounded-xl border p-4">
              <dt className="text-foreground font-semibold">{label}</dt>
              <dd className="text-muted-foreground mt-1 text-sm">
                {ROW_NOTES[label]}
              </dd>
            </div>
          ))}
          <div className="bg-muted rounded-xl border border-dashed p-4">
            <dt className="text-foreground font-semibold">
              Tickets and travel
            </dt>
            <dd className="text-muted-foreground mt-1 text-sm">
              Ticket status, seats and getting there are on each race and
              circuit page. Open the ones you are weighing up.
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="compare-series" className="space-y-4">
        <h2 id="compare-series" className="text-h2 text-foreground font-bold">
          Start from a series
        </h2>
        <p className="text-muted-foreground max-w-reading">
          Each series page lists its 2027 season, the venues and the upcoming
          races, so you can pick what to compare.
        </p>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {series.map(entry => {
            const season = seriesSeason(entry.slug)
            const feature = season?.venues[0]
            const photo = feature ? hubPhoto(feature.circuitSlug) : null
            return (
              <li key={entry.slug}>
                <ToolCard
                  href={`/series/${entry.slug}`}
                  title={entry.name}
                  description={entry.description}
                  detail={
                    season
                      ? [`${season.count} ${season.countNoun} in 2027`]
                      : undefined
                  }
                  photo={
                    photo && feature ? { ...photo, venue: feature.venue } : null
                  }
                />
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="compare-help" className="space-y-3">
        <h2 id="compare-help" className="text-h2 text-foreground font-bold">
          Not sure which races to compare?
        </h2>
        <ul className="grid gap-4 md:grid-cols-2">
          <li className="bg-card rounded-xl border p-5">
            <h3 className="text-foreground font-semibold">
              <Link
                href="/guides/which-race-first-2027"
                className="hover:underline"
              >
                Your first race
              </Link>
            </h3>
            <p className="text-muted-foreground mt-1 text-sm">
              A guide to choosing between F1, MotoGP, Le Mans, Formula E and the
              Indy 500.
            </p>
          </li>
          <li className="bg-card rounded-xl border p-5">
            <h3 className="text-foreground font-semibold">
              <Link
                href="/guides/two-races-one-trip-2027"
                className="hover:underline"
              >
                Two races, one trip
              </Link>
            </h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Cross-series pairings that fit into a single trip in 2027.
            </p>
          </li>
        </ul>
      </section>
    </PageContainer>
  )
}
