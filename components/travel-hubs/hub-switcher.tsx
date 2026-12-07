import Link from "next/link"
import type { TravelHubSlug } from "@/lib/travel-hubs"
import { TRAVEL_HUB_SLUGS, getTravelHub } from "@/lib/travel-hubs"
import { cn } from "@/lib/utils"

const LABELS: Record<TravelHubSlug, string> = {
  flights: "Flights",
  hotels: "Hotels",
  transport: "Transport"
}

export function HubSwitcher({ current }: { current: TravelHubSlug }) {
  return (
    <nav aria-label="Travel hubs" className="flex flex-wrap gap-2">
      {TRAVEL_HUB_SLUGS.map(slug => {
        const hub = getTravelHub(slug)
        const active = slug === current
        return (
          <Link
            key={slug}
            href={hub.pathname}
            aria-current={active ? "page" : undefined}
            className={cn(
              "text-small focus-visible:ring-foreground rounded-full px-3 py-1 font-semibold ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
              active
                ? "bg-foreground text-background ring-foreground"
                : "bg-card text-foreground ring-border hover:bg-muted"
            )}
          >
            {LABELS[slug]}
          </Link>
        )
      })}
    </nav>
  )
}
