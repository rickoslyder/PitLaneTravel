import type { ReactNode } from "react"
import {
  Armchair,
  Backpack,
  BedDouble,
  Bike,
  BookOpen,
  Bus,
  CalendarDays,
  Car,
  CarTaxiFront,
  CircleHelp,
  CircleParking,
  CornerUpRight,
  Flag,
  Footprints,
  Info,
  Lightbulb,
  MapPin,
  Plane,
  Route,
  Ruler,
  Ship,
  Store,
  Ticket,
  Timer,
  TrainFront,
  Users,
  Zap,
  type LucideIcon
} from "lucide-react"
import {
  CIRCUIT_HUB_SECTION_LABELS,
  type CircuitHubSectionId
} from "@/lib/circuit-hub-data"
import "@/styles/circuit-hub.css"

const SECTION_ICONS: Record<CircuitHubSectionId, LucideIcon> = {
  "key-facts": Info,
  races: CalendarDays,
  tickets: Ticket,
  seating: Armchair,
  "getting-there": Plane,
  "getting-around": Bus,
  "where-to-stay": BedDouble,
  "fan-tips": Users,
  "know-before-you-go": Backpack,
  faq: CircleHelp,
  sources: BookOpen
}

/** Short names for the sticky section bar. Headings keep the full label. */
export const CIRCUIT_HUB_NAV_LABELS: Record<CircuitHubSectionId, string> = {
  "key-facts": "Key facts",
  races: "Races",
  tickets: "Tickets",
  seating: "Where to sit",
  "getting-there": "Getting there",
  "getting-around": "Getting around",
  "where-to-stay": "Where to stay",
  "fan-tips": "Fan tips",
  "know-before-you-go": "Know before you go",
  faq: "FAQ",
  sources: "Sources"
}

export function HubIcon({
  icon: Icon,
  size
}: {
  icon: LucideIcon
  size?: "sm"
}) {
  return (
    <span className="ch-icon" data-size={size} aria-hidden="true">
      <Icon />
    </span>
  )
}

/**
 * One page section: an icon-led H2 under a stable id, then its content.
 * `aliases` are extra anchors older links still point at.
 */
export function HubSection({
  id,
  aliases,
  children
}: {
  id: CircuitHubSectionId
  aliases?: readonly string[]
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id} className="ch-section">
      {id === "getting-around" ? (
        <span id="getting-around-on-race-weekend" />
      ) : null}
      {aliases?.map(alias => <span key={alias} id={alias} />)}
      <div className="ch-section-head">
        <HubIcon icon={SECTION_ICONS[id]} />
        <h2 id={id} className="text-h2 font-semibold">
          {CIRCUIT_HUB_SECTION_LABELS[id]}
        </h2>
      </div>
      {children}
    </section>
  )
}

/** The icon for a key-fact or track-figure tile, from its label. */
export function factIcon(term: string): LucideIcon {
  if (/lap record/i.test(term)) return Timer
  if (/length/i.test(term)) return Ruler
  if (/turns|corners/i.test(term)) return CornerUpRight
  if (/attack mode/i.test(term)) return Zap
  if (/track type/i.test(term)) return Flag
  if (/official seller/i.test(term)) return Store
  if (/tickets/i.test(term)) return Ticket
  if (/race|weekend/i.test(term)) return CalendarDays
  if (/airport/i.test(term)) return Plane
  if (/getting there/i.test(term)) return Route
  return Info
}

/** The icon for a way of travelling, from a card title or transport mode. */
export function travelIcon(text: string): LucideIcon {
  const value = text.toLowerCase()
  if (/airport|flight|fly|plane/.test(value)) return Plane
  if (/taxi|rideshare|ride-share|uber|cab\b/.test(value)) return CarTaxiFront
  if (/park and ride|shuttle|bus|coach/.test(value)) return Bus
  if (/train|rail|tram|metro|subway|station|public transport/.test(value))
    return TrainFront
  if (/parking|park\b/.test(value)) return CircleParking
  if (/walk|foot/.test(value)) return Footprints
  if (/bike|bicycle|cycl/.test(value)) return Bike
  if (/ferry|boat|water/.test(value)) return Ship
  if (/tip/.test(value)) return Lightbulb
  if (/road|car|driv|motorway|highway/.test(value)) return Car
  if (/hotel|stay|camp|accommodation/.test(value)) return BedDouble
  return MapPin
}
