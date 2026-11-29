import Link from "next/link"
import type { TravelHubCircuitRecord } from "@/lib/travel-hub-circuits"
import type { TravelHubSlug } from "@/lib/travel-hubs"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { cn } from "@/lib/utils"

function factCell(
  kind: TravelHubSlug,
  circuit: TravelHubCircuitRecord
): string {
  if (kind === "flights") {
    if (circuit.airports.length === 0) return TRAVEL_HUB_UI.notListedYet
    return circuit.airports
      .map(airport =>
        airport.code ? `${airport.name} (${airport.code})` : airport.name
      )
      .join("; ")
  }
  if (kind === "hotels") {
    if (circuit.stayAreas.length === 0) return TRAVEL_HUB_UI.notListedYet
    return circuit.stayAreas.map(area => area.name).join("; ")
  }
  return circuit.transport?.label ?? TRAVEL_HUB_UI.notListedYet
}

export function CircuitTable({
  kind,
  circuits,
  hiddenSlugs,
  hidden
}: {
  kind: TravelHubSlug
  circuits: readonly TravelHubCircuitRecord[]
  hiddenSlugs: ReadonlySet<string>
  hidden?: boolean
}) {
  const factHeading =
    kind === "flights"
      ? "Airports"
      : kind === "hotels"
        ? "Stay area"
        : "Last leg"

  return (
    <div
      id="all-circuits"
      hidden={hidden}
      className={cn(
        "border-border overflow-x-auto rounded-lg border",
        hidden && "hidden"
      )}
      tabIndex={0}
      role="region"
      aria-label="All circuits A to Z"
    >
      <table className="text-small w-full min-w-[40rem] text-left">
        <thead className="bg-muted text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-semibold">Circuit</th>
            <th className="px-3 py-2 font-semibold">Where</th>
            <th className="px-3 py-2 font-semibold">Series</th>
            <th className="px-3 py-2 font-semibold">{factHeading}</th>
            <th className="px-3 py-2 font-semibold">Guide</th>
          </tr>
        </thead>
        <tbody>
          {circuits.map(circuit => (
            <tr
              key={circuit.slug}
              id={`row-${circuit.slug}`}
              hidden={hiddenSlugs.has(circuit.slug)}
              className={cn(
                "scroll-mt-hub border-border border-t",
                hiddenSlugs.has(circuit.slug) && "hidden"
              )}
            >
              <td className="px-3 py-2">
                <Link
                  href={circuit.guideHref}
                  className="font-medium underline-offset-2 hover:underline"
                >
                  {circuit.name}
                </Link>
              </td>
              <td className="px-3 py-2">{circuit.where}</td>
              <td className="px-3 py-2">{circuit.seriesLabel}</td>
              <td className="px-3 py-2">{factCell(kind, circuit)}</td>
              <td className="px-3 py-2">
                <Link
                  href={circuit.sectionHref}
                  className="underline underline-offset-2"
                >
                  {kind === "hotels"
                    ? "Where to stay"
                    : kind === "transport"
                      ? "Getting around"
                      : "Getting there"}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
