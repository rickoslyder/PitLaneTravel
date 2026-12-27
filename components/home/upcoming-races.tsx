import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { RaceShelf } from "@/components/home/race-shelf"
import { SectionHead } from "@/components/home/section-head"
import type { HomeShelf } from "@/lib/home-race-shelf"

export function UpcomingRaces({ shelf }: { shelf: HomeShelf }) {
  return (
    <section
      id="races"
      className="hp-section hp-races"
      aria-labelledby="races-title"
    >
      <div className="rg-wrap">
        <SectionHead
          eyebrow="Calendar"
          title="Upcoming races"
          titleId="races-title"
          lead={shelf.lead}
        />
        <RaceShelf shelf={shelf} />
        <div className="hp-races-foot">
          <Link className="rg-link hp-arrow" href="/races">
            See the full calendar
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <p className="rg-small">
            Ticket status is what the official seller showed on the date printed
            on each race page.
          </p>
        </div>
      </div>
    </section>
  )
}
