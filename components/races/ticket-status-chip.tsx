import { Clock } from "lucide-react"
import {
  TICKET_TILE_LABELS,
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

/**
 * The card chip: the same words and status as the designed tile chip.
 * Every visual rule is inline so it does not depend on a deferred stylesheet.
 */
export function CardTicketChip({
  status,
  label,
  className,
  dotColor,
  truncate = false,
  background
}: {
  status: TicketChipStatus
  label: string
  className?: string
  /** A small status dot before the label. The label still carries the meaning. */
  dotColor?: string | null
  /** Cut a long label with an ellipsis instead of letting it wrap. */
  truncate?: boolean
  background?: string
}) {
  return (
    <span
      className={className}
      style={{
        display: "inline-flex",
        maxWidth: "100%",
        alignItems: "center",
        gap: 4,
        boxSizing: "border-box",
        border: "1px solid rgba(255, 255, 255, 0.35)",
        borderRadius: 999,
        backgroundColor: background ?? "rgba(0, 0, 0, 0.68)",
        padding: "2px 8px",
        color: "rgb(255, 255, 255)",
        fontWeight: 600,
        fontSize: 12,
        lineHeight: "16px",
        whiteSpace: "nowrap"
      }}
      data-card-ticket-chip=""
      data-ticket-status={status}
    >
      <TicketStatusIcon status={status} />
      {dotColor ? (
        <span
          aria-hidden="true"
          style={{
            width: 6,
            height: 6,
            flex: "none",
            borderRadius: 999,
            backgroundColor: dotColor
          }}
        />
      ) : null}
      <span
        style={
          truncate
            ? { minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }
            : { minWidth: 0, overflowWrap: "anywhere" }
        }
      >
        {label}
      </span>
    </span>
  )
}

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
  // "Grandstands sold out" is on sale in part: a clock, not the green check.
  const partial =
    chip.status === "on_sale" && chip.label !== TICKET_TILE_LABELS.on_sale
  return (
    <span
      className={cn(
        CHIP,
        "border border-white/45 bg-black/55 text-white",
        className
      )}
      data-race-ticket-chip=""
      data-ticket-status={chip.status}
      data-ticket-partial={partial ? "" : undefined}
    >
      {partial ? (
        <Clock aria-hidden="true" className="size-3.5 shrink-0" />
      ) : (
        <TicketStatusIcon status={chip.status} />
      )}
      {chip.label}
    </span>
  )
}
