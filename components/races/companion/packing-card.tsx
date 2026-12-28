import type { RacePackingList } from "@/lib/companion/packing"
import { formatCompanionDay } from "@/lib/companion/format"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { measured } from "@/components/units/measure"
import { CompanionCard, CompanionPill, SourceLinks } from "./companion-parts"

/** Race-specific items in view before the rest fold away. */
const VISIBLE_SPECIFIC_ITEMS = 5

type Item = RacePackingList["list"]["items"][number]

const CATEGORY_LABEL: Record<Item["category"], string> = {
  clothing: "Clothing",
  weather: "Weather",
  tickets_and_documents: "Tickets and documents",
  electronics: "Electronics",
  money: "Money",
  comfort: "Comfort",
  health: "Health"
}

function ItemRow({ item }: { item: Item }) {
  return (
    <li data-origin={item.origin ?? "universal"} data-basis={item.basis}>
      <span className="rc-item-name">{item.name}</span>
      <span className="rc-item-cat">{CATEGORY_LABEL[item.category]}</span>
      <span className="rc-item-reason">{measured(item.reason)}</span>
    </li>
  )
}

/**
 * The composed packing list for one race. What is specific to this race (its
 * weather, circuit rules and country) is in view with the reason for each item.
 * The everyday basics sit behind a closed disclosure and stay in the page. A
 * list that has not been reviewed yet says so.
 */
export function PackingCard({ packing }: { packing: RacePackingList }) {
  const { list, race, climate } = packing
  const specific = list.items.filter(
    item => item.origin !== undefined && item.origin !== "universal"
  )
  const basics = list.items.filter(
    item => item.origin === undefined || item.origin === "universal"
  )
  const draft = list.review_status === "draft"
  return (
    <CompanionCard id="packing" title="Packing list">
      <p>
        {draft ? (
          <CompanionPill tone="warn">Draft list</CompanionPill>
        ) : (
          <CompanionPill>Reviewed list</CompanionPill>
        )}
      </p>
      <p className="rc-lede" data-companion-packing="">
        Built for the {race.event} in {climate.month_name}.{" "}
        {specific.length > 0
          ? `${specific.length} ${specific.length === 1 ? "item comes" : "items come"} from this race's weather, circuit and country, each with its reason.`
          : "Everything here is a basic for any race trip."}
      </p>
      {draft ? (
        <p className="rc-note" data-companion-draft="">
          This list is a draft. It is built from the same sources as our
          reviewed lists and is checked once race weekend is within six months.
          Treat it as a starting point and check the organiser&apos;s rules
          before you travel.
        </p>
      ) : null}
      {specific.length > 0 ? (
        <ul className="rc-items" data-companion-items="specific">
          {specific.slice(0, VISIBLE_SPECIFIC_ITEMS).map(item => (
            <ItemRow key={`${item.origin}-${item.name}`} item={item} />
          ))}
        </ul>
      ) : null}
      {specific.length > VISIBLE_SPECIFIC_ITEMS ? (
        <MoreDisclosure
          label="more race-specific items"
          summary={`Show ${specific.length - VISIBLE_SPECIFIC_ITEMS} more race-specific ${specific.length - VISIBLE_SPECIFIC_ITEMS === 1 ? "item" : "items"}`}
          name="packing-specific"
        >
          <ul className="rc-items" data-companion-items="specific-more">
            {specific.slice(VISIBLE_SPECIFIC_ITEMS).map(item => (
              <ItemRow key={`${item.origin}-${item.name}`} item={item} />
            ))}
          </ul>
        </MoreDisclosure>
      ) : null}
      {basics.length > 0 ? (
        <MoreDisclosure
          label="the basics"
          summary={`Show the ${basics.length} everyday basics`}
          name="packing-basics"
        >
          <ul className="rc-items" data-companion-items="basics">
            {basics.map(item => (
              <ItemRow key={item.name} item={item} />
            ))}
          </ul>
        </MoreDisclosure>
      ) : null}
      <MoreDisclosure
        label="where this list comes from"
        summary={`Show where this list comes from (${list.sources.length})`}
        name="packing-sources"
      >
        <p className="rc-fresh" data-companion-freshness="">
          <SourceLinks sources={list.sources} />
        </p>
      </MoreDisclosure>
      <p className="rc-fresh" data-companion-freshness="">
        <span>
          Checked{" "}
          <time dateTime={list.verified_at}>
            {formatCompanionDay(list.verified_at)}
          </time>
        </span>
      </p>
    </CompanionCard>
  )
}
