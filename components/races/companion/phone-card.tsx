import type { PracticalityNote } from "@/lib/companion/schemas"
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
 */
export function PhoneCard({
  connectivity,
  apps
}: {
  connectivity: PracticalityNote[]
  apps: PracticalityNote[]
}) {
  const count = connectivity.length + apps.length
  if (count === 0) return null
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
