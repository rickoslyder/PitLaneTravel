import { measured } from "@/components/units/measure"
import Link from "next/link"
import { Check, Minus } from "lucide-react"
import {
  f1SessionDays,
  f1SessionDaysLine,
  f1SupportMatrixPath,
  getF1SupportWeekend,
  SUPPORT_SERIES,
  SUPPORT_SERIES_CHECKED_LABEL,
  supportSeriesInfo,
  supportWeekendDates,
  type F1SupportSeason,
  type F1SupportWeekend,
  type ScheduledSupportWeekend,
  type SupportFlag,
  type SupportSeriesInfo,
  type SupportSeriesKey
} from "@/data/f1-support-series"
import { raceHasFinished, type FinishedRaceInput } from "@/lib/finished-race"
import { cn } from "@/lib/utils"

const HEADING_ID = "f1-support-weekend-heading"

const NOT_LISTED = "Not listed yet"

/** Words for a yes, a no and an unknown, in the tense the race page needs. */
export function supportStatusText(
  flag: SupportFlag,
  finished: boolean,
  races = 1
): string {
  if (flag === null) return NOT_LISTED
  if (!flag) return finished ? "Not on that weekend" : "Not on this weekend"
  const base = finished ? "Ran that weekend" : "On this weekend"
  return races > 1 ? `${base} (${races === 2 ? "two" : races} races)` : base
}

/** Series flags for the four support series, in display order. */
const SUPPORT_ONLY = SUPPORT_SERIES.filter(series => series.key !== "sprint")

function racesOnWeekend(
  weekend: ScheduledSupportWeekend,
  key: SupportSeriesKey
): number {
  return key === "supercup" ? (weekend.supercupRaces ?? 1) : 1
}

