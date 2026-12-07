import {
  ticketChip,
  type TicketChipOptions,
  type TicketChipStatus
} from "@/lib/race-tile"
import { officialTicketStatusEntry } from "@/lib/public-ticket-status"
import { cn } from "@/lib/utils"
import { TICKET_STATUS_STYLE, TicketStatusIcon } from "./ticket-status-icon"
import "@/styles/ticket-status-chip.css"

const CHIP =
  "inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-semibold leading-5"

/** A status as an icon and a word, coloured for the page background. */
export function StatusChip({
  status,
  label,
  className
}: {
  status: TicketChipStatus
  label: string
  className?: string
}) {
  return (
    <span
      className={cn("ticket-status-chip", CHIP, className)}
      data-tone={TICKET_STATUS_STYLE[status].tone}
      data-ticket-status={status}
    >
      <TicketStatusIcon status={status} />
      {label}
    </span>
  )
}

/**
 * The race page's ticket chip: the same status and words as the race's card,
 * for every race with an official ticket status. Drawn for a dark hero.
 */
export function RaceTicketStatusChip({
  className,
  ...options
}: TicketChipOptions & { className?: string }) {
  if (!officialTicketStatusEntry(options.slug)) return null
  const chip = ticketChip(options)
  if (!chip) return null
  return (
    <span
      className={cn(
        CHIP,
        "border border-white/45 bg-black/55 text-white",
        className
      )}
      data-race-ticket-chip=""
      data-ticket-status={chip.status}
    >
      <TicketStatusIcon status={chip.status} />
      {chip.label}
    </span>
  )
}
