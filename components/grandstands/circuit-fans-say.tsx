import { Fragment } from "react"
import {
  GRANDSTAND_FAN_NOTE_FOOTER,
  type CircuitFanNote,
  type GrandstandFanLine
} from "@/content/grandstand-fan-notes"
import { FanReportBlock } from "@/components/fan-reports/fan-report-block"

const EXTERNAL_LINK_REL = "noopener noreferrer"

export function FanSayAttribution({ line }: { line: GrandstandFanLine }) {
  return (
    <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
      Fan report · {line.year} ·{" "}
      <a
        href={line.sourceUrl}
        target="_blank"
        rel={EXTERNAL_LINK_REL}
        className="break-all underline-offset-2 hover:underline"
      >
        {line.sourceLabel}
      </a>
    </p>
  )
}

export function FanSayLines({
  lines
}: {
  lines: readonly GrandstandFanLine[]
}) {
  if (lines.length === 0) return null
  return (
    <div data-fans-say="" className="min-w-0 text-base">
      <FanReportBlock compact note={null}>
        <p className="text-sm font-semibold">What fans say</p>
        <ul className="mt-2 space-y-3 leading-relaxed">
          {lines.map(line => (
            <li key={`${line.year}:${line.sourceUrl}:${line.text}`}>
              <p>{line.text}</p>
              <FanSayAttribution line={line} />
            </li>
          ))}
        </ul>
      </FanReportBlock>
    </div>
  )
}

export function CircuitFansSay({
  notes
}: {
  notes: readonly CircuitFanNote[]
}) {
  if (notes.length === 0) return null
  const headingId = "fans-say"

  return (
    <section
      data-fans-say-circuit=""
      aria-labelledby={headingId}
      className="max-w-reading min-w-0"
    >
      <FanReportBlock
        heading={
          <h2 id={headingId} className="text-h2 font-semibold">
            What fans say
          </h2>
        }
      >
        <ul className="list-disc space-y-3 pl-5 text-base">
          {notes.map(note =>
            note.kind === "fan" ? (
              <li key={`${note.year}:${note.sourceUrl}:${note.text}`}>
                <p>{note.text}</p>
                <FanSayAttribution line={note} />
              </li>
            ) : (
              <li key="pit-lane-calendar">
                <p>
                  {note.parts.map((part, index) =>
                    typeof part === "string" ? (
                      <Fragment key={index}>{part}</Fragment>
                    ) : (
                      <a
                        key={index}
                        href={part.href}
                        target="_blank"
                        rel={EXTERNAL_LINK_REL}
                        className="break-all"
                      >
                        {part.text}
                      </a>
                    )
                  )}{" "}
                  ({note.label})
                </p>
              </li>
            )
          )}
        </ul>
        <p className="text-muted-foreground mt-4 border-t pt-4 text-base italic">
          {GRANDSTAND_FAN_NOTE_FOOTER}
        </p>
      </FanReportBlock>
    </section>
  )
}
