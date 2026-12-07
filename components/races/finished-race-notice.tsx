import Link from "next/link"
import { finishedRaceSentence } from "@/lib/replaced-rounds"
import { seriesDisplayName, type SeriesDisplayInput } from "@/lib/series"
import { cn } from "@/lib/utils"
import {
  circuitGuideLinkLabel,
  sameWeekendLinkText,
  seriesCalendarPath,
  type FinishedRaceFollowOn
} from "@/lib/finished-race-next-edition"

export function finishedSeriesLabel(
  series: SeriesDisplayInput | null | undefined
): string {
  return seriesDisplayName(series) ?? (series?.name?.trim() || "motorsport")
}

export type FinishedRaceNoticeLink = {
  kind: "same-weekend" | "next-edition" | "circuit-hub" | "series-calendar"
  href: string
  text: string
}

/**
 * Visible notice links, kept additive: a same-weekend race and the next
 * edition when they exist, the circuit hub, and the series calendar.
 */
export function finishedRaceNoticeLinks(
  followOn: FinishedRaceFollowOn | null | undefined,
  series: SeriesDisplayInput | null | undefined
): FinishedRaceNoticeLink[] {
  const sameWeekend = followOn?.sameWeekend
  const next = followOn?.nextEdition
  const hub = followOn?.circuitHub
  const calendar = followOn?.seriesCalendar ?? {
    href: seriesCalendarPath(series),
    name: finishedSeriesLabel(series)
  }
  const links: FinishedRaceNoticeLink[] = []

  if (sameWeekend) {
    links.push({
      kind: "same-weekend",
      href: sameWeekend.href,
      text: sameWeekendLinkText(sameWeekend.name)
    })
  }
  if (next) {
    links.push({
      kind: "next-edition",
      href: next.href,
      text: next.sameSeries
        ? `See the next edition, the ${next.name}`
        : `See the next race at this circuit, the ${next.name}`
    })
  }
  if (hub) {
    links.push({
      kind: "circuit-hub",
      href: hub.href,
      text: circuitGuideLinkLabel(hub.name)
    })
  }
  links.push({
    kind: "series-calendar",
    href: calendar.href,
    text: `See upcoming ${finishedSeriesLabel(series) || calendar.name} races`
  })
  return links
}

export function FinishedRaceNotice({
  series,
  followOn,
  className,
  raceSlug
}: {
  series: SeriesDisplayInput | null | undefined
  followOn?: FinishedRaceFollowOn | null
  className?: string
  raceSlug?: string | null
}) {
  const links = finishedRaceNoticeLinks(followOn, series)

  return (
    <p className={cn("text-sm", className)}>
      {finishedRaceSentence(raceSlug)}{" "}
      {links.map((link, index) => (
        <span key={`${link.kind}:${link.href}`}>
          {index > 0 ? ". " : null}
          <Link
            href={link.href}
            className="underline underline-offset-4"
            data-finished-link={link.kind}
          >
            {link.text}
          </Link>
          {index === links.length - 1 ? "." : null}
        </span>
      ))}
    </p>
  )
}
