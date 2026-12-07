import type { IndyCarFaqItem } from "@/content/indycar-venues/types"
import { INDYCAR_CIRCUIT_ANCHOR, indyCarSectionId } from "./indycar-format"
import { IndyCarSection } from "./indycar-section"
import { IndyCarText } from "./indycar-text"

/** FAQ as cards. The same items feed the FAQPage structured data. */
export function IndyCarFaq({
  items,
  anchorPrefix = INDYCAR_CIRCUIT_ANCHOR
}: {
  items: readonly IndyCarFaqItem[]
  anchorPrefix?: string
}) {
  if (items.length === 0) return null
  return (
    <IndyCarSection id={indyCarSectionId(anchorPrefix, "faq")} title="FAQ">
      <dl data-indycar-faq="" className="grid max-w-3xl gap-3">
        {items.map(item => (
          <div
            key={item.question}
            className="bg-card min-w-0 space-y-2 rounded-lg border p-4"
          >
            <dt className="font-semibold">{item.question}</dt>
            <dd className="break-words">
              <IndyCarText text={item.answer} />
            </dd>
          </div>
        ))}
      </dl>
    </IndyCarSection>
  )
}
