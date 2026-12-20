import Link from "next/link"
import { INDYCAR_CIRCUIT_ANCHOR, indyCarSectionId } from "./indycar-format"
import { IndyCarSection } from "./indycar-section"

/**
 * The IndyCar guides, in the same order as the Guides list on the IndyCar
 * race pages: the trip-cost guide for this circuit first, then the series
 * guides.
 */
export const INDYCAR_RELATED_GUIDES: readonly {
  slug: string
  title: string
}[] = [
  {
    slug: "indycar-race-trip-cost-2027",
    title: "How much does an IndyCar race trip cost in 2027?"
  },
  {
    slug: "indianapolis-500-2027-first-timer-guide",
    title: "Indianapolis 500 2027 first-timer guide"
  },
  {
    slug: "indycar-2027-ticket-on-sale-dates",
    title: "IndyCar 2027 tickets: on-sale dates and prices for every race"
  },
  {
    slug: "which-race-first-2027",
    title:
      "Your first race: F1, MotoGP, Le Mans, Formula E, Indy 500 or NASCAR?"
  }
]

const LINK = "underline underline-offset-4"

/** "Related guides" block in the IndyCar section of a circuit hub. */
export function IndyCarRelatedGuides({
  anchorPrefix = INDYCAR_CIRCUIT_ANCHOR,
  labelPrefixId,
  guides = INDYCAR_RELATED_GUIDES
}: {
  anchorPrefix?: string
  labelPrefixId?: string
  /** The guides to list, when a page leaves some out. */
  guides?: readonly { slug: string; title: string }[]
}) {
  return (
    <IndyCarSection
      id={indyCarSectionId(anchorPrefix, "related-guides")}
      title="Related guides"
      labelPrefixId={labelPrefixId}
    >
      <ul data-indycar-related-guides="" className="max-w-[70ch] space-y-2">
        {guides.map(guide => (
          <li key={guide.slug} className="break-words">
            <Link href={`/guides/${guide.slug}`} className={LINK}>
              {guide.title}
            </Link>
          </li>
        ))}
      </ul>
    </IndyCarSection>
  )
}
