import Link from "next/link"
import { Check, Minus } from "lucide-react"
import type { Metadata } from "next"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { GuideTableScroll } from "@/components/guides/guide-table-scroll"
import {
  F1_CALENDAR_SOURCES,
  F1_SUPPORT_SEASONS,
  isF1SupportSeason,
  listF1SupportWeekends,
  seasonSeriesCount,
  seasonSupercupRaces,
  SUPPORT_SERIES,
  SUPPORT_SERIES_CHECKED_LABEL,
  SUPPORT_SERIES_SOURCES,
  supportWeekendDates,
  type F1SupportSeason,
  type F1SupportWeekend,
  type SupportFlag,
  type SupportSeriesInfo
} from "@/data/f1-support-series"
import { brand } from "@/config/brand"
import { pageSeo } from "@/lib/site-metadata"
import { cn } from "@/lib/utils"

const PATH = "/f1-support-races"
const DEFAULT_SEASON: F1SupportSeason = 2027

type PageProps = {
  searchParams: Promise<{ season?: string | string[] }>
}

function seasonFrom(raw: string | string[] | undefined): F1SupportSeason {
  const value = Number(Array.isArray(raw) ? raw[0] : raw)
  return isF1SupportSeason(value) ? value : DEFAULT_SEASON
}

function seasonHref(season: F1SupportSeason): string {
  return season === DEFAULT_SEASON ? PATH : `${PATH}?season=${season}`
}

export async function generateMetadata({
  searchParams
}: PageProps): Promise<Metadata> {
  const season = seasonFrom((await searchParams).season)
  const title = `F1 ${season} support races: Sprint, F2, F3, F1 Academy and Supercup by weekend | ${brand.name}`
  const description =
    season === 2027
      ? "Which 2027 F1 weekends have a Sprint, Formula 2, Formula 3, F1 Academy or Porsche Supercup. Every round, with the official calendar for each series."
      : "Which 2026 F1 weekends had a Sprint, Formula 2, Formula 3, F1 Academy or Porsche Supercup. Every round, with the official calendar for each series."
  const seo = pageSeo(seasonHref(season))
  return {
    title,
    description,
    alternates: seo.alternates,
    openGraph: {
      title,
      description,
      type: "website",
      url: seo.openGraph.url,
      images: seo.openGraph.images
    }
  }
}

