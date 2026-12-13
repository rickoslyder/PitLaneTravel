import { Fragment } from "react"
import { Card } from "@/components/ui/card"
import { FanReportBlock } from "@/components/fan-reports/fan-report-block"
import { guideHeadingId } from "@/components/guides/guide-figures"

const EXTERNAL_LINK_REL = "noopener noreferrer"

export type GuideFanReportSource = {
  label: string
  href: string
}

export type GuideFanReport = {
  date: string
  sources: readonly GuideFanReportSource[]
}

export type GuideFanReportItem = {
  title: string
  body: string
  reports: readonly GuideFanReport[]
}

export type GuideFanReportBox = {
  heading: string
  note: string
  items: readonly GuideFanReportItem[]
  footer: string
}

function reportKey(report: GuideFanReport): string {
  return `${report.date}:${report.sources.map(source => source.href).join(",")}`
}

export function GuideFanReports({ block }: { block: GuideFanReportBox }) {
  const headingId = guideHeadingId(block.heading)

  return (
    <FanReportBlock
      as="section"
      labelledBy={headingId}
      className="my-6"
      heading={
        <h2 id={headingId} className="text-h2 font-semibold">
          {block.heading}
        </h2>
      }
      note={block.note}
    >
      <div className="grid gap-4 md:grid-cols-2">
        {block.items.map(item => (
          <Card key={item.title} className="flex flex-col gap-2 p-4">
            <h3 className="text-base font-semibold">{item.title}</h3>
            <p className="leading-7">{item.body}</p>
            <ul className="text-muted-foreground mt-auto space-y-1 border-t pt-3 text-xs leading-5">
              {item.reports.map(report => (
                <li key={reportKey(report)}>
                  Fan report · {report.date} ·{" "}
                  {report.sources.map((source, index) => (
                    <Fragment key={source.href}>
                      {index > 0 ? ", " : null}
                      <a
                        href={source.href}
                        target="_blank"
                        rel={EXTERNAL_LINK_REL}
                        className="underline-offset-2 hover:underline"
                      >
                        {source.label}
                      </a>
                    </Fragment>
                  ))}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
      <p className="text-muted-foreground mt-6 border-t pt-4 italic">
        {block.footer}
      </p>
    </FanReportBlock>
  )
}