function listWords(items: string[]): string {
  if (items.length <= 1) return items.join("")
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`
}

/** One sentence naming what is on, as the race page opens its card. */
export function supportSummary(
  weekend: ScheduledSupportWeekend,
  finished: boolean
): string {
  const on = SUPPORT_SERIES.filter(
    series => weekend.series[series.key] === true
  ).map(series => (series.key === "sprint" ? "the Sprint" : series.label))
  if (on.length === 0) {
    return finished
      ? "Only the Grand Prix ran that weekend. No other series is on its official calendar."
      : "Only the Grand Prix is on this weekend. No other series is on its official calendar."
  }
  const lead = finished ? "Ran that weekend" : "On this weekend"
  return `${lead}: ${listWords(["the Grand Prix", ...on])}.`
}

/** Series on track, with Formula 1 counted once. The Sprint is part of F1. */
export function racingSeriesCount(weekend: ScheduledSupportWeekend): number {
  return (
    1 +
    SUPPORT_ONLY.filter(series => weekend.series[series.key] === true).length
  )
}

function StatusIcon({ flag }: { flag: SupportFlag }) {
  const Icon = flag ? Check : Minus
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-full",
        flag
          ? "bg-success text-success-foreground"
          : "bg-muted text-muted-foreground"
      )}
    >
      <Icon className="size-4" />
    </span>
  )
}

function SeriesTile({
  info,
  flag,
  finished,
  races,
  prominent = false
}: {
  info: SupportSeriesInfo
  flag: SupportFlag
  finished: boolean
  races?: number
  prominent?: boolean
}) {
  const on = flag === true
  return (
    <li
      data-series={info.key}
      data-on={flag === null ? "unknown" : String(on)}
      className={cn(
        "flex items-start gap-3 rounded-lg border p-4",
        prominent && on && "border-brand-text bg-brand-tint border-2",
        !on && "bg-card"
      )}
    >
      <StatusIcon flag={flag} />
      <div className="min-w-0">
        <p className={cn("font-semibold", prominent && "text-lg")}>
          {info.label}
        </p>
        <p
          className={cn(
            "text-sm",
            on ? "text-foreground font-medium" : "text-muted-foreground"
          )}
        >
          {supportStatusText(flag, finished, races)}
        </p>
        {on ? (
          <p className="text-muted-foreground mt-1 text-sm">
            {measured(info.summary)}
          </p>
        ) : null}
      </div>
    </li>
  )
}

function MatrixLink({ season }: { season: F1SupportSeason }) {
  return (
    <Link
      href={f1SupportMatrixPath(season)}
      className="inline-flex min-h-11 items-center underline underline-offset-4"
    >
      See every F1 weekend
    </Link>
  )
}

/**
 * Which days the series run. Formula 1 lists its own days on its race page.
 * The four support series list the weekend and not the day, so the card says
 * that, with the date it was checked and a link to each official calendar.
 */
function SessionDays({ weekend }: { weekend: ScheduledSupportWeekend }) {
  const days = f1SessionDays(weekend)
  const line = f1SessionDaysLine(weekend)
  const publishing = SUPPORT_ONLY.filter(
    series => weekend.series[series.key] === true
  )
  if (!days && publishing.length === 0) return null
  return (
    <div
      data-f1-support-days=""
      className="bg-muted/40 mt-4 space-y-2 rounded-lg p-4 text-sm"
    >
      {days ? (
        <div>
          <p>
            <span className="font-medium">
              {line ? "Formula 1 days." : "Formula 1 timetable."}
            </span>{" "}
            {line}
          </p>
          <a
            href={days.page}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            Full F1 timetable on formula1.com
          </a>
        </div>
      ) : null}
      {publishing.length > 0 ? (
        <div>
          <p className="text-muted-foreground">
            {listWords(publishing.map(series => series.label))} list the
            weekend, {supportWeekendDates(weekend)}, and not the day, on their
            official calendars as of {SUPPORT_SERIES_CHECKED_LABEL}.
          </p>
          <ul className="flex flex-wrap gap-x-5">
            {publishing.map(series => (
              <li key={series.key}>
                <a
                  href={weekend.sources[series.key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  {series.publisher}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

function UnknownCard() {
  return (
    <section
      aria-labelledby={HEADING_ID}
      data-f1-support-weekend=""
      className="bg-card mx-4 rounded-lg border p-5 sm:mx-0 sm:p-6"
    >
      <h2 id={HEADING_ID} className="text-h2 font-semibold">
        Racing this weekend
      </h2>
      <p className="text-muted-foreground mt-2 text-sm">
        Support races: {NOT_LISTED}.
      </p>
      <p className="mt-3 text-sm">
        <MatrixLink season={2027} />
      </p>
    </section>
  )
}

export type F1SupportWeekendCardProps = {
  /** The race row. The card shows on Formula 1 race pages only. */
  race: FinishedRaceInput & {
    slug?: string | null
    series?: { slug?: string | null } | null
  }
  /** Clock for "has the weekend finished". Defaults to now. */
  now?: Date
}

/**
 * "Racing this weekend": the Grand Prix, the Sprint and the four support
 * series, each marked on or not on the weekend. Server-rendered.
 */
export function F1SupportWeekendCard({
  race,
  now = new Date()
}: F1SupportWeekendCardProps) {
  if (race.series?.slug !== "f1") return null
  if (race.status === "cancelled") return null

  const weekend: F1SupportWeekend | null = getF1SupportWeekend(race.slug)
  if (!weekend) return <UnknownCard />
  if (weekend.status === "cancelled") return null

  const finished = raceHasFinished(race, now)
  const sprint = supportSeriesInfo("sprint")
  const seriesCount = racingSeriesCount(weekend)
  const heading = finished ? "What ran that weekend" : "Racing this weekend"

  return (
    <section
      aria-labelledby={HEADING_ID}
      data-f1-support-weekend=""
      data-sprint={String(weekend.series.sprint === true)}
      className="bg-card mx-4 rounded-lg border p-5 sm:mx-0 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={HEADING_ID} className="text-h2 font-semibold">
          {heading}
        </h2>
        <p className="text-sm font-medium">
          {seriesCount} series {finished ? "raced" : "racing"}
        </p>
      </div>
      <p className="text-muted-foreground mt-2 text-sm">
        {supportSummary(weekend, finished)}
      </p>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        <li
          data-series="grand-prix"
          data-on="true"
          className="bg-card flex items-start gap-3 rounded-lg border p-4"
        >
          <StatusIcon flag />
          <div className="min-w-0">
            <p className="font-semibold">Formula 1 Grand Prix</p>
            <p className="text-foreground text-sm font-medium">
              {supportStatusText(true, finished)}
            </p>
          </div>
        </li>
        <SeriesTile
          info={sprint}
          flag={weekend.series.sprint}
          finished={finished}
          prominent
        />
      </ul>

      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SUPPORT_ONLY.map(info => (
          <SeriesTile
            key={info.key}
            info={info}
            flag={weekend.series[info.key]}
            finished={finished}
            races={racesOnWeekend(weekend, info.key)}
          />
        ))}
      </ul>

      {weekend.note ? (
        <p className="text-muted-foreground mt-4 text-sm">
          {measured(weekend.note)}
        </p>
      ) : null}

      {finished ? null : <SessionDays weekend={weekend} />}

      <p className="text-muted-foreground mt-4 text-sm">
        Checked {SUPPORT_SERIES_CHECKED_LABEL} against each series&rsquo;
        official calendar.
      </p>
      <p className="text-sm">
        <MatrixLink season={weekend.season} />
      </p>
    </section>
  )
}
