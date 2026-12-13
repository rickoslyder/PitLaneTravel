import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { canonicalUrl } from "@/lib/site-metadata"
import { INDYCAR_CIRCUIT_ANCHOR, indyCarSectionId } from "./indycar-format"
import { indyCarPlainText } from "./indycar-text"

type JsonLd = Record<string, unknown>

function faqEntities(venue: IndyCarVenue): JsonLd[] {
  return (venue.circuitGuide?.faq ?? []).map(item => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: indyCarPlainText(item.answer)
    }
  }))
}

/**
 * Adds the IndyCar FAQ of a circuit page's IndyCar block to its structured
 * data. A page carries one FAQPage, so when the circuit already has one the
 * IndyCar questions are appended to it and nothing existing is changed or
 * removed. Otherwise a FAQPage is added. The same items drive the visible
 * FAQ cards.
 */
export function withIndyCarFaqJsonLd(
  jsonLd: readonly JsonLd[],
  venue: IndyCarVenue | null | undefined,
  hubPath: string
): JsonLd[] {
  const output = [...jsonLd]
  if (!venue || venue.status !== "built") return output
  const entities = faqEntities(venue)
  if (entities.length === 0) return output

  const index = output.findIndex(item => item["@type"] === "FAQPage")
  if (index >= 0) {
    const existing = output[index]
    const current = Array.isArray(existing.mainEntity)
      ? (existing.mainEntity as JsonLd[])
      : []
    output[index] = { ...existing, mainEntity: [...current, ...entities] }
    return output
  }
  output.push({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${canonicalUrl(hubPath)}#${indyCarSectionId(INDYCAR_CIRCUIT_ANCHOR, "faq")}`,
    mainEntity: entities
  })
  return output
}
