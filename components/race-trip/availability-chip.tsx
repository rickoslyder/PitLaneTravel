import { StatusChip } from "@/components/races/ticket-status-chip"
import type { TicketChipStatus } from "@/lib/race-tile"

/** The sale states a ticket, a camping area or a car park can be in. */
export type Availability =
  | "on_sale"
  | "limited"
  | "sold_out"
  | "waitlist"
  | "not_on_sale"

const CHIP: Record<Availability, { status: TicketChipStatus; label: string }> =
  {
    on_sale: { status: "on_sale", label: "On sale" },
    // Same warning tone as a waitlist: still buyable, but running out.
    limited: { status: "waitlist", label: "Limited availability" },
    sold_out: { status: "sold_out", label: "Sold out" },
    waitlist: { status: "waitlist", label: "Waitlist only" },
    not_on_sale: { status: "not_listed", label: "Not on sale yet" }
  }

/** An icon and a word for a sale state, coloured for the page background. */
export function AvailabilityChip({
  availability,
  className
}: {
  availability: Availability
  className?: string
}) {
  const chip = CHIP[availability]
  return (
    <StatusChip status={chip.status} label={chip.label} className={className} />
  )
}

export function availabilityLabel(availability: Availability): string {
  return CHIP[availability].label
}
