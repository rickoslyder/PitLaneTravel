import React, { Fragment } from "react"
import {
  bulletText,
  fanTipsForRace,
  fanTipsStatusParts,
  visibleFanTipSlots,
  type FanTipBullet,
  type FanTipKnowGroup,
  type FanTipReport,
  type FanTipStatusPart,
  type FanTipsBox
} from "@/content/fan-tips"
import { FanReportBlock } from "@/components/fan-reports/fan-report-block"
import { FanTipSlotSourceLine } from "@/components/races/fan-tips/fan-tip-slot-source"

const EXTERNAL_LINK_REL = "noopener noreferrer"
const FAN_POSTS_LABEL = "r/GrandPrixTravel"
const FAN_HEADING_ID = "what-fans-wish-theyd-known"
const KNOW_BEFORE_YOU_GO_ID = "know-before-you-go"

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

export function FanReportLine({ report }: { report: FanTipReport }) {
  const { posts } = report
  return (
    <p
      data-fan-report-line=""
      className="text-muted-foreground mt-1 text-xs leading-relaxed"
    >
      Fan report · {report.when}
      {posts.length === 0 ? null : (
        <>
          {" · "}
          {posts.length === 1 ? (
            <a
              href={posts[0].href}
              target="_blank"
              rel={EXTERNAL_LINK_REL}
              className="underline underline-offset-2"
            >
              {FAN_POSTS_LABEL}
            </a>
          ) : (
            <>
              {FAN_POSTS_LABEL}
              {": "}
              {posts.map((post, index) => (
                <Fragment key={post.href}>
                  {index > 0 ? ", " : null}
                  <a
                    href={post.href}
                    target="_blank"
                    rel={EXTERNAL_LINK_REL}
                    className="underline underline-offset-2"
                  >
                    {post.label}
                  </a>
                </Fragment>
              ))}
            </>
          )}
        </>
      )}
    </p>
  )
}

export function FanTipBulletView({ bullet }: { bullet: FanTipBullet }) {
  return (
    <>
      {bulletText(bullet)}
      {typeof bullet === "string" ? null : (
        <FanReportLine report={bullet.report} />
      )}
    </>
  )
}

export function KnowBeforeYouGoGroups({
  groups
}: {
  groups: readonly FanTipKnowGroup[]
}) {
  return (
    <>
      {groups.map(group => (
        <div key={group.id} className="mt-6">
          <h3 className="text-base font-semibold">{group.title}</h3>
          {group.intro ? <p className="mt-2 text-base">{group.intro}</p> : null}
          <ul className="mt-2 list-disc space-y-2 pl-5 text-base leading-7">
            {group.bullets.map((parts, index) => (
              <li key={index}>
                <FanTipStatusParts parts={parts} />
              </li>
            ))}
          </ul>
          {group.note ? (
            <p className="text-muted-foreground mt-3 text-base italic">
              {group.note}
            </p>
          ) : null}
          {group.sources.length > 0 ? (
            <p className="attribution mt-3">
              Source:{" "}
              {group.sources.map((source, index) => (
                <Fragment key={source.href}>
                  {index > 0
                    ? index === group.sources.length - 1
                      ? " and "
                      : ", "
                    : null}
                  <a
                    href={source.href}
                    target="_blank"
                    rel={EXTERNAL_LINK_REL}
                    className="underline underline-offset-2"
                  >
                    {source.label}
                  </a>
                </Fragment>
              ))}
              {group.sourceDetail ? `, ${group.sourceDetail}` : null}.
            </p>
          ) : null}
        </div>
      ))}
    </>
  )
}

function KnowBeforeYouGo({ tips }: { tips: FanTipsBox }) {
  const content = tips.knowBeforeYouGo
  if (!content) return null
  return (
    <section
      aria-labelledby={KNOW_BEFORE_YOU_GO_ID}
      data-know-before-you-go=""
      className="max-w-page px-gutter mx-auto w-full min-w-0 pt-8"
    >
      <div className="bg-card rounded-lg border p-5 sm:p-6">
        <h2 id={KNOW_BEFORE_YOU_GO_ID} className="text-h2 font-semibold">
          Know before you go
        </h2>
        <p className="text-muted-foreground mt-3 text-base italic">
          <FanTipStatusParts parts={fanTipsStatusParts(tips)} />
        </p>
        <p className="mt-3 text-base">{content.intro}</p>
        <KnowBeforeYouGoGroups groups={content.groups} />
      </div>
    </section>
  )
}

export function FanTipsBoxView({ tips }: { tips: FanTipsBox }) {
  const slots = visibleFanTipSlots(tips.slots).filter(
    slot => slot.id !== "what-you-can-bring"
  )

  return (
    <>
      {tips.knowBeforeYouGo ? (
        <KnowBeforeYouGo tips={tips} />
      ) : (
        <p className="text-muted-foreground max-w-page px-gutter mx-auto w-full min-w-0 pt-8 text-base italic">
          <FanTipStatusParts parts={fanTipsStatusParts(tips)} />
        </p>
      )}
      <section
        data-fan-tips=""
        aria-labelledby={FAN_HEADING_ID}
        className="max-w-page px-gutter mx-auto w-full min-w-0 pt-8"
      >
        <FanReportBlock
          heading={
            <h2 id={FAN_HEADING_ID} className="text-h2 font-semibold">
              {tips.heading}
            </h2>
          }
        >
          {tips.leads.map(lead => (
            <div key={bulletText(lead)} className="mt-3 text-base">
              <p className="italic">{bulletText(lead)}</p>
              {typeof lead === "string" ? null : (
                <FanReportLine report={lead.report} />
              )}
            </div>
          ))}
          {slots.map(slot => (
            <div key={slot.id} className="mt-6">
              <h3 className="text-base font-semibold">{slot.title}</h3>
              {slot.source ? (
                <FanTipSlotSourceLine source={slot.source} className="mt-1" />
              ) : null}
              <ul className="mt-2 list-disc space-y-2 pl-5 text-base leading-7">
                {slot.bullets
                  .filter(bullet => bulletText(bullet).trim().length > 0)
                  .map(bullet => (
                    <li key={bulletText(bullet)}>
                      <FanTipBulletView bullet={bullet} />
                    </li>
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
              <span className="italic">{tips.footer}</span>
            </p>
          </div>
        </FanReportBlock>
      </section>
    </>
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
