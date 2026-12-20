import React from "react"
import Link from "next/link"
import { Ticket } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { RaceKeyFactsTicket } from "@/lib/race-key-facts"
import type { RaceTicketNotice } from "@/lib/race-ticket-sale"
import {
  EMPTY_TICKETS_BUTTON_HREF,
  EMPTY_TICKETS_BUTTON_LABEL,
  emptyTicketsMessage,
  plainOfficialTicketHref
} from "./ticket-availability"

export function OfficialTicketLink({
  href,
  label,
  note,
  linkClassName,
  buy = false
}: {
  href: string
  label: string
  note: string
  /** The red buy-now button of the page. The nav button watches it. */
  buy?: boolean
  /** Styles the link, for a page that shows it as its ticket button. */
  linkClassName?: string
}) {
  const safeHref = plainOfficialTicketHref(href)
  if (!safeHref) return null

  return (
    <div className="space-y-2" data-official-ticket-store="">
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClassName}
        data-race-buy={buy ? "tickets" : undefined}
      >
        {label}
      </a>
      <p className="text-muted-foreground max-w-md text-sm leading-6">{note}</p>
    </div>
  )
}

function TicketNoticeCopy({ notice }: { notice: RaceTicketNotice }) {
  const href = plainOfficialTicketHref(notice.href)
  if (notice.lead && href && notice.linkLabel) {
    return (
      <p className="text-muted-foreground max-w-md text-sm leading-6">
        {notice.lead}
        <a href={href} target="_blank" rel="noopener noreferrer">
          {notice.linkLabel}
        </a>
      </p>
    )
  }

  return (
    <>
      <p className="text-muted-foreground max-w-md text-sm leading-6">
        {notice.message}
      </p>
      {href && notice.linkLabel ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {notice.linkLabel}
        </a>
      ) : null}
    </>
  )
}

export function TicketsEmptyState({
  raceName,
  officialTicketUrl,
  officialLinkLabel,
  officialLinkNote,
  ticket,
  notice
}: {
  raceName: string
  officialTicketUrl?: string | null
  officialLinkLabel?: string | null
  officialLinkNote?: string | null
  ticket?: RaceKeyFactsTicket | null
  notice?: RaceTicketNotice | null
}) {
  return (
    <div
      className="flex min-h-[280px] flex-col items-center justify-center space-y-4 rounded-lg border border-dashed p-8 text-center"
      data-ticket-state={notice?.kind ?? (ticket ? "catalogue" : "unlisted")}
    >
      <div className="bg-muted rounded-full p-3">
        <Ticket className="text-muted-foreground size-6" aria-hidden="true" />
      </div>
      {notice ? (
        <TicketNoticeCopy notice={notice} />
      ) : (
        <p className="text-muted-foreground max-w-md text-sm leading-6">
          {ticket ? (
            <>
              {ticket.label} ({ticket.checkedOnLabel})
            </>
          ) : (
            emptyTicketsMessage(raceName)
          )}
        </p>
      )}
      {!notice && ticket?.prices ? (
        <a
          href={ticket.sellerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm underline underline-offset-4"
        >
          {ticket.sellerName}
        </a>
      ) : null}
      {officialTicketUrl && officialLinkLabel && officialLinkNote ? (
        <OfficialTicketLink
          href={officialTicketUrl}
          label={officialLinkLabel}
          note={officialLinkNote}
        />
      ) : null}
      <Button asChild variant="outline">
        <Link href={EMPTY_TICKETS_BUTTON_HREF}>
          {EMPTY_TICKETS_BUTTON_LABEL}
        </Link>
      </Button>
    </div>
  )
}
