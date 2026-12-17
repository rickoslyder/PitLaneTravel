import type { ReactNode } from "react"
import type {
  IndyCarFanSection,
  IndyCarLink
} from "@/content/indycar-venues/types"
import { FanReportBlock } from "@/components/fan-reports/fan-report-block"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { indyCarSectionId } from "./indycar-format"
import { IndyCarSection } from "./indycar-section"
import { IndyCarPendingNote } from "./indycar-states"
import { IndyCarText } from "./indycar-text"

const LINK = "underline underline-offset-4"

/** "label · link, link": a report's source, as written. */
function Report({ label, links }: { label: string; links: IndyCarLink[] }) {
  const parts: ReactNode[] = []
  links.forEach((item, index) => {
    if (index > 0) parts.push(", ")
    parts.push(
      <a
        key={index}
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className={LINK}
      >
        {item.text}
      </a>
    )
  })
  return (
    <p className="text-muted-foreground text-xs leading-relaxed">
      {label}
      {parts.length > 0 ? <> · {parts}</> : null}
    </p>
  )
}

/** Fan reports in view before "Show all N fan reports". */
const VISIBLE_REPORTS = 2

function ReportCards({ cards }: { cards: IndyCarFanSection["cards"] }) {
  return (
    <ul className="space-y-3" data-indycar-fan-reports="">
      {cards.map(card => (
        <li
          key={card.title}
          className="bg-card min-w-0 space-y-2 rounded-lg border p-4"
        >
          <p className="font-semibold">{card.title}</p>
          <p className="break-words">{card.text}</p>
          {card.reports.map((report, index) => (
            <Report
              key={`${report.label}-${index}`}
              label={report.label}
              links={report.links}
            />
          ))}
        </li>
      ))}
    </ul>
  )
}

/**
 * "What fans say". With reports, they are cards inside the labelled fan
 * block, so they read as opinions. Without any, the text stands alone.
 */
export function IndyCarFanReports({
  fan,
  anchorPrefix,
  labelPrefixId
}: {
  fan: IndyCarFanSection
  anchorPrefix: string
  labelPrefixId?: string
}) {
  return (
    <IndyCarSection
      id={indyCarSectionId(anchorPrefix, fan.key)}
      title={fan.title}
      labelPrefixId={labelPrefixId}
    >
      {fan.cards.length === 0 ? (
        <IndyCarPendingNote
          title="No fan reports yet."
          className="max-w-[70ch]"
        >
          <p>{fan.intro}</p>
        </IndyCarPendingNote>
      ) : (
        <FanReportBlock note={fan.intro}>
          <ReportCards cards={fan.cards.slice(0, VISIBLE_REPORTS)} />
          {fan.cards.length > VISIBLE_REPORTS ? (
            <MoreDisclosure
              label="fan reports"
              count={fan.cards.length}
              name="fan-reports"
            >
              <ReportCards cards={fan.cards.slice(VISIBLE_REPORTS)} />
            </MoreDisclosure>
          ) : null}
          {fan.footer ? (
            <p className="text-muted-foreground mt-4 border-t pt-4 italic">
              <IndyCarText text={fan.footer} />
            </p>
          ) : null}
        </FanReportBlock>
      )}
    </IndyCarSection>
  )
}
