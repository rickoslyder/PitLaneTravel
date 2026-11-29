import { TravelHubRichText } from "@/components/travel-hubs/travel-hub-rich-text"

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
          className="text-muted-foreground text-[0.8125rem] leading-5"
        />
      ) : null}
      {disclosureOnly ? null : (
        <section aria-labelledby="sources-title">
          <h2 id="sources" className="text-h3 scroll-mt-hub font-semibold">
            <span id="sources-title">Sources</span>
          </h2>
          <ul className="mt-3 space-y-1">
            {sources.map(href => (
              <li key={href} className="text-small break-all">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  {href.replace(/^https:\/\//, "")}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </footer>
  )
}

export function AffiliateNote({ disclosure }: { disclosure: string }) {
  return (
    <div className="text-muted-foreground text-[0.8125rem] leading-5">
      <TravelHubRichText source={`<small>${disclosure}</small>`} />
    </div>
  )
}
