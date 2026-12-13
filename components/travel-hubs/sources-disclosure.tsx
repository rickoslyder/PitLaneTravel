import { TravelHubRichText } from "@/components/travel-hubs/travel-hub-rich-text"
import { sourceLabel } from "@/lib/official-airport-urls"

export function SourcesDisclosure({
  sources,
  disclosure,
  disclosureOnly = false
}: {
  sources: readonly string[]
  disclosure?: string | null
  disclosureOnly?: boolean
}) {
  return (
    <footer className="space-y-3">
      {disclosure ? (
        <TravelHubRichText
          source={`<small>${disclosure}</small>`}
          className="text-muted-foreground text-small leading-5"
        />
      ) : null}
      {disclosureOnly ? null : (
        <details className="group">
          <summary className="text-h3 scroll-mt-hub cursor-pointer font-semibold underline-offset-2 hover:underline">
            Sources
          </summary>
          <ul className="mt-3 space-y-1">
            {sources.map(href => (
              <li key={href} className="text-small">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  {sourceLabel(href)}
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}
    </footer>
  )
}

export function AffiliateNote({ disclosure }: { disclosure: string }) {
  return (
    <div className="text-muted-foreground text-small leading-5">
      <TravelHubRichText source={`<small>${disclosure}</small>`} />
    </div>
  )
}
