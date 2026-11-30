import type { TravelHubStayFact } from "@/lib/travel-hub-circuits"
import {
  formatTravelDistance,
  sentenceCaseTravelNote
} from "@/lib/brand-format"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"

export function StayAreaCard({ area }: { area: TravelHubStayFact }) {
  return (
    <li className="border-border bg-card rounded-md border px-3 py-2.5">
      <p className="text-small font-semibold leading-5">{area.name}</p>
      {area.summary ? (
        <p className="text-muted-foreground text-small mt-1 leading-5">
          {sentenceCaseTravelNote(formatTravelDistance(area.summary, "long"))}
        </p>
      ) : null}
      {area.href ? (
        <p className="mt-1.5">
          <a
            href={area.href}
            target={area.href.startsWith("https://") ? "_blank" : undefined}
            rel={
              area.href.startsWith("https://")
                ? "noopener noreferrer"
                : undefined
            }
            className="text-small underline underline-offset-2"
          >
            {TRAVEL_HUB_UI.officialTravel}
          </a>
        </p>
      ) : null}
    </li>
  )
}

export function StayAreaList({ areas }: { areas: TravelHubStayFact[] }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {areas.map(area => (
        <StayAreaCard key={area.name} area={area} />
      ))}
    </ul>
  )
}
