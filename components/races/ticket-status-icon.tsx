import {
  Check,
  Hourglass,
  Info,
  Ticket,
  X,
  type LucideIcon
} from "lucide-react"
import type { TicketChipStatus } from "@/lib/race-tile"

/* No stylesheet here: race tiles on listing pages need only the icon. */

export type StatusTone = "success" | "warning" | "info" | "danger" | "neutral"

export const TICKET_STATUS_STYLE: Record<
  TicketChipStatus,
  { tone: StatusTone; icon: LucideIcon }
> = {
  on_sale: { tone: "success", icon: Check },
  waitlist: { tone: "warning", icon: Hourglass },
  coming_soon: { tone: "warning", icon: Hourglass },
  register_interest: { tone: "warning", icon: Hourglass },
  renewals_or_presale_only: { tone: "info", icon: Info },
  sold_out: { tone: "danger", icon: X },
  listed: { tone: "neutral", icon: Ticket },
  not_listed: { tone: "neutral", icon: Hourglass }
}

export function TicketStatusIcon({
  status
}: {
  status?: TicketChipStatus | null
}) {
  const Icon = status ? TICKET_STATUS_STYLE[status].icon : Ticket
  return (
    <Icon
      aria-hidden="true"
      className="size-3.5 shrink-0"
      style={{ width: 14, height: 14, flexShrink: 0 }}
    />
  )
}
