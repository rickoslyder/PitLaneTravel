import { Armchair } from "lucide-react"
import { HubIcon } from "@/components/circuits/circuit-hub-parts"
import { brand } from "@/config/brand"
import type { CircuitHubOfficialSeating } from "@/data/circuit-hub-extras"

/** Short seating notes from the official seller, for a non-Formula 1 hub. */
export function CircuitHubOfficialStands({
  seating,
  heading
}: {
  seating: CircuitHubOfficialSeating
  heading: string
}) {
  return (
    <section aria-labelledby="seating" className="ch-section">
      <div className="ch-section-head">
        <HubIcon icon={Armchair} />
        <h2 id="seating" className="text-h2 font-semibold">
          {heading}
        </h2>
      </div>
      <p className="ch-copy text-lg">{seating.intro}</p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {seating.cards.map(card => (
          <li key={card.name} className="ch-card space-y-1">
            <h3 className="font-semibold">{card.name}</h3>
            <p className="text-sm">{card.text}</p>
          </li>
        ))}
      </ul>
      <ul className="ch-checklist" data-columns="2">
        {seating.notes.map(note => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      <p className="text-muted-foreground ch-copy text-sm">
        {brand.name} does not sell tickets. Buy from the{" "}
        <a
          href={seating.sellerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ch-link"
        >
          {seating.sellerName}
        </a>
        .
      </p>
    </section>
  )
}
