import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { INDYCAR_SECTION_IDS, hasItems } from "./indycar-format"
import { IndyCarSection } from "./indycar-section"

/** FAQ as cards. The same array feeds the FAQPage structured data. */
export function IndyCarFaq({ venue }: { venue: IndyCarVenue }) {
  const faq = hasItems(venue.faq) ? venue.faq : null
  if (!faq) return null
  return (
    <IndyCarSection id={INDYCAR_SECTION_IDS.faq} title="IndyCar FAQ">
      <dl data-indycar-faq="" className="grid max-w-3xl gap-3">
        {faq.map(item => (
          <div
            key={item.question}
            className="bg-card min-w-0 space-y-2 rounded-lg border p-4"
          >
            <dt className="font-semibold">{item.question}</dt>
            <dd className="break-words">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </IndyCarSection>
  )
}
