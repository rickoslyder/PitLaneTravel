import Link from "next/link"
import type { TravelHubCircuitRecord } from "@/lib/travel-hub-circuits"
import type { TravelHubSlug } from "@/lib/travel-hubs"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

function AirportName({
  name,
  code,
  href
}: {
  name: string
  code: string | null
  href: string | null
}) {
  const label = code ? `${name} (${code})` : name
  if (!href) return <>{label}</>
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-2"
    >
      {label}
    </a>
  )
}

function FactCell({
  kind,
  circuit
}: {
  kind: TravelHubSlug
  circuit: TravelHubCircuitRecord
}): ReactNode {
  if (kind === "flights") {
    if (circuit.writerSeeGuide) {
      return (
        <Link
          href={circuit.sectionHref}
          className="underline underline-offset-2"
        >
          See circuit guide
        </Link>
      )
    }
    const listed =
      circuit.writerAirports.length > 0
        ? circuit.writerAirports
        : circuit.airports
    const parts: ReactNode[] = listed.map((airport, index) => (
      <span key={airport.code ?? airport.name}>
        {index > 0 ? "; " : null}
        <AirportName
          name={airport.name}
          code={airport.code}
          href={airport.href}
        />
        {!airport.href ? (
          <>
            {" "}
            <span className="text-muted-foreground">
              {TRAVEL_HUB_UI.notAddedYet}
            </span>
          </>
        ) : null}
      </span>
    ))
    if (circuit.writerNotes.length > 0) {
      if (parts.length > 0) parts.push("; ")
      parts.push(<span key="notes">{circuit.writerNotes.join(". ")}</span>)
    }
    if (parts.length === 0) return TRAVEL_HUB_UI.notListedYet
    return parts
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
      aria-label="All circuits, A to Z"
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
              <td className="px-3 py-2">
                <FactCell kind={kind} circuit={circuit} />
              </td>
              <td className="whitespace-nowrap px-3 py-2">
                <span className="flex flex-row flex-wrap items-baseline gap-x-3 gap-y-0">
                  <Link
                    href={circuit.guideHref}
                    className="whitespace-nowrap underline underline-offset-2"
                  >
                    {TRAVEL_HUB_UI.circuitGuide}
                  </Link>
                  <Link
                    href={circuit.sectionHref}
                    className="whitespace-nowrap underline underline-offset-2"
                  >
                    {kind === "hotels"
                      ? "Where to stay"
                      : kind === "transport"
                        ? "Getting around"
                        : "Getting there"}
                  </Link>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
