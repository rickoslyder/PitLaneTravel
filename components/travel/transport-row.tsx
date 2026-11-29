import type { TravelHubTransportFact } from "@/lib/travel-hub-circuits"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"

export function TransportRow({
  fact,
  extras
}: {
  fact: TravelHubTransportFact
  extras?: string[]
}) {
  return (
    <div>
      <p className="text-muted-foreground text-[0.8125rem] font-semibold uppercase tracking-wider">
        Last leg
      </p>
      <p className="text-small mt-1 font-medium leading-5">
        {fact.href ? (
          <a
            href={fact.href}
            target={fact.href.startsWith("https://") ? "_blank" : undefined}
            rel={
              fact.href.startsWith("https://")
                ? "noopener noreferrer"
                : undefined
            }
            className="underline underline-offset-2"
          >
            {fact.label}
          </a>
        ) : (
          fact.label
        )}
      </p>
      {extras && extras.length > 1 ? (
        <ul className="text-muted-foreground mt-1 list-disc space-y-0.5 pl-5 text-[0.8125rem] leading-5">
          {extras.slice(1).map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      {fact.href ? (
        <p className="sr-only">{TRAVEL_HUB_UI.officialTravel}</p>
      ) : null}
    </div>
  )
}
