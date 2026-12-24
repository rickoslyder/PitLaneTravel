import type { Country, PracticalityNote } from "@/lib/companion/schemas"
import { joinWithAnd } from "@/lib/companion/format"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { CompanionCard, Freshness } from "./companion-parts"

function NoteBlock({ note }: { note: PracticalityNote }) {
  return (
    <div className="rc-aside" data-companion-note={note.kind}>
      <h4>{note.title}</h4>
      {note.applies_to_origins ? (
        <p className="rc-note">
          For travellers from {joinWithAnd(note.applies_to_origins)}.
        </p>
      ) : null}
      <p>{note.body}</p>
      <Freshness day={note.verified_at} sources={note.sources} />
    </div>
  )
}

/**
 * Mobile data, eSIM and SIM notes, and the local taxi, food and transit apps.
 * Every note is a sourced record and nothing here links to a seller: an
 * affiliate link belongs in the travel section, where it is disclosed.
 *
 * A country with no sourced note yet still gets the card, so no race page lacks
 * it: it says so plainly, points at the carrier's roaming terms, and repeats
 * the country's sourced emergency number. It states no coverage, price or app
 * that a source does not.
 */
export function PhoneCard({
  connectivity,
  apps,
  country
}: {
  connectivity: PracticalityNote[]
  apps: PracticalityNote[]
  country: Country | null
}) {
  const count = connectivity.length + apps.length
  if (count === 0) {
    return country ? <PhoneFallback country={country} /> : null
  }
  return (
    <CompanionCard id="phone" title="Phone, data and local apps">
      <p className="rc-lede">
        {connectivity.length > 0 && apps.length > 0
          ? "Mobile data and SIM notes, plus the apps locals use to get around."
          : connectivity.length > 0
            ? "Mobile data and SIM notes from official sources."
            : "The apps locals use to get around, from official sources."}
      </p>
      <MoreDisclosure
        label="phone and app notes"
        summary={`Show phone and app notes (${count})`}
        name="phone-notes"
      >
        <div className="rc-asides">
          {connectivity.map(note => (
            <NoteBlock key={note.id} note={note} />
          ))}
          {apps.map(note => (
            <NoteBlock key={note.id} note={note} />
          ))}
        </div>
      </MoreDisclosure>
    </CompanionCard>
  )
}

function PhoneFallback({ country }: { country: Country }) {
  return (
    <CompanionCard id="phone" title="Phone, data and local apps">
      <p className="rc-lede" data-companion-phone-fallback="">
        We have no sourced mobile data, SIM or local app notes for this country
        yet. Before you travel, check your carrier&apos;s international roaming
        terms and whether it offers an eSIM or travel plan.
      </p>
      <p className="rc-lede">
        Emergency number:{" "}
        <a
          href={`tel:${country.emergency.general}`}
          className="rc-tel"
          aria-label={`Call emergency number ${country.emergency.general}`}
        >
          {country.emergency.general}
        </a>
        . Its sources are listed under the country facts below.
      </p>
      <Freshness day={country.verified_at} label="Emergency number checked" />
    </CompanionCard>
  )
}
