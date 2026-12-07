import type { ReactNode } from "react"
import { FanReportBlock } from "@/components/fan-reports/fan-report-block"
import {
  whatFansSayForRaceSlug,
  type WhatFansSayCredit
} from "@/content/what-fans-say"

const LINK = "underline underline-offset-4"

function Credit({ credit }: { credit: WhatFansSayCredit }) {
  const links: ReactNode[] = []
  credit.links.forEach((link, index) => {
    if (index > 0) links.push(", ")
    links.push(
      <a
        key={link.url}
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className={LINK}
      >
        {link.text}
      </a>
    )
  })
  return (
    <p
      data-what-fans-say-credit=""
      className="text-muted-foreground mt-1 text-xs leading-relaxed"
    >
      {credit.label}
      {links}
    </p>
  )
}

export function WhatFansSay({ slug }: { slug?: string | null }) {
  const block = whatFansSayForRaceSlug(slug)
  if (!block) return null
  const headingId = "what-fans-say"
  return (
    <section
      data-what-fans-say=""
      aria-labelledby={headingId}
      className="scroll-mt-race"
    >
      <FanReportBlock
        as="div"
        heading={
          <h2 id={headingId} className="text-h2 scroll-mt-race font-semibold">
            {block.heading}
          </h2>
        }
      >
        <ul className="space-y-4" data-what-fans-say-items="">
          {block.items.map((item, index) => (
            <li key={index} className="break-words">
              <p className="text-base leading-7">{item.text}</p>
              <Credit credit={item.credit} />
            </li>
          ))}
        </ul>
        {block.footer ? (
          <p
            data-what-fans-say-footer=""
            className="text-muted-foreground mt-4 border-t pt-4 text-sm italic"
          >
            {block.footer}
          </p>
        ) : null}
      </FanReportBlock>
    </section>
  )
}
