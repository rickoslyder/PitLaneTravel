import { seriesTicketNotice } from "@/lib/race-ticket-sale"
import { plainOfficialTicketHref } from "./ticket-availability"
import { TICKETS_NOT_LISTED_NOTE } from "./ticket-presentation"

/**
 * The one-line ticket sentence under a race hero or card button: an on-sale
 * status with the official seller for the series that have one.
 */
export function TicketNote({
  slug,
  seriesSlug,
  season,
  className
}: {
  slug?: string | null
  seriesSlug?: string | null
  season?: number | null
  className?: string
}) {
  const notice = seriesTicketNotice({ slug, seriesSlug, season })
  if (!notice) return <p className={className}>{TICKETS_NOT_LISTED_NOTE}</p>

  const href = plainOfficialTicketHref(notice.href)
  const link =
    href && notice.linkLabel ? (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-4"
      >
        {notice.linkLabel}
      </a>
    ) : null

  return (
    <p className={className} data-ticket-note={notice.kind}>
      {notice.lead && link ? (
        <>
          {notice.lead}
          {link}
        </>
      ) : (
        <>
          {notice.message}
          {link ? <>. {link}</> : null}
        </>
      )}
    </p>
  )
}
