import { measured } from "@/components/units/measure"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import type { StayWindow } from "@/lib/stay-window"

const DAY = {
  weekday: "short",
  month: "short",
  day: "numeric"
} as const

/**
 * The plan strip: when to arrive and leave, where to stay and the nearest
 * airport. It states the decision; the lists below hold the detail. A cell is
 * left out when the site has no answer.
 */
export function RaceTravelPlan({
  window,
  base,
  airport
}: {
  window: StayWindow | null
  base: string | null
  airport: { name: string; detail?: string | null } | null
}) {
  const cells: { term: string; value: string; note?: string | null }[] = []
  if (window) {
    cells.push({
      term: "Arrive",
      value: formatRaceCalendarDate(`${window.arrive}T12:00:00Z`, DAY, "UTC")
    })
    cells.push({
      term: "Leave",
      value: formatRaceCalendarDate(`${window.leave}T12:00:00Z`, DAY, "UTC")
    })
  }
  if (base) cells.push({ term: "Best base", value: base })
  if (airport) {
    cells.push({
      term: "Nearest airport",
      value: airport.name,
      note: airport.detail
    })
  }
  if (cells.length < 2) return null
  return (
    <dl className="rg-plan" data-race-travel-plan="">
      {cells.map(cell => (
        <div key={cell.term}>
          <dt>{cell.term}</dt>
          <dd>
            {cell.value}
            {cell.note ? <small>{measured(cell.note)}</small> : null}
          </dd>
        </div>
      ))}
    </dl>
  )
}
