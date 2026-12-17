import { Check, ExternalLink, Ticket } from "lucide-react"
import { TrackMapArt, TrackMapCredit } from "@/components/maps/track-map-figure"
import { brand } from "@/config/brand"
import type { CircuitHubOfficialSeating } from "@/data/circuit-hub-extras"
import { trackMapForSlug } from "@/data/track-maps"

export function CircuitHubTrackMap({
  slug,
  name
}: {
  slug: string
  name: string
}) {
  const map = trackMapForSlug(slug)
  if (!map) return null
  return (
    <figure className="ch-visual-card min-w-0" data-hub-track-map="">
      <div className="bg-card relative aspect-[16/9] overflow-hidden p-4">
        <TrackMapArt src={map.src} alt={`${name} track map`} />
      </div>
      <figcaption className="border-t px-4 py-2">
        <TrackMapCredit map={map} />
      </figcaption>
    </figure>
  )
}

/** Short seating notes from the official seller, for a non-Formula 1 hub. */
export function CircuitHubOfficialStands({
  seating,
  heading
}: {
  seating: CircuitHubOfficialSeating
  heading: string
}) {
  return (
    <section aria-labelledby="seating" className="ch-section space-y-5">
      <div className="ch-section-head">
        <div className="space-y-1.5">
          <h2 id="seating" className="text-h2 scroll-mt-24 font-semibold">
            {heading}
          </h2>
          <p className="text-muted-foreground max-w-[70ch]">{seating.intro}</p>
        </div>
        <a
          href={seating.sellerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ch-btn-secondary"
        >
          <Ticket aria-hidden="true" className="text-brand-text size-4" />
          {seating.sellerName}
          <ExternalLink aria-hidden="true" className="size-3.5" />
        </a>
      </div>

      <ul className="ch-card-grid-2">
        {seating.cards.map(card => (
          <li key={card.name} className="ch-surface-card gap-2">
            <h3 className="text-foreground font-semibold">{card.name}</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {card.text}
            </p>
          </li>
        ))}
      </ul>

      {seating.notes.length > 0 ? (
        <div className="ch-surface-card ch-surface-card-highlight">
          <p className="text-foreground text-sm font-semibold">
            Good to know before you book
          </p>
          <ul className="ch-checklist text-sm">
            {seating.notes.map(note => (
              <li key={note} className="ch-checklist-item">
                <Check
                  aria-hidden="true"
                  className="text-brand-text mt-0.5 size-4 shrink-0"
                />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="text-muted-foreground max-w-[70ch] text-sm">
        {brand.name} does not sell tickets. Buy from the{" "}
        <a
          href={seating.sellerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4"
        >
          {seating.sellerName}
        </a>
        .
      </p>
    </section>
  )
}
