import type { ReactNode } from "react"
import { MapPin, Tv, Ticket, Umbrella } from "lucide-react"
import type { PublicGrandstand } from "@/content/grandstand-card-overrides"
import {
  OFFICIAL_FACTS_CHECKED,
  formatCheckedDate,
  formatOfficialPrice,
  officialPriceContext,
  type OfficialPrice
} from "@/lib/grandstand-official-facts"
import {
  ROOF_COVER_LABEL,
  SCREEN_CARD_LABEL,
  roofStatus,
  screenStatus
} from "@/lib/grandstand-flags"

const CHECKED_ON = formatCheckedDate(OFFICIAL_FACTS_CHECKED)

export const NOT_STATED_LABEL = `Not stated on the official pages (checked ${CHECKED_ON})`
export const NO_PRICE_LABEL = `No price listed on the official page (checked ${CHECKED_ON})`

/** The official name, when it is not just our name written differently. */
export function differingOfficialName(
  ourName: string,
  officialName: string | undefined
): string | null {
  if (!officialName) return null
  const flat = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "")
  const ours = flat(ourName)
  const theirs = flat(officialName)
  if (!theirs || ours.includes(theirs) || theirs.includes(ours)) return null
  return officialName
}

function SourceLink({ url, label }: { url: string; label: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-2"
    >
      {label}
    </a>
  )
}

function Tile({
  fact,
  label,
  icon,
  missing,
  children
}: {
  fact: string
  label: string
  icon: ReactNode
  missing: boolean
  children: ReactNode
}) {
  return (
    <div
      data-official-tile={fact}
      data-missing={missing ? "true" : undefined}
      className="bg-muted/40 min-w-0 rounded-md border p-3"
    >
      <p
        data-fact={fact}
        className="text-muted-foreground text-small flex items-center gap-1.5 font-medium"
      >
        <span aria-hidden="true" className="text-primary">
          {icon}
        </span>
        {label}
      </p>
      <div
        className={
          missing
            ? "text-muted-foreground text-small mt-1"
            : "text-foreground mt-1 text-base font-medium"
        }
      >
        {children}
      </div>
    </div>
  )
}

function PriceValue({ price }: { price: OfficialPrice }) {
  return (
    <>
      <span data-official-price="">{formatOfficialPrice(price)}</span>
      <span className="text-muted-foreground text-small block font-normal">
        {officialPriceContext(price)}
        {price.editionNote ? ` · ${price.editionNote}` : null}
      </span>
    </>
  )
}

/**
 * The facts a stand's official page states, as four tiles, each with what the
 * page said. A fact the pages do not state says so with the check date.
 */
export function OfficialStandFacts({
  grandstand
}: {
  grandstand: PublicGrandstand
}) {
  const official = grandstand.official
  if (!official) return null

  const roof = roofStatus(grandstand)
  const screen = screenStatus(grandstand)
  // One link per source name: two pages of the same site read as one source.
  const sources = new Map<string, string>()
  const note = (source?: { sourceUrl: string; sourceLabel: string }) => {
    if (source && !sources.has(source.sourceLabel)) {
      sources.set(source.sourceLabel, source.sourceUrl)
    }
  }
  note(official.location)
  note(official.cover)
  note(official.screen)
  note(official.price)

  return (
    <div data-official-facts="" className="space-y-2">
      <div className="grid gap-3 sm:grid-cols-2">
        <Tile
          fact="position"
          label="Position"
          icon={<MapPin className="size-4" />}
          missing={!official.location}
        >
          {official.location ? official.location.value : NOT_STATED_LABEL}
        </Tile>
        <Tile
          fact="cover"
          label="Cover"
          icon={<Umbrella className="size-4" />}
          missing={roof === "unconfirmed"}
        >
          {roof === "unconfirmed" ? NOT_STATED_LABEL : ROOF_COVER_LABEL[roof]}
        </Tile>
        <Tile
          fact="screen"
          label="Screen"
          icon={<Tv className="size-4" />}
          missing={screen === "unconfirmed"}
        >
          {screen === "unconfirmed"
            ? NOT_STATED_LABEL
            : SCREEN_CARD_LABEL[screen]}
        </Tile>
        <Tile
          fact="price"
          label="Official price"
          icon={<Ticket className="size-4" />}
          missing={!official.price}
        >
          {official.price ? (
            <PriceValue price={official.price} />
          ) : (
            NO_PRICE_LABEL
          )}
        </Tile>
      </div>
      <p className="attribution" data-official-sources="">
        Checked {CHECKED_ON}
        {sources.size > 0 ? ": " : ": the official pages state none of these."}
        {Array.from(sources, ([label, url], index) => (
          <span key={url}>
            {index > 0 ? ", " : null}
            <SourceLink url={url} label={label} />
          </span>
        ))}
      </p>
    </div>
  )
}
