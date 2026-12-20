import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { StatusTone } from "@/lib/home-race-shelf"

export type NextRace = {
  href: string
  name: string
  dateLabel: string
  statusLabel: string
  tone: StatusTone
}

/** One link: race, date and ticket status. No countdown. */
export function NextRaceLine({ race }: { race: NextRace }) {
  return (
    <Link className="hp-next" href={race.href}>
      <span className="hp-next-label">Next race</span>{" "}
      <span>{race.name}</span> <span aria-hidden="true">·</span>{" "}
      <span>{race.dateLabel}</span> <span aria-hidden="true">·</span>{" "}
      <span className="hp-next-status">
        {race.tone === "green" || race.tone === "amber" ? (
          <span className="hp-dot" data-tone={race.tone} aria-hidden="true" />
        ) : null}
        {race.statusLabel}
      </span>
      <ArrowRight aria-hidden="true" className="size-4" />
    </Link>
  )
}
