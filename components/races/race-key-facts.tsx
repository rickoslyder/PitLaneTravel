import type { ReactNode } from "react"
import { raceKeyFacts } from "@/lib/race-key-facts"
import type { RaceWithDetails } from "@/types/race"

const HEADING_ID = "race-key-facts-heading"

function Row({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <dt className="text-muted-foreground w-20 shrink-0 font-medium">
        {term}
      </dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  )
}

export function RaceKeyFacts({ race }: { race: RaceWithDetails }) {
  const facts = raceKeyFacts(race, new Date())
  const place = [facts.circuit, facts.location].filter(Boolean).join(", ")

  return (
    <section
      aria-labelledby={HEADING_ID}
      data-race-key-facts=""
      className="mx-auto w-full min-w-0 max-w-7xl px-4 pt-8 sm:px-6 lg:px-8"
    >
      <div className="bg-card rounded-lg border p-5 sm:p-6">
        <h2 id={HEADING_ID} className="text-xl font-semibold tracking-tight">
          Key facts
        </h2>
        <dl className="mt-3 space-y-2 text-sm leading-6">
          {facts.dates ? <Row term="Dates">{facts.dates}</Row> : null}
          {place ? <Row term="Circuit">{place}</Row> : null}
          {facts.finished ? (
            <Row term="Tickets">This race has finished.</Row>
          ) : facts.ticket ? (
            <Row term="Tickets">
              {facts.ticket.label} ({facts.ticket.checkedOnLabel}).{" "}
              <a
                href={facts.ticket.sellerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                {facts.ticket.sellerName}
              </a>
            </Row>
          ) : null}
        </dl>
      </div>
    </section>
  )
}
