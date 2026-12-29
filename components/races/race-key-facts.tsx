import { measured } from "@/components/units/measure"
import { finishedRaceSentence } from "@/lib/replaced-rounds"
import Link from "next/link"
import { useContext, type ReactNode } from "react"
import { passNote } from "@/lib/ticket-coverage"
import { CatalogueTicketRows } from "@/components/races/catalogue-ticket-rows"
import { formatDistanceKm } from "@/lib/format-distance"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import { raceKeyFacts, type RaceKeyFactsTicket } from "@/lib/race-key-facts"
import { raceAtAGlance, type RaceAtAGlance } from "@/lib/race-page-overrides"
import { raceTicketState, type RaceTicketNotice } from "@/lib/race-ticket-sale"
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

function ExternalLink({
  href,
  children
}: {
  href: string
  children: ReactNode
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-4"
    >
      {children}
    </a>
  )
}

/** "Tickets are sold by <seller>", for a race whose status we have not read. */
function SellerNotice({ notice }: { notice: RaceTicketNotice }) {
  return notice.lead && notice.href && notice.linkLabel ? (
    <>
      {notice.lead}
      <ExternalLink href={notice.href}>{notice.linkLabel}</ExternalLink>
    </>
  ) : (
    <>{notice.message}</>
  )
}

function trackText({ lengthKm, turns }: RaceAtAGlance): string {
  return `${formatDistanceKm(lengthKm)}, ${turns} turns`
}

function TicketPrices({ ticket }: { ticket: RaceKeyFactsTicket }) {
  const prices = ticket.prices
  if (!prices) return null
  return (
    <div className="space-y-1" data-ticket-prices="">
      <p>{prices.headline}.</p>
      <details>
        <summary className="min-h-11 cursor-pointer py-2 underline underline-offset-4">
          All entry prices
        </summary>
        <ul className="space-y-1">
          {prices.lines.map(line => (
            <li key={line.label}>
              {line.label}
              {passNote(line.label, line.covers)
                ? ` (${passNote(line.label, line.covers)})`
                : null}
              : {line.price}
            </li>
          ))}
        </ul>
        <p className="pt-2">{prices.note}</p>
      </details>
      <p className="attribution">
        Checked {ticket.checkedOnLabel.replace(/^checked /, "")} at{" "}
        <ExternalLink href={ticket.sellerUrl}>{ticket.sellerName}</ExternalLink>
        {ticket.onSaleSourceUrl ? (
          <>
            . On-sale date from{" "}
            <ExternalLink href={ticket.onSaleSourceUrl}>FIA WEC</ExternalLink>
          </>
        ) : null}
        .
      </p>
    </div>
  )
}

/**
 * The facts strip inside the At a glance section: only what the hero and the
 * Tickets section do not already say (race start, the track, entry prices and
 * where they were checked).
 */
function GlanceStrip({
  race,
  facts,
  glance,
  sellerNotice
}: {
  race: RaceWithDetails
  facts: ReturnType<typeof raceKeyFacts>
  glance: RaceAtAGlance | null
  sellerNotice: RaceTicketNotice | null
}) {
  const ticket = !facts.finished ? facts.ticket : null
  const seller = !facts.finished && !ticket ? sellerNotice : null
  if (!glance && !ticket && !seller) return null
  return (
    <dl
      data-race-key-facts=""
      data-glance-strip=""
      className="rg-glance"
      aria-label={`${race.name} at a glance`}
    >
      {glance ? (
        <>
          <div>
            <dt>Race start</dt>
            <dd>
              {glance.raceStart}
              <small>{glance.sessionsNote}</small>
            </dd>
          </div>
          <div>
            <dt>Track</dt>
            <dd>
              {measured(trackText(glance))}
              <small>
                <ExternalLink href={glance.sourceUrl}>
                  {glance.sourceName}
                </ExternalLink>
              </small>
            </dd>
          </div>
        </>
      ) : null}
      {ticket ? (
        <div className="col-span-2" data-glance-ticket-status="">
          <dt>Tickets</dt>
          <dd className="text-base font-normal">
            {ticket.label} ({ticket.checkedOnLabel}).{" "}
            <ExternalLink href={ticket.sellerUrl}>
              {ticket.sellerName}
            </ExternalLink>
          </dd>
        </div>
      ) : null}
      {seller ? (
        <div className="col-span-2" data-glance-ticket-status="">
          <dt>Tickets</dt>
          <dd className="text-base font-normal">
            <SellerNotice notice={seller} />
          </dd>
        </div>
      ) : null}
      {ticket?.prices ? (
        <div className="col-span-2">
          <dt>Entry prices</dt>
          <dd className="text-base font-normal">
            <TicketPrices ticket={ticket} />
          </dd>
        </div>
      ) : null}
    </dl>
  )
}

export function RaceKeyFacts({
  race,
  embedded = false,
  dates,
  variant = "card"
}: {
  /** "glance" is the strip inside At a glance; "card" is the boxed list. */
  variant?: "card" | "glance"
  race: RaceWithDetails
  /** A fuller "Dates" line from a venue guide, in place of the stored one. */
  dates?: string | null
  /** Inside a page section: no page gutter, and a subsection heading. */
  embedded?: boolean
}) {
  const hasCatalogueRows = useContext(CatalogueTicketRows)
  const facts = raceKeyFacts(race, new Date())
  const hubPath = race.circuit_hub_path
  const datesText = dates ?? facts.dates
  const glance =
    facts.finished || race.status === "cancelled"
      ? null
      : raceAtAGlance(race.slug)

  if (variant === "glance") {
    // Name the same ticket seller as the hero and the Tickets section.
    const ticketState = raceTicketState({
      hasListings: hasCatalogueRows,
      slug: race.slug,
      seriesSlug: race.series?.slug,
      season: race.season
    })
    return (
      <GlanceStrip
        race={race}
        facts={facts}
        glance={glance}
        sellerNotice={
          ticketState.kind === "seller" && race.status !== "cancelled"
            ? ticketState
            : null
        }
      />
    )
  }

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
          {glance ? (
            <>
              <Row term="Race start">
                {glance.raceStart}. {glance.sessionsNote}
              </Row>
              <Row term="Track">
                {measured(trackText(glance))} (
                <ExternalLink href={glance.sourceUrl}>
                  {glance.sourceName}
                </ExternalLink>
                )
              </Row>
            </>
          ) : null}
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
          {!facts.finished && facts.ticket?.singleDayOnSaleDate ? (
            <Row term="Single-day tickets">
              Go on sale{" "}
              {formatIsoCalendarDay(facts.ticket.singleDayOnSaleDate)}
              {facts.ticket.singleDayOnSaleSourceUrl ? (
                <>
                  {" "}
                  (
                  <ExternalLink href={facts.ticket.singleDayOnSaleSourceUrl}>
                    official
                  </ExternalLink>
                  )
                </>
              ) : null}
              .
            </Row>
          ) : null}
          {!facts.finished && facts.ticket?.prices ? (
            <Row term="Prices">
              <TicketPrices ticket={facts.ticket} />
            </Row>
          ) : null}
        </dl>
      </div>
    </section>
  )
}
