import type { AttractionDetails } from "@/lib/attraction-details"

interface AttractionDetailsListProps {
  details?: AttractionDetails | null
}

/**
 * Address, nearest metro, hours and an official-source link for one attraction.
 * Shows only the fields that exist; renders nothing when there are none.
 */
export function AttractionDetailsList({ details }: AttractionDetailsListProps) {
  if (!details) return null
  const { address, transit, hoursAndTickets, source } = details
  if (!address && !transit && !hoursAndTickets && !source) return null

  return (
    // Cards are clickable to select an activity; keep detail clicks separate.
    <div
      className="border-border/60 mt-3 space-y-2 border-t pt-3 text-xs"
      data-attraction-details
      onClick={event => event.stopPropagation()}
    >
      {address && (
        <p>
          <span className="text-foreground font-medium">Address: </span>
          {address}
        </p>
      )}
      {transit && (
        <p>
          <span className="text-foreground font-medium">Nearest metro: </span>
          {transit}
        </p>
      )}
      {hoursAndTickets && (
        <details>
          <summary className="text-foreground min-h-6 cursor-pointer font-medium">
            Hours and tickets
          </summary>
          <p className="mt-1">{hoursAndTickets}</p>
        </details>
      )}
      {source && (
        <p>
          <span className="text-foreground font-medium">Official source: </span>
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            {source.label}
          </a>
        </p>
      )}
    </div>
  )
}
