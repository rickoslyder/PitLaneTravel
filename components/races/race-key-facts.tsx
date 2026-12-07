import { finishedRaceSentence } from "@/lib/replaced-rounds"
import Link from "next/link"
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

export function RaceKeyFacts({
  race,
  embedded = false,
  dates
}: {
  race: RaceWithDetails
  /** A fuller "Dates" line from a venue guide, in place of the stored one. */
  dates?: string | null
  /** Inside a page section: no page gutter, and a subsection heading. */
  embedded?: boolean
}) {
  const facts = raceKeyFacts(race, new Date())
  const hubPath = race.circuit_hub_path
  const datesText = dates ?? facts.dates

  return (
    <section
      aria-labelledby={HEADING_ID}
      data-race-key-facts=""
      className={
        embedded
          ? "w-full min-w-0"
          : "max-w-page px-gutter mx-auto w-full min-w-0 pt-8"
      }
    >
      <div className="bg-card rounded-lg border p-5 sm:p-6">
        {embedded ? (
          <h3 id={HEADING_ID} className="text-lg font-semibold">
            Key facts
          </h3>
        ) : (
          <h2 id={HEADING_ID} className="text-h2 font-semibold">
            Key facts
          </h2>
        )}
        <dl className="mt-3 space-y-2 text-sm leading-6">
          {datesText ? <Row term="Dates">{datesText}</Row> : null}
          {facts.circuit || facts.location ? (
            <Row term="Circuit">
              {facts.circuit && hubPath ? (
                <Link href={hubPath} className="underline underline-offset-4">
                  {facts.circuit}
                </Link>
              ) : (
                facts.circuit
              )}
              {facts.circuit && facts.location ? ", " : null}
              {facts.location}
            </Row>
          ) : null}
          {facts.finished ? (
            <Row term="Tickets">{finishedRaceSentence(race.slug)}</Row>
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
