import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion"
import type { IndyCarFaqItem } from "@/content/indycar-venues/types"
import { INDYCAR_CIRCUIT_ANCHOR, indyCarSectionId } from "./indycar-format"
import { IndyCarSection } from "./indycar-section"
import { IndyCarText } from "./indycar-text"
import "@/styles/indycar-venue.css"

/**
 * The questions as an accordion, the first one open. Closed answers stay in
 * the page. The same items feed the FAQPage structured data.
 */
export function IndyCarFaqAccordion({
  items
}: {
  items: readonly IndyCarFaqItem[]
}) {
  if (items.length === 0) return null
  return (
    <Accordion
      type="multiple"
      defaultValue={[items[0].question]}
      data-indycar-faq=""
      className="grid max-w-3xl gap-2"
    >
      {items.map(item => (
        <AccordionItem
          key={item.question}
          value={item.question}
          className="bg-card min-w-0 rounded-lg border px-4"
        >
          <AccordionTrigger className="min-h-11 gap-3 py-3 text-left text-base font-semibold">
            {item.question}
          </AccordionTrigger>
          <AccordionContent
            forceMount
            className="indycar-faq-answer break-words text-base"
          >
            <IndyCarText text={item.answer} />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

export function IndyCarFaq({
  items,
  anchorPrefix = INDYCAR_CIRCUIT_ANCHOR,
  labelPrefixId
}: {
  items: readonly IndyCarFaqItem[]
  anchorPrefix?: string
  labelPrefixId?: string
}) {
  if (items.length === 0) return null
  return (
    <IndyCarSection
      id={indyCarSectionId(anchorPrefix, "faq")}
      title="FAQ"
      labelPrefixId={labelPrefixId}
    >
      <IndyCarFaqAccordion items={items} />
    </IndyCarSection>
  )
}
