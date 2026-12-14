import Link from "next/link"
import { Check, Minus } from "lucide-react"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { GuideTableScroll } from "@/components/guides/guide-table-scroll"
import {
  F1_CALENDAR_SOURCES,
  F1_SUPPORT_SEASONS,
  f1SessionDaysLine,
  f1SupportMatrixPath,
  listF1SupportWeekends,
  seasonSeriesCount,
  seasonSupercupRaces,
  SUPPORT_SERIES,
  SUPPORT_SERIES_CHECKED_LABEL,
  SUPPORT_SERIES_MORE_SOURCES,
  SUPPORT_SERIES_SEASON_NOTES,
  SUPPORT_SERIES_SOURCES,
  supportSourceName,
  supportWeekendDates,
  type F1SupportSeason,
  type F1SupportWeekend,
  type SupportFlag
} from "@/data/f1-support-series"
import { cn } from "@/lib/utils"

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
        <span className="sr-only">
          {past ? " (not on that weekend)" : " (not on this weekend)"}
        </span>
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-medium">
      <Check aria-hidden="true" className="text-success size-4" />
      Yes
      {extra ? <span className="font-normal"> ({extra})</span> : null}
      <span className="sr-only">
        {past ? " (ran that weekend)" : " (on this weekend)"}
      </span>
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
  const daysLine = past ? null : f1SessionDaysLine(weekend)
  return (
    <tr className="align-top">
      <td className="border-border text-muted-foreground border-t p-3 text-sm tabular-nums">
        {weekend.round ?? "–"}
      </td>
      <th
        scope="row"
        data-sticky-column=""
        className="bg-card border-border sticky left-0 z-10 border-r border-t p-3 text-left font-normal"
      >
        <Link
          href={`/races/${weekend.slug}`}
          className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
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
        {daysLine ? (
          <span
            data-session-days=""
            className="text-muted-foreground block text-sm"
          >
            {daysLine}
          </span>
        ) : null}
        {weekend.note && !cancelled ? (
          <span className="text-muted-foreground mt-1 block max-w-xs text-xs">
            {weekend.note}
          </span>
        ) : null}
      </th>
      {weekend.series ? (
        SUPPORT_SERIES.map(info => (
          <td key={info.key} className="border-border border-t p-3 text-sm">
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
          className="border-border text-muted-foreground border-t p-3 text-sm"
        >
          Race cancelled. This race did not take place.
        </td>
      )}
    </tr>
  )
}

function CountsRow({ season }: { season: F1SupportSeason }) {
  const races = seasonSupercupRaces(season)
  return (
    <tr className="font-medium">
      <th
        scope="row"
        colSpan={2}
        data-sticky-column=""
        className="bg-muted border-border sticky left-0 z-10 border-r border-t-2 p-3 text-left text-sm"
      >
        Weekends in {season}
      </th>
      {SUPPORT_SERIES.map(info => {
        const weekends = seasonSeriesCount(season, info.key)
        return (
          <td
            key={info.key}
            className="bg-muted border-border border-t-2 p-3 text-sm tabular-nums"
          >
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
  const more = SUPPORT_SERIES_MORE_SOURCES[season]
  const entries: Array<{ label: string; url: string }> = [
    ...SUPPORT_SERIES.flatMap(info => [
      { label: info.label, url: sources[info.key] },
      ...(more[info.key] ?? []).map(extra => ({
        label: info.label,
        url: extra.url
      }))
    ]),
    { label: "F1 calendar", url: F1_CALENDAR_SOURCES[season] }
  ]
  const seen = new Set<string>()
  return (
    <ul className="mt-3 space-y-2 text-sm">
      {entries.map(entry => {
        const repeated = seen.has(entry.url)
        seen.add(entry.url)
        return (
          <li key={`${entry.label}-${entry.url}`}>
            <span className="font-medium">{entry.label}.</span>{" "}
            <a
              href={entry.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              {supportSourceName(entry.url)}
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

export function F1SupportMatrix({ season }: { season: F1SupportSeason }) {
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
              href={f1SupportMatrixPath(option)}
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
            {cancelledCount > 0 ? `, ${cancelledCount} races cancelled` : ""}
          </span>
        </h2>
        <p className="text-muted-foreground max-w-reading text-sm">
          {past
            ? "Yes means the series raced at that circuit that weekend, on its official calendar. "
            : "Yes means the series has a round at that circuit that weekend, on its official calendar. "}
          {sprintWeekends > 0
            ? `${sprintWeekends} of the ${held.length} weekends ${past ? "had" : "have"} a Sprint. `
            : null}
          {past ? (
            `Checked ${SUPPORT_SERIES_CHECKED_LABEL}.`
          ) : (
            <>
              Formula 1 lists the Sprint and Grand Prix days, shown under each
              race. Formula 2, Formula 3, F1 Academy and the Porsche Supercup
              list the weekend and not the day on their official calendars, as
              of {SUPPORT_SERIES_CHECKED_LABEL}. See{" "}
              <a href="#sources" className="underline underline-offset-4">
                the official pages
              </a>
              .
            </>
          )}
        </p>
        {SUPPORT_SERIES_SEASON_NOTES[season].map(note => (
          <p key={note.text} className="max-w-reading text-sm font-medium">
            {note.text}
          </p>
        ))}

        <GuideTableScroll
          label={`${season} F1 weekends and the racing on each`}
          wrapClassName="max-h-[75vh] overflow-y-auto"
        >
          <table className="w-full min-w-[56rem] border-separate border-spacing-0 text-left">
            <caption className="sr-only">
              {season} F1 weekends, with a Yes or No for the Sprint, Formula 2,
              Formula 3, F1 Academy and Porsche Supercup
            </caption>
            <thead className="text-sm">
              <tr>
                <th
                  scope="col"
                  className="bg-muted sticky top-0 z-20 p-3 font-medium"
                >
                  Round
                </th>
                <th
                  scope="col"
                  data-sticky-column=""
                  className="bg-muted border-border sticky left-0 top-0 z-30 border-r p-3 font-medium"
                >
                  Race
                </th>
                {SUPPORT_SERIES.map(info => (
                  <th
                    key={info.key}
                    scope="col"
                    className="bg-muted sticky top-0 z-20 p-3 font-medium"
                  >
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
