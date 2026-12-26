import Link from "next/link"
import { ArrowRight, Minus, Plus } from "lucide-react"
import { OpenFromBreakpoint } from "@/components/open-from-breakpoint"
import { siteCopy } from "@/config/site-copy"
import { buildSiteFaq, type SiteFaqLink } from "@/lib/site-faq"

const QUESTIONS: readonly { question: string; link?: SiteFaqLink }[] = [
  { question: "Is my ticket real?" },
  { question: "What if the race is moved or cancelled?" },
  {
    question: "Can I see what a grandstand is like before I buy?",
    link: { href: "/circuits/grandstands", label: "Circuit guides" }
  },
  { question: "How current is a ticket status?" },
  { question: "How do I sort flights and a hotel?" }
]

export function homeFaqItems(packagesLive: boolean) {
  const copy = siteCopy(packagesLive)
  const faqPage = buildSiteFaq(copy).flatMap(section => section.items)
  const pool = [...faqPage, ...copy.homeFaqs]
  return {
    total: faqPage.length,
    items: QUESTIONS.map(({ question, link }) => ({
      question,
      link,
      answer: pool.find(item => item.question === question)!.answer
    }))
  }
}

export function HomeFaq({ packagesLive }: { packagesLive: boolean }) {
  const { items, total } = homeFaqItems(packagesLive)
  return (
    <div id="faq" className="hp-faq">
      <div>
        <p className="rg-eyebrow">Questions</p>
        <h2 className="rg-h2" id="faq-title">
          Before you buy
        </h2>
        <p className="rg-lead">What fans ask before a race weekend.</p>
        <Link className="rg-link hp-arrow" href="/faq">
          All {total} questions
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <div className="hp-faq-list">
        {items.map((item, index) => (
          <details
            key={item.question}
            // The first row is open from 640px; phones close it before paint.
            open={index === 0}
            {...(index === 0 ? { "data-open-from": "640" } : {})}
            suppressHydrationWarning
          >
            <summary>
              <span>{item.question}</span>
              <Plus aria-hidden="true" className="hp-faq-plus" />
              <Minus aria-hidden="true" className="hp-faq-minus" />
            </summary>
            <div className="hp-faq-answer">
              <p>{item.answer}</p>
              {item.link ? (
                <Link className="rg-link" href={item.link.href}>
                  {item.link.label}
                </Link>
              ) : null}
            </div>
          </details>
        ))}
        <OpenFromBreakpoint />
      </div>
    </div>
  )
}
