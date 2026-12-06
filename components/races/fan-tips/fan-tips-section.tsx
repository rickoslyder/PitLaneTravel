import React, { Fragment } from "react"
import {
  fanTipsForRace,
  fanTipsStatusParts,
  visibleFanTipSlots,
  type FanTipStatusPart,
  type FanTipsBox
} from "@/content/fan-tips"
import { FanReportBlock } from "@/components/fan-reports/fan-report-block"
import { FanTipSlotSourceLine } from "@/components/races/fan-tips/fan-tip-slot-source"

const EXTERNAL_LINK_REL = "noopener noreferrer"

export function FanTipsSection({
  slug,
  season,
  circuitName,
  seriesSlug
}: {
  slug?: string | null
  season?: number | null
  circuitName?: string | null
  seriesSlug?: string | null
}) {
  const tips = fanTipsForRace({ slug, season, circuitName, seriesSlug })
  if (!tips) return null
  return <FanTipsBoxView tips={tips} />
}

export function FanTipsBoxView({ tips }: { tips: FanTipsBox }) {
  const slots = visibleFanTipSlots(tips.slots)
  const headingId = "what-fans-wish-theyd-known"

  return (
    <section
      data-fan-tips=""
      aria-labelledby={headingId}
      className="max-w-page px-gutter mx-auto w-full min-w-0 pt-8"
    >
      <FanReportBlock
        heading={
          <h2 id={headingId} className="text-h2 font-semibold">
            {tips.heading}
          </h2>
        }
      >
        {tips.reportsNote ? (
          <p className="text-muted-foreground text-base italic">
            {tips.reportsNote}
          </p>
        ) : null}
        <p className="text-muted-foreground text-base italic">
          <FanTipStatusParts parts={fanTipsStatusParts(tips)} />
        </p>
        {tips.leads.map(lead => (
          <p key={lead} className="mt-3 text-base italic">
            {lead}
          </p>
        ))}
        {slots.map(slot => (
          <div key={slot.id} className="mt-6">
            <h3 className="text-base font-semibold">{slot.title}</h3>
            {slot.source ? (
              <FanTipSlotSourceLine source={slot.source} className="mt-1" />
            ) : null}
            <ul className="mt-2 list-disc space-y-2 pl-5 text-base leading-7">
              {slot.bullets
                .filter(bullet => bullet.trim().length > 0)
                .map(bullet => (
                  <li key={bullet}>{bullet}</li>
                ))}
            </ul>
            {slot.note ? (
              <p className="text-muted-foreground mt-3 text-base italic">
                {slot.note}
              </p>
            ) : null}
          </div>
        ))}
        <div className="mt-6 border-t pt-4">
          <p className="text-base">
            <span className="italic">{tips.footer}</span> Sources:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6">
            {tips.sources.map(source => (
              <li key={source.href}>
                <a href={source.href} target="_blank" rel={EXTERNAL_LINK_REL}>
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </FanReportBlock>
    </section>
  )
}

function FanTipStatusParts({ parts }: { parts: readonly FanTipStatusPart[] }) {
  return parts.map((part, index) => (
    <Fragment key={index}>
      {typeof part === "string" ? (
        part
      ) : (
        <a href={part.href} target="_blank" rel={EXTERNAL_LINK_REL}>
          {part.text}
        </a>
      )}
    </Fragment>
  ))
}
