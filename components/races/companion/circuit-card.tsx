import type { CircuitNote } from "@/lib/companion/schemas"
import { formatBagSize } from "@/lib/companion/format"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { measured } from "@/components/units/measure"
import { CompanionCard, Freshness, SourceLinks } from "./companion-parts"

type NoteTopic = CircuitNote["notes"][number]["topic"]

const TOPIC_LABEL: Record<NoteTopic, string> = {
  terrain: "Terrain",
  walking: "Walking",
  shade_and_shelter: "Shade and shelter",
  signal: "Phone signal",
  other: "Good to know"
}

/** The organiser's bag policy, with the page it was read on. */
function BagPolicy({
  policy
}: {
  policy: NonNullable<CircuitNote["bag_policy"]>
}) {
  const size = policy.size_limit
  const bans = policy.prohibited_items
  const allowed = policy.allowed_items
  return (
    <div className="rc-aside" data-companion-bag-policy="">
      <h4>Official bag policy</h4>
      <p>
        Applies to: {policy.event_scope}
        {policy.edition_year ? ` (${policy.edition_year} edition)` : ""}.
        {policy.edition_year === null
          ? " The page does not say which year it covers, so check for an update."
          : ""}
      </p>
      <p>
        {size.status === "limit"
          ? `Largest bag allowed: ${formatBagSize(size.max_length_cm, size.max_width_cm, size.max_height_cm)}.`
          : "The organiser publishes no bag size limit."}
      </p>
      {policy.other_rules.length > 0 ? (
        <ul className="rc-list">
          {policy.other_rules.map(rule => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      ) : null}
      <MoreDisclosure
        label="banned and allowed items"
        summary={`Show banned${allowed.length > 0 ? " and allowed" : ""} items (${bans.length + allowed.length})`}
        name="bag-policy-items"
      >
        <h5>Not allowed</h5>
        <ul className="rc-list">
          {bans.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {allowed.length > 0 ? (
          <>
            <h5>Allowed</h5>
            <ul className="rc-list">
              {allowed.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        ) : null}
      </MoreDisclosure>
      <Freshness day={policy.verified_at} sources={[policy.source]} />
    </div>
  )
}

/**
 * What the organiser's own pages say about getting in and around the circuit:
 * terrain, walking, shade and signal, then the dated bag policy. A circuit
 * with neither shows no card. A bag policy is never guessed.
 */
export function CircuitCard({ circuitNotes }: { circuitNotes: CircuitNote }) {
  const { bag_policy: policy, notes } = circuitNotes
  if (!policy && notes.length === 0) return null
  return (
    <CompanionCard id="circuit" title="At the circuit">
      {notes.length > 0 ? (
        <ul className="rc-notes" data-companion-circuit-notes="">
          {notes.map(note => (
            <li key={`${note.topic}-${note.text}`} data-topic={note.topic}>
              <span className="rc-item-name">{TOPIC_LABEL[note.topic]}</span>
              <span className="rc-item-reason">{measured(note.text)}</span>
              <span className="rc-fresh">
                <span>Source:</span>
                <SourceLinks sources={[note.source]} />
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {policy ? <BagPolicy policy={policy} /> : null}
    </CompanionCard>
  )
}
