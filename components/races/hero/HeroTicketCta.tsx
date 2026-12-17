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
  "group relative h-12 rounded-[10px] px-3 text-sm font-semibold transition-colors duration-200 sm:px-6 sm:text-base"

/** Red is for buying tickets that are on sale, and only for that. */
const buyClassName =
  "bg-cta text-cta-foreground hover:bg-cta-hover active:bg-cta-pressed"

/**
 * Ink on the paper deck; white over the photo. On the deck the colours follow
 * the theme (foreground and background swap in dark mode), so the button is
 * paper-on-ink in light mode and ink-on-paper in dark mode and always shows.
 */
const inkClassName = {
  deck: "bg-foreground text-background hover:bg-foreground/90",
  photo: "bg-white text-band-ink hover:bg-white/90"
} as const

const quietClassName = {
  deck: "border-foreground bg-transparent text-foreground hover:bg-foreground/10 hover:text-foreground",
  photo:
    "border-white/75 bg-white/10 text-white shadow-none backdrop-blur-md hover:bg-white/20 hover:text-white"
} as const

function ticketAccessibleName(label: string, raceName: string): string {
  return label === RACE_TICKETS_CTA
    ? findTicketsAccessibleName(raceName)
    : `${label} for ${raceName}`
}

export function HeroTicketCta({
  listingState,
  raceName,
  onTabChange,
  ticketState = null,
  placement = "photo"
}: {
  listingState: TicketListingState
  raceName: string
  onTabChange?: (tab: string) => void
  /** The race's ticket state, worked out on the server. */
  ticketState?: RaceTicketsState | null
  /** Over the photo (from 640px) or on the deck under it (below that). */
  placement?: "photo" | "deck"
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
      <Button
        asChild
        size="lg"
        className={cn(baseClassName, inkClassName[placement])}
      >
        <a
          href="#travel"
          aria-label={planYourTripAccessibleName(raceName)}
          onClick={onTabChange ? () => onTabChange("travel") : undefined}
        >
          <Calendar className="mr-2 size-[18px]" />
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
          cta.tone === "buy" ? buyClassName : inkClassName[placement]
        )}
      >
        <a
          href="#tickets"
          aria-label={ticketAccessibleName(cta.label, raceName)}
          data-race-buy={cta.tone === "buy" ? "hero" : undefined}
          onClick={onTabChange ? () => onTabChange("tickets") : undefined}
        >
          <Ticket className="mr-2 size-[18px]" />
          {cta.label}
        </a>
      </Button>
      <Button
        asChild
        size="lg"
        variant="outline"
        className={cn(baseClassName, quietClassName[placement])}
      >
        <a
          href="#travel"
          aria-label={planYourTripAccessibleName(raceName)}
          onClick={onTabChange ? () => onTabChange("travel") : undefined}
        >
          <Calendar className="mr-2 size-[18px]" />
          {PLAN_YOUR_TRIP_LABEL}
        </a>
      </Button>
    </>
  )
}
