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
    <figure className="max-w-reading min-w-0 space-y-2" data-hub-track-map="">
      <div className="bg-card relative aspect-[16/9] overflow-hidden rounded-lg border">
        <TrackMapArt src={map.src} alt={`${name} track map`} />
      </div>
      <figcaption>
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
    <section
      aria-labelledby="seating"
      className="min-w-0 space-y-4 border-t pt-8"
    >
      <h2 id="seating" className="text-h2 scroll-mt-24 font-semibold">
        {heading}
      </h2>
      <p className="max-w-[70ch]">{seating.intro}</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {seating.cards.map(card => (
          <li key={card.name} className="bg-card min-w-0 rounded-lg border p-4">
            <h3 className="font-medium">{card.name}</h3>
            <p className="text-sm">{card.text}</p>
          </li>
        ))}
      </ul>
      <ul className="max-w-[70ch] list-disc space-y-1 pl-5">
        {seating.notes.map(note => (
          <li key={note}>{note}</li>
        ))}
      </ul>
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
