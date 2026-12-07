import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { canonicalUrl } from "@/lib/site-metadata"

type JsonLd = Record<string, unknown>

function faqEntities(venue: IndyCarVenue): JsonLd[] {
  return (venue.faq ?? []).map(item => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer }
  }))
}

/**
 * Adds the IndyCar FAQ to a circuit page's structured data. A page carries one
 * FAQPage, so when the circuit already has one the IndyCar questions are
 * appended to it and nothing existing is changed or removed. Otherwise a
 * FAQPage is added. The same array drives the visible FAQ cards.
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
    "@id": `${canonicalUrl(hubPath)}#faq`,
    mainEntity: entities
  })
  return output
}