function Cell({
  flag,
  extra,
  past
}: {
  flag: SupportFlag
  extra?: string
  past: boolean
}) {
  if (flag === null) {
    return <span className="text-muted-foreground">Not listed yet</span>
  }
  if (!flag) {
    return (
      <span className="text-muted-foreground inline-flex items-center gap-1.5">
        <Minus aria-hidden="true" className="size-4" />
        No
        <span className="sr-only"> (not on this weekend)</span>
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-medium">
      <Check aria-hidden="true" className="text-success size-4" />
      Yes
      {extra ? <span className="font-normal"> ({extra})</span> : null}
      <span className="sr-only">{past ? " (ran)" : " (on this weekend)"}</span>
    </span>
  )
}

function WeekendRow({
  weekend,
  past
}: {
  weekend: F1SupportWeekend
  past: boolean
}) {
  const cancelled = weekend.status === "cancelled"
  return (
    <tr className="border-border border-t align-top">
      <td className="text-muted-foreground p-3 text-sm tabular-nums">
        {weekend.round ?? "–"}
      </td>
      <th scope="row" className="p-3 text-left font-normal">
        <Link
          href={`/races/${weekend.slug}`}
          className="font-medium underline underline-offset-4"
        >
          {weekend.name}
        </Link>
        <span className="text-muted-foreground block text-sm">
          {weekend.place}
        </span>
        <span className="text-muted-foreground block text-sm">
          {supportWeekendDates(weekend)}
          {cancelled ? " (planned)" : ""}
        </span>
        {weekend.note && !cancelled ? (
          <span className="text-muted-foreground mt-1 block max-w-xs text-xs">
            {weekend.note}
          </span>
        ) : null}
      </th>
      {weekend.series ? (
        SUPPORT_SERIES.map(info => (
          <td key={info.key} className="p-3 text-sm">
            <Cell
              flag={weekend.series[info.key]}
              past={past}
              extra={
                info.key === "supercup" && weekend.supercupRaces
                  ? `${weekend.supercupRaces === 2 ? "two" : weekend.supercupRaces} races`
                  : undefined
              }
            />
          </td>
        ))
      ) : (
        <td
          colSpan={SUPPORT_SERIES.length}
          className="text-muted-foreground p-3 text-sm"
        >
          Cancelled. No support races ran.
        </td>
      )}
    </tr>
  )
}

function CountsRow({ season }: { season: F1SupportSeason }) {
  const races = seasonSupercupRaces(season)
  return (
    <tr className="border-border bg-muted/40 border-t-2 font-medium">
      <td className="p-3" />
      <th scope="row" className="p-3 text-left text-sm">
        Weekends in {season}
      </th>
      {SUPPORT_SERIES.map(info => {
        const weekends = seasonSeriesCount(season, info.key)
        return (
          <td key={info.key} className="p-3 text-sm tabular-nums">
            {weekends}
            {info.key === "supercup" && races !== weekends
              ? ` (${races} races)`
              : ""}
          </td>
        )
      })}
    </tr>
  )
}

function SourcesList({ season }: { season: F1SupportSeason }) {
  const sources = SUPPORT_SERIES_SOURCES[season]
  const entries: Array<{ label: string; url: string }> = [
    ...SUPPORT_SERIES.map((info: SupportSeriesInfo) => ({
      label: `${info.label}: ${info.publisher}`,
      url: sources[info.key]
    })),
    { label: "F1 calendar: Formula 1", url: F1_CALENDAR_SOURCES[season] }
  ]
  const seen = new Set<string>()
  return (
    <ul className="mt-3 space-y-2 text-sm">
      {entries.map(entry => {
        const repeated = seen.has(entry.url)
        seen.add(entry.url)
        return (
          <li key={entry.label}>
            <span className="font-medium">{entry.label}.</span>{" "}
            <a
              href={entry.url}
              target="_blank"
              rel="noopener noreferrer"
              className="break-words underline underline-offset-4"
            >
              {entry.url}
            </a>
            {repeated ? (
              <span className="text-muted-foreground">
                {" "}
                (same page as above)
              </span>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}

export default async function F1SupportRacesPage({ searchParams }: PageProps) {
  const season = seasonFrom((await searchParams).season)
  const weekends = listF1SupportWeekends(season)
  const held = weekends.filter(weekend => weekend.status === "scheduled")
  const cancelledCount = weekends.length - held.length
  const past = season < 2027
  const sprintWeekends = seasonSeriesCount(season, "sprint")

  return (
    <PageContainer className="py-section space-y-8">
      <PageIntro
        eyebrow="Formula 1"
        title="Which racing is on at every F1 weekend"
        lede="Check each F1 weekend for a Sprint, Formula 2, Formula 3, F1 Academy and the Porsche Supercup, and see how much racing you get for your ticket."
      />

      <nav aria-label="Season" className="flex flex-wrap gap-2">
        {F1_SUPPORT_SEASONS.slice()
          .sort((a, b) => b - a)
          .map(option => (
            <Link
              key={option}
              href={seasonHref(option)}
              aria-current={option === season ? "page" : undefined}
              className={cn(
                "min-h-11 rounded-full border px-5 py-2.5 text-sm font-medium",
                option === season
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card hover:bg-accent"
              )}
            >
              {option} season
            </Link>
          ))}
      </nav>

      <section aria-labelledby="season-heading" className="space-y-4">
        <h2 id="season-heading" className="text-h2 font-semibold">
          {season} season
          <span className="text-muted-foreground text-base font-normal">
            {" "}
            · {held.length} {past ? "rounds held" : "rounds"}
            {cancelledCount > 0 ? `, ${cancelledCount} cancelled` : ""}
          </span>
        </h2>
        <p className="text-muted-foreground max-w-reading text-sm">
          {past
            ? "What ran at each 2026 weekend. "
            : "What each series has on its calendar for each 2027 weekend. "}
          Yes means the series&rsquo; official calendar{" "}
          {past ? "listed" : "lists"} a round at that circuit in that weekend.
          Which day each series runs is not listed yet, so this page shows the
          weekend and not the day.{" "}
          {sprintWeekends > 0
            ? `${sprintWeekends} of the ${held.length} weekends ${past ? "had" : "have"} a Sprint. `
            : null}
          Checked {SUPPORT_SERIES_CHECKED_LABEL}.
        </p>

        <GuideTableScroll
          label={`${season} F1 weekends and the racing on each`}
        >
          <table className="w-full min-w-[56rem] border-collapse text-left">
            <caption className="sr-only">
              {season} F1 weekends, with a Yes or No for the Sprint, Formula 2,
              Formula 3, F1 Academy and Porsche Supercup
            </caption>
            <thead className="bg-muted/40 text-sm">
              <tr>
                <th scope="col" className="p-3 font-medium">
                  Round
                </th>
                <th scope="col" className="p-3 font-medium">
                  Race
                </th>
                {SUPPORT_SERIES.map(info => (
                  <th key={info.key} scope="col" className="p-3 font-medium">
                    {info.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weekends.map(weekend => (
                <WeekendRow key={weekend.slug} weekend={weekend} past={past} />
              ))}
              <CountsRow season={season} />
            </tbody>
          </table>
        </GuideTableScroll>
      </section>

      <section id="sources" aria-labelledby="sources-heading">
        <h2 id="sources-heading" className="text-h2 font-semibold">
          Where this comes from
        </h2>
        <p className="text-muted-foreground max-w-reading mt-2 text-sm">
          Each column comes from that series&rsquo; own official page for{" "}
          {season}. We compared them with the Formula 1 calendar on{" "}
          {SUPPORT_SERIES_CHECKED_LABEL}.
        </p>
        <SourcesList season={season} />
      </section>

      <p className="text-sm">
        Planning a day? Read{" "}
        <Link
          href="/guides/f1-which-day-to-go"
          className="underline underline-offset-4"
        >
          which day to go to an F1 race
        </Link>
        .
      </p>
    </PageContainer>
  )
}
