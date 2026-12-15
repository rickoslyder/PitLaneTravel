import { ChevronDown } from "lucide-react"
import Link from "next/link"
import type { SiteFaqSection } from "@/lib/site-faq"

/**
 * The FAQ as plain `details` elements, so every answer is in the HTML the
 * server sends, whether or not the visitor opens it.
 */
export function FaqSections({
  sections
}: {
  sections: readonly SiteFaqSection[]
}) {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
      <nav
        aria-label="Question topics"
        className="min-w-0 lg:sticky lg:top-24 lg:self-start"
      >
        <p className="text-muted-foreground text-small font-medium uppercase tracking-wide">
          Topics
        </p>
        <ul className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:flex-nowrap lg:gap-1">
          {sections.map(section => (
            <li key={section.id} className="min-w-0">
              <a
                href={`#faq-${section.id}`}
                className="hover:bg-muted text-foreground inline-flex min-h-11 w-full items-center justify-between gap-3 rounded-full border px-4 py-2 text-sm lg:min-h-0 lg:rounded-md lg:border-transparent lg:px-3 lg:py-1.5"
              >
                {section.title}
                <span className="text-muted-foreground">
                  {section.items.length}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-10">
        {sections.map(section => (
          <section
            key={section.id}
            id={`faq-${section.id}`}
            aria-labelledby={`faq-${section.id}-title`}
            className="scroll-mt-24 space-y-4"
          >
            <header className="space-y-1">
              <h2
                id={`faq-${section.id}-title`}
                className="text-h2 text-foreground font-bold"
              >
                {section.title}
              </h2>
              <p className="text-muted-foreground">{section.blurb}</p>
            </header>
            <div className="bg-card divide-y rounded-xl border">
              {section.items.map(item => (
                <details key={item.question} className="group px-4 sm:px-6">
                  <summary className="text-foreground flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left font-medium [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <ChevronDown
                      aria-hidden
                      className="text-muted-foreground size-4 shrink-0 transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <div className="text-muted-foreground max-w-reading space-y-3 pb-5">
                    <p>{item.answer}</p>
                    {item.links && item.links.length > 0 ? (
                      <p className="text-small flex flex-wrap gap-x-4 gap-y-1">
                        {item.links.map(link => (
                          <Link
                            key={link.href}
                            href={link.href}
                            className="text-primary font-medium underline-offset-4 hover:underline"
                          >
                            {link.label} →
                          </Link>
                        ))}
                      </p>
                    ) : null}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
