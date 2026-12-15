import type { ReactNode } from "react"
import { Armchair, Map, Store, Tag, Tv, Umbrella } from "lucide-react"
import type { PublicGrandstand } from "@/content/grandstand-card-overrides"
import {
  OFFICIAL_FACTS_CHECKED,
  formatCheckedDate,
  formatOfficialPrice,
  officialCircuitFacts,
  officialPriceContext,
  lowestListedPrice
} from "@/lib/grandstand-official-facts"
import { grandstandComparedPhrase } from "@/lib/grandstand-copy"

const CHECKED_ON = formatCheckedDate(OFFICIAL_FACTS_CHECKED)

function Glance({
  fact,
  label,
  icon,
  children
}: {
  fact: string
  label: string
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <div
      data-glance={fact}
      className="bg-card min-w-0 space-y-1 rounded-lg border p-4"
    >
      <p className="text-muted-foreground text-small flex items-center gap-1.5 font-medium">
        <span aria-hidden="true" className="text-primary">
          {icon}
        </span>
        {label}
      </p>
      <div className="text-foreground text-lg font-semibold">{children}</div>
    </div>
  )
}

function Sub({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground text-small font-normal">{children}</p>
  )
}

function ExternalLink({
  href,
  children
}: {
  href: string
  children: ReactNode
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary underline underline-offset-4"
    >
      {children}
    </a>
  )
}

/**
 * The facts a fan wants before reading any stand: how many stands, what the
 * official pages confirm about roofs and screens, where the official map and
 * seller are, and the lowest price listed. Every figure is from the official
 * pages read on the date shown.
 */
export function GrandstandAtAGlance({
  circuitSlug,
  grandstands
}: {
  circuitSlug: string
  grandstands: readonly PublicGrandstand[]
}) {
  const facts = officialCircuitFacts(circuitSlug)
  const total = grandstands.length
  const lowest = lowestListedPrice(circuitSlug)
  const covered = grandstands.filter(
    stand =>
      stand.official?.cover != null &&
      stand.official.cover.value !== "uncovered"
  ).length
  const screens = grandstands.filter(
    stand => stand.official?.screen?.value === "yes"
  ).length

  return (
    <section
      data-grandstand-glance=""
      aria-label="At a glance"
      className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
    >
      <Glance
        fact="stands"
        label="Stands compared"
        icon={<Armchair className="size-4" />}
      >
        {total}
        <Sub>{grandstandComparedPhrase(total)} below</Sub>
      </Glance>
      {facts ? (
        <>
          <Glance
            fact="map"
            label="Official seating map"
            icon={<Map className="size-4" />}
          >
            {facts.seatingMap ? (
              <ExternalLink href={facts.seatingMap.url}>
                {facts.seatingMap.label}
              </ExternalLink>
            ) : (
              <span className="text-muted-foreground text-base font-medium">
                None published
              </span>
            )}
            <Sub>
              {facts.seatingMap
                ? `Checked ${CHECKED_ON}`
                : `No public stand map found (checked ${CHECKED_ON})`}
            </Sub>
          </Glance>
          <Glance
            fact="seller"
            label="Official seller"
            icon={<Store className="size-4" />}
          >
            {facts.seller ? (
              <ExternalLink href={facts.seller.url}>
                {facts.seller.name}
              </ExternalLink>
            ) : (
              <span className="text-muted-foreground text-base font-medium">
                Not found
              </span>
            )}
            <Sub>Prices checked {CHECKED_ON}</Sub>
          </Glance>
          <Glance
            fact="lowest-price"
            label="Lowest price listed"
            icon={<Tag className="size-4" />}
          >
            {lowest ? (
              <>
                {formatOfficialPrice(lowest.price)}
                <Sub>
                  {officialPriceContext(lowest.price)}
                  {lowest.price.editionNote
                    ? ` · ${lowest.price.editionNote}`
                    : ""}
                </Sub>
              </>
            ) : (
              <>
                <span className="text-muted-foreground text-base font-medium">
                  No price listed
                </span>
                <Sub>The official seller lists none (checked {CHECKED_ON})</Sub>
              </>
            )}
          </Glance>
          <Glance
            fact="covered"
            label="Roof confirmed"
            icon={<Umbrella className="size-4" />}
          >
            {covered} of {total}
            <Sub>stands the official pages call covered or partly covered</Sub>
          </Glance>
          <Glance
            fact="screens"
            label="Screen confirmed"
            icon={<Tv className="size-4" />}
          >
            {screens} of {total}
            <Sub>stands the official pages say have a big screen in view</Sub>
          </Glance>
        </>
      ) : null}
    </section>
  )
}
