import type { TravelHubCircuitRecord } from "@/lib/travel-hub-circuits"
import {
  EUROPE_MAP,
  WORLD_MAP,
  pinsForCircuits,
  type TravelHubMapOutline
} from "@/lib/travel-hub-maps"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { cn } from "@/lib/utils"

function PinMapSvg({
  map,
  circuits,
  visible,
  label
}: {
  map: TravelHubMapOutline
  circuits: readonly TravelHubCircuitRecord[]
  visible: ReadonlySet<string>
  label: string
}) {
  const pins = pinsForCircuits(
    map,
    circuits.map(circuit => ({
      slug: circuit.slug,
      latitude: circuit.latitude,
      longitude: circuit.longitude
    }))
  )
  const bySlug = new Map(circuits.map(circuit => [circuit.slug, circuit]))

  return (
    <svg
      viewBox={`0 0 ${map.w} ${map.h}`}
      className="h-auto w-full"
      role="img"
      aria-label={label}
    >
      <rect width={map.w} height={map.h} className="fill-muted" />
      <path
        d={map.d}
        className="fill-copper-100 stroke-border"
        strokeWidth="0.7"
      />
      {pins.map(pin => {
        const circuit = bySlug.get(pin.slug)
        if (!circuit) return null
        const isVisible = visible.has(circuit.slug)
        const status = circuit.hasNotes
          ? "travel notes ready"
          : "travel notes to come"
        return (
          <a
            key={circuit.slug}
            href={`#${circuit.slug}`}
            aria-label={`${circuit.name}, ${circuit.where}: ${status}`}
            tabIndex={isVisible ? 0 : -1}
            className={cn(
              "focus-visible:[&>circle]:stroke-foreground outline-none focus-visible:[&>circle]:stroke-2",
              !isVisible && "opacity-25"
            )}
          >
            {circuit.hasNotes ? (
              <circle cx={pin.x} cy={pin.y} r="5" className="fill-copper-700" />
            ) : (
              <circle
                cx={pin.x}
                cy={pin.y}
                r="5"
                className="fill-card stroke-copper-700"
                strokeWidth="2"
              />
            )}
          </a>
        )
      })}
    </svg>
  )
}

export function PinMaps({
  circuits,
  visible,
  region
}: {
  circuits: readonly TravelHubCircuitRecord[]
  visible: ReadonlySet<string>
  region: string
}) {
  const showEurope = region === "Europe" || region === "all"
  return (
    <div className="space-y-3">
      <div className="border-border bg-card overflow-hidden rounded-lg border p-2">
        <PinMapSvg
          map={WORLD_MAP}
          circuits={circuits}
          visible={visible}
          label="World map of race circuits"
        />
      </div>
      {showEurope ? (
        <div className="border-border bg-card overflow-hidden rounded-lg border p-2">
          <PinMapSvg
            map={EUROPE_MAP}
            circuits={circuits}
            visible={visible}
            label="Europe map of race circuits"
          />
        </div>
      ) : null}
      <p className="text-muted-foreground text-[0.8125rem] leading-5">
        <a
          href={TRAVEL_HUB_UI.mapCreditHref}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          {TRAVEL_HUB_UI.mapCredit}
        </a>
        {" · "}
        {TRAVEL_HUB_UI.locatorCaption}
        {" · "}
        {TRAVEL_HUB_UI.solidPin}
        {" · "}
        {TRAVEL_HUB_UI.ringPin}
      </p>
    </div>
  )
}
