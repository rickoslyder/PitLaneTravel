import type { AttractionDetails } from "@/lib/attraction-details"

interface AttractionDetailsListProps {
  details?: AttractionDetails | null
}

const CJK_RUN = /([\u3000-\u303f\u3400-\u9fff\uff00-\uffef]+)/

/**
 * Keeps a quoted Chinese title on one line so a narrow card never breaks it
 * in the middle of the title.
 */
function NoBreakCjk({ text }: { text: string }) {
  return (
    <>
      {text.split(CJK_RUN).map((part, index) =>
        index % 2 === 1 ? (
          <span key={index} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          part
        )
      )}
    </>
  )
}

/**
 * Address, metro, hours and official-source links for one attraction.
 * Shows only the fields that exist; renders nothing when there are none.
 */
export function AttractionDetailsList({ details }: AttractionDetailsListProps) {
  if (!details) return null
  const { address, transit, hoursAndTickets, sources } = details
  const hasSources = Boolean(sources?.length)
  if (!address && !transit && !hoursAndTickets && !hasSources) return null

  return (
    // Cards are clickable to select an activity; keep detail clicks separate.
    // The floating back-to-top button sits at the right edge on small screens;
    // keep every line, including the official sources, clear of it.
    <div
      className="border-border/60 mt-3 space-y-2 border-t pt-3 text-xs max-sm:pr-9"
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
          <span className="text-foreground font-medium">Metro: </span>
          {transit}
        </p>
      )}
      {hoursAndTickets && (
        <details>
          <summary className="text-foreground min-h-6 cursor-pointer font-medium">
            Hours and tickets
          </summary>
          <p className="mt-1" data-attraction-hours>
            <NoBreakCjk text={hoursAndTickets} />
          </p>
        </details>
      )}
      {hasSources && (
        <div>
          <span className="text-foreground font-medium">
            Official {sources!.length === 1 ? "source" : "sources"}:
          </span>
          <ul className="mt-1 list-inside list-disc space-y-1">
            {sources!.map(source => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  <NoBreakCjk text={source.label} />
                </a>
                {source.covers ? ` (${source.covers})` : null}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
