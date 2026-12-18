import { Metadata } from "next"
import Link from "next/link"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { HubPhotoCredit, HubPhotoImage } from "@/components/hub/hub-photo"
import { SourceLine } from "@/components/hub/season-glance"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { GuideTableScroll } from "@/components/guides/guide-table-scroll"
import { SeriesBadge } from "@/components/series/series-badge"
import { Card } from "@/components/ui/card"
import { SERIES } from "@/config/series"
import {
  SERIES_FACTS_CHECKED_ON,
  seriesSeason,
  type SeriesSeason
} from "@/data/series-season-facts"
import { homeCrumb } from "@/lib/breadcrumbs"
import { hubPhoto } from "@/lib/hub-photos"
import { checkedLabel, formatIsoRange } from "@/lib/series-season"

export const metadata: Metadata = {
  title: "Racing Series Travel Guides | PitLane Travel",
  description:
    "Travel and ticket guides for every series we cover: Formula 1, MotoGP, Formula E, IndyCar, the NASCAR Cup Series and the World Endurance Championship."
}

function countLabel(season: SeriesSeason): string {
  return `${season.count} ${season.countNoun}`
}

export default function SeriesIndexPage() {
  const series = [...SERIES].sort((a, b) => a.sortOrder - b.sortOrder)
  const rows = series.flatMap(entry => {
    const season = seriesSeason(entry.slug)
    return season ? [{ entry, season }] : []
  })

  return (
    <PageContainer className="pb-section">
      <SiteBreadcrumb
        items={[homeCrumb, { name: "Racing series", path: "/series" }]}
      />
      <PageIntro
        title="Racing series"
        lede={`Travel and ticket guides for the six series we cover. Each card shows the 2027 season as the series itself publishes it, ${checkedLabel(SERIES_FACTS_CHECKED_ON)}.`}
      />

      <div className="mt-2 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {series.map(entry => {
          const season = seriesSeason(entry.slug)
          const feature = season?.venues[0]
          const photo = feature ? hubPhoto(feature.circuitSlug) : null
          return (
            <Card
              key={entry.slug}
              className="flex flex-col overflow-hidden"
              data-series-card={entry.slug}
            >
              {photo ? (
                <div className="bg-muted aspect-[16/9] overflow-hidden">
                  <HubPhotoImage
                    photo={photo}
                    sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
                  />
                </div>
              ) : null}
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="size-3 shrink-0 rounded-full"
                    style={{ backgroundColor: entry.accentColor }}
                  />
                  <h2 className="text-foreground text-xl font-semibold">
                    {entry.name}
                  </h2>
                </div>
                <p className="text-muted-foreground text-sm font-medium">
                  {entry.seasonLabel}
                </p>
                <p className="text-muted-foreground text-sm">
                  {entry.description}
                </p>
                {season ? (
                  <dl className="grid grid-cols-3 gap-3 border-t pt-3 text-sm">
                    <div>
                      <dt className="text-muted-foreground text-small">2027</dt>
                      <dd className="text-foreground font-semibold">
                        {countLabel(season)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground text-small">
                        Opens
                      </dt>
                      <dd className="text-foreground font-semibold">
                        {formatIsoRange(
                          season.opener.start,
                          season.opener.start
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground text-small">
                        Closes
                      </dt>
                      <dd className="text-foreground font-semibold">
                        {formatIsoRange(season.finale.end, season.finale.end)}
                      </dd>
                    </div>
                  </dl>
                ) : null}
                {season ? <SourceLine season={season} /> : null}
                <Link
                  href={`/series/${entry.slug}`}
                  className="text-primary mt-auto pt-1 text-sm font-medium hover:underline"
                >
                  {entry.name} guides →
                </Link>
                {photo ? (
                  <HubPhotoCredit photo={photo} className="pt-1" />
                ) : null}
              </div>
            </Card>
          )
        })}
      </div>

      <section aria-labelledby="series-compare" className="mt-12 space-y-4">
        <h2 id="series-compare" className="text-h2 text-foreground font-bold">
          The six series side by side
        </h2>
        <div className="hidden md:block">
          <GuideTableScroll label="2027 season at a glance for each series">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">
                2027 season at a glance for each series
              </caption>
              <thead>
                <tr className="border-b">
                  <th scope="col" className="py-2 pr-4 font-semibold">
                    Series
                  </th>
                  <th scope="col" className="py-2 pr-4 font-semibold">
                    Governing body
                  </th>
                  <th scope="col" className="py-2 pr-4 font-semibold">
                    2027 season
                  </th>
                  <th scope="col" className="py-2 pr-4 font-semibold">
                    First event
                  </th>
                  <th scope="col" className="py-2 pr-4 font-semibold">
                    Last event
                  </th>
                  <th scope="col" className="py-2 font-semibold">
                    Official calendar
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ entry, season }) => (
                  <tr key={entry.slug} className="border-b align-top">
                    <th scope="row" className="py-3 pr-4 font-medium">
                      <SeriesBadge
                        label={entry.shortName}
                        accentColor={entry.accentColor}
                      />{" "}
                      <Link
                        href={`/series/${entry.slug}`}
                        className="hover:underline"
                      >
                        {entry.name}
                      </Link>
                    </th>
                    <td className="py-3 pr-4">{entry.governingBody}</td>
                    <td className="py-3 pr-4">{countLabel(season)}</td>
                    <td className="py-3 pr-4">
                      {season.opener.event},{" "}
                      {formatIsoRange(season.opener.start, season.opener.end)}
                    </td>
                    <td className="py-3 pr-4">
                      {season.finale.event},{" "}
                      {formatIsoRange(season.finale.start, season.finale.end)}
                    </td>
                    <td className="py-3">
                      <a
                        href={season.sources[0].url}
                        className="text-primary underline-offset-4 hover:underline"
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        {season.sources[0].name}
                      </a>
                      <span className="text-muted-foreground block text-xs">
                        {checkedLabel(season.checkedOn)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GuideTableScroll>
        </div>
        <p className="text-muted-foreground text-small max-w-reading">
          Formula 1, MotoGP and the WEC list rounds. NASCAR counts its points
          races, without the Clash or the All-Star Race. Formula E and IndyCar
          list races, so a Formula E double-header counts as two.
        </p>
      </section>
    </PageContainer>
  )
}
