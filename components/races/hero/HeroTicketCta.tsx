import React from "react"
import { Calendar, Ticket } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { TicketListingState } from "@/components/races/tickets/ticket-availability"
import {
  PLAN_YOUR_TRIP_LABEL,
  RACE_TICKETS_CTA,
  findTicketsAccessibleName,
  planYourTripAccessibleName
} from "@/components/races/tickets/ticket-presentation"
import {
  heroTicketCta,
  type RaceTicketsState
} from "@/lib/race-tickets-view-model"

const baseClassName =
  "group relative px-4 py-2 text-sm font-medium transition-colors duration-200 sm:p-6 sm:text-base"

/** Red is for buying tickets that are on sale, and only for that. */
const buyClassName =
  "bg-cta text-cta-foreground hover:bg-cta-hover active:bg-cta-pressed"

/** Ink at 375; white over the photo from 1024. */
const inkClassName =
  "bg-band-ink text-white hover:bg-band-ink/90 lg:bg-white lg:text-band-ink lg:hover:bg-white/90"

const quietClassName =
  "border-white/40 bg-white/10 px-4 py-2 text-sm font-medium text-white shadow-none backdrop-blur-md hover:bg-white/20 hover:text-white sm:p-6 sm:text-base"

function ticketAccessibleName(label: string, raceName: string): string {
  return label === RACE_TICKETS_CTA
    ? findTicketsAccessibleName(raceName)
    : `${label} for ${raceName}`
}

export function HeroTicketCta({
  listingState,
  raceName,
  onTabChange,
  ticketState = null
}: {
  listingState: TicketListingState
  raceName: string
  onTabChange?: (tab: string) => void
  /** The race's ticket state, worked out on the server. */
  ticketState?: RaceTicketsState | null
}) {
  if (listingState === "unknown") return null

  // Without a worked-out state, a listed race keeps the Find tickets button.
  const cta = ticketState
    ? heroTicketCta(ticketState)
    : listingState === "listed"
      ? { label: RACE_TICKETS_CTA, tone: "buy" as const }
      : null

  if (!cta) {
    return (
      <Button asChild size="lg" className={cn(baseClassName, inkClassName)}>
        <a
          href="#travel"
          aria-label={planYourTripAccessibleName(raceName)}
          onClick={onTabChange ? () => onTabChange("travel") : undefined}
        >
          <Calendar className="mr-2 size-4 sm:size-5" />
          {PLAN_YOUR_TRIP_LABEL}
        </a>
      </Button>
    )
  }

  return (
    <>
      <Button
        asChild
        size="lg"
        className={cn(
          baseClassName,
          cta.tone === "buy" ? buyClassName : inkClassName
        )}
      >
        <a
          href="#tickets"
          aria-label={ticketAccessibleName(cta.label, raceName)}
          data-race-buy={cta.tone === "buy" ? "hero" : undefined}
          onClick={onTabChange ? () => onTabChange("tickets") : undefined}
        >
          <Ticket className="mr-2 size-4 sm:size-5" />
          {cta.label}
        </a>
      </Button>
      <Button asChild size="lg" variant="outline" className={quietClassName}>
        <a
          href="#travel"
          aria-label={planYourTripAccessibleName(raceName)}
          onClick={onTabChange ? () => onTabChange("travel") : undefined}
        >
          <Calendar className="mr-2 size-4 sm:size-5" />
          {PLAN_YOUR_TRIP_LABEL}
        </a>
      </Button>
    </>
  )
}
