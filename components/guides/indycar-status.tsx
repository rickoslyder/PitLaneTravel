/** Status chip and pending note, kept small: the tracker table ships them. */

import type { IndycarTicketStatus } from "@/data/guides/indycar-2027-ticket-tracker"
import { INDYCAR_STATUS_LABELS } from "@/lib/indycar-tracker"
import { Check, Hourglass, Info, X, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import "@/styles/indycar-guides.css"

const STATUS_ICONS: Record<IndycarTicketStatus, LucideIcon> = {
  on_sale: Check,
  renewals_or_presale_only: Info,
  coming_soon: Hourglass,
  not_on_sale_yet: Hourglass,
  sold_out: X
}

/** Always an icon and a word, never colour alone. */
export function StatusChip({
  status,
  iconOnly = false
}: {
  status: IndycarTicketStatus
  iconOnly?: boolean
}) {
  const Icon = STATUS_ICONS[status]
  return (
    <span
      className={iconOnly ? "icg-status icg-status-mini" : "icg-status"}
      data-status={status}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      <span className={iconOnly ? "sr-only" : undefined}>
        {INDYCAR_STATUS_LABELS[status]}
      </span>
    </span>
  )
}

export function PendingNote({
  title,
  children
}: {
  title: string
  children?: ReactNode
}) {
  return (
    <div className="icg-pending" data-pending="">
      <Hourglass aria-hidden="true" className="icg-pending-icon size-5" />
      <div>
        <p className="font-semibold">{title}</p>
        {children ? (
          <p className="text-muted-foreground text-sm">{children}</p>
        ) : null}
      </div>
    </div>
  )
}
