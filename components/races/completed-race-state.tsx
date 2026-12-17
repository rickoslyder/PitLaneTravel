import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { completedRaceNextLink, RESULT_NOT_LISTED } from "@/lib/completed-race"
import type { FinishedRaceFollowOn } from "@/lib/finished-race-next-edition"
import { seriesDisplayName, type SeriesDisplayInput } from "@/lib/series"
import {
  PROVISIONAL_RESULT_NOTE,
  raceResultFor,
  type CancelledRaceResultRecord,
  type RacePodiumEntry,
  type RaceResultRecord
} from "@/data/race-results"

const SECTION_CLASS = "max-w-page px-gutter mx-auto w-full min-w-0 pt-8"
const CARD_CLASS = "bg-card rounded-lg border p-5 sm:p-6"
const TH_CLASS = "text-muted-foreground border-b py-2 pr-4 font-medium"
const TD_CLASS = "border-b py-2 pr-4 last:border-0"

function sourceLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^(www|resources)\./, "")
  } catch {
    return "the official results page"
  }
}

function PodiumTable({ podium }: { podium: readonly RacePodiumEntry[] }) {
  const hasClass = podium.some(entry => entry.classLabel)
  const hasTime = podium.some(entry => entry.timeOrGap)
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr>
            <th scope="col" className={TH_CLASS}>
              Pos.
            </th>
            {hasClass ? (
              <th scope="col" className={TH_CLASS}>
                Class
              </th>
            ) : null}
            <th scope="col" className={TH_CLASS}>
              Name
            </th>
            <th scope="col" className={TH_CLASS}>
              Team
            </th>
            {hasTime ? (
              <th scope="col" className={TH_CLASS}>
                Time or gap
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {podium.map(entry => (
            <tr key={`${entry.classLabel ?? ""}:${entry.position}`}>
              <td className={TD_CLASS}>{entry.position}</td>
              {hasClass ? (
                <td className={TD_CLASS}>{entry.classLabel ?? ""}</td>
              ) : null}
              <td className={`${TD_CLASS} font-medium`}>{entry.name}</td>
              <td className={TD_CLASS}>{entry.team}</td>
              {hasTime ? (
                <td className={`${TD_CLASS} tabular-nums`}>
                  {entry.timeOrGap ?? ""}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ResultBody({ result }: { result: RaceResultRecord }) {
  return (
    <>
      {result.provisional ? (
        <p
          data-result-status=""
          className="text-muted-foreground mt-2 text-sm italic"
        >
          {PROVISIONAL_RESULT_NOTE}
        </p>
      ) : null}
      <PodiumTable podium={result.podium} />
      <p className="mt-4 text-base leading-7" data-race-recap="">
        {result.recap}
      </p>
      <p className="text-muted-foreground mt-4 text-sm leading-6">
        Source:{" "}
        <a
          href={result.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4"
        >
          Official results on {sourceLabel(result.sourceUrl)}
        </a>
        .
      </p>
    </>
  )
}

function CancelledBody({ result }: { result: CancelledRaceResultRecord }) {
  return (
    <>
      <p className="mt-3 text-base leading-7" data-result-cancelled="">
        {result.note}
      </p>
      <p className="text-muted-foreground mt-4 text-sm leading-6">
        Source:{" "}
        <a
          href={result.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4"
        >
          Official announcement on {sourceLabel(result.sourceUrl)}
        </a>
        {result.sprintSourceUrl ? (
          <>
            {" · "}
            <a
              href={result.sprintSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              Sprint result on {sourceLabel(result.sprintSourceUrl)}
            </a>
          </>
        ) : null}
        .
      </p>
    </>
  )
}

/**
 * The state of a race page once the race has run: the result and recap from
 * data/race-results.ts, and a link on to the next edition or the series' next
 * race. A race with no stored result reads "Not listed yet". The circuit
 * guide below the block is unchanged.
 */
export function CompletedRaceState({
  slug,
  series,
  followOn
}: {
  slug?: string | null
  series?: SeriesDisplayInput | null
  followOn?: FinishedRaceFollowOn | null
}) {
  const result = raceResultFor(slug)
  const next = completedRaceNextLink(followOn)
  const seriesName = seriesDisplayName(series)
  const isCancelled = Boolean(result?.cancelled)

  return (
    <div data-completed-race-state="">
      <section className={SECTION_CLASS} aria-labelledby="completed-result">
        <div className={CARD_CLASS}>
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="completed-result" className="text-h2 font-semibold">
              Result
            </h2>
            <Badge variant="secondary" className="font-medium">
              {isCancelled ? "Race cancelled" : "Race finished"}
            </Badge>
          </div>
          {result ? (
            result.cancelled ? (
              <CancelledBody result={result} />
            ) : (
              <ResultBody result={result} />
            )
          ) : (
            <p className="mt-3 text-base leading-7" data-result-missing="">
              {RESULT_NOT_LISTED}
            </p>
          )}
        </div>
      </section>

      {next ? (
        <section className={SECTION_CLASS} aria-labelledby="completed-next">
          <div className={CARD_CLASS}>
            <h2 id="completed-next" className="text-h2 font-semibold">
              {next.kind === "next-edition"
                ? "Next edition"
                : `Next ${seriesName ?? "series"} race`}
            </h2>
            <p className="mt-3 text-base leading-7">
              <Link
                href={next.href}
                className="underline underline-offset-4"
                data-completed-next={next.kind}
              >
                {next.name}
              </Link>
            </p>
          </div>
        </section>
      ) : null}
    </div>
  )
}
