import Image from "next/image"
import { Check, Info, X } from "lucide-react"
import { GuideCallout } from "@/components/guides/guide-callout"
import { GuideDayTabs } from "@/components/guides/guide-day-tabs"
import { resolveGuidePhoto } from "@/lib/guide-photos"
import type {
  GuideBarGroup,
  GuideBlock,
  GuideCard,
  GuideCheckGroup,
  GuideStackExample,
  GuideStep,
  GuideStop
} from "@/lib/guide-presentation"
import "@/styles/prose.css"
import "@/styles/guide-article.css"

/** Fills use theme tokens, so the chart follows light and dark mode. */
const STACK_FILLS = [
  "var(--brand)",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-3))"
] as const

function percent(value: number, total: number): number {
  if (total <= 0 || value <= 0) return 0
  return (value / total) * 100
}

function CardPhoto({ card }: { card: GuideCard }) {
  const photo = card.photo ? resolveGuidePhoto(card.photo) : null
  if (!photo) return null
  return (
    <figure className="guide-card-photo">
      <div className="guide-card-photo-frame">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="(min-width: 1024px) 320px, (min-width: 768px) 33vw, 100vw"
        />
      </div>
      <figcaption
        className="attribution guide-card-credit"
        dangerouslySetInnerHTML={{ __html: photo.creditHtml }}
      />
    </figure>
  )
}

function GuideCardItem({ card }: { card: GuideCard }) {
  return (
    <div className="guide-card">
      <CardPhoto card={card} />
      <div className="guide-card-body">
        {card.eyebrow || card.badge ? (
          <div className="guide-card-head">
            {card.eyebrow ? (
              <p className="guide-card-eyebrow">{card.eyebrow}</p>
            ) : null}
            {card.badge ? (
              <p className="guide-card-badge">{card.badge}</p>
            ) : null}
          </div>
        ) : null}
        <p className="guide-card-title">{card.title}</p>
        <dl className="guide-card-rows">
          {card.rows.map(row => (
            <div key={row.label} className="guide-card-row">
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
        {card.note ? <p className="guide-card-note">{card.note}</p> : null}
      </div>
    </div>
  )
}

function GuideCards({
  title,
  columns,
  cards
}: {
  title?: string
  columns?: 2 | 3
  cards: readonly GuideCard[]
}) {
  const cols = columns ?? (cards.length === 2 ? 2 : 3)
  return (
    <section aria-label={title} className="not-prose guide-block">
      {title ? <p className="guide-block-title">{title}</p> : null}
      <div className="guide-card-grid" data-columns={cols}>
        {cards.map(card => (
          <GuideCardItem key={card.title} card={card} />
        ))}
      </div>
    </section>
  )
}

function BarGroup({ group }: { group: GuideBarGroup }) {
  const max = Math.max(...group.bars.map(bar => bar.value))
  return (
    <div>
      <p className="guide-group-title">{group.title}</p>
      <ul className="guide-bars">
        {group.bars.map(bar => (
          <li key={bar.label} className="guide-bar-row">
            <span className="guide-bar-label">{bar.label}</span>
            <span aria-hidden="true" className="guide-bar-track">
              <span
                className="guide-bar-fill"
                data-emphasis={bar.emphasis ? "" : undefined}
                style={{ width: `${Math.max(percent(bar.value, max), 2)}%` }}
              />
            </span>
            <span className="guide-bar-value">{bar.display}</span>
          </li>
        ))}
      </ul>
      {group.note ? <p className="guide-caption">{group.note}</p> : null}
    </div>
  )
}

function GuideBars({
  title,
  caption,
  groups
}: {
  title: string
  caption?: string
  groups: readonly GuideBarGroup[]
}) {
  return (
    <figure className="not-prose guide-panel">
      <p className="guide-block-title">{title}</p>
      <div className="guide-bar-groups">
        {groups.map(group => (
          <BarGroup key={group.title} group={group} />
        ))}
      </div>
      {caption ? (
        <figcaption className="guide-caption">{caption}</figcaption>
      ) : null}
    </figure>
  )
}

function StackExample({ example }: { example: GuideStackExample }) {
  const total = example.lines.reduce((sum, line) => sum + line.value, 0)
  const summary = `${example.title}: ${example.lines
    .map(line => `${line.label} ${line.display}`)
    .join(", ")}. ${example.totalLabel} ${example.totalDisplay}.`
  return (
    <div>
      <p className="guide-group-title">{example.title}</p>
      <div role="img" aria-label={summary} className="guide-stack-bar">
        {example.lines.map((line, index) => {
          const width = percent(line.value, total)
          if (width === 0) return null
          return (
            <span
              key={line.label}
              className="guide-stack-seg"
              style={{
                width: `${width}%`,
                backgroundColor: STACK_FILLS[index % STACK_FILLS.length]
              }}
            />
          )
        })}
      </div>
      <ul className="guide-stack-legend">
        {example.lines.map((line, index) => (
          <li key={line.label}>
            <span className="guide-stack-legend-label">
              <span
                aria-hidden="true"
                className="guide-swatch"
                style={{
                  backgroundColor: STACK_FILLS[index % STACK_FILLS.length]
                }}
              />
              {line.label}
            </span>
            <span className="guide-stack-legend-value">{line.display}</span>
          </li>
        ))}
      </ul>
      <p className="guide-stack-total">
        <span className="guide-stack-total-label">{example.totalLabel}</span>
        <span className="guide-stack-total-value">{example.totalDisplay}</span>
      </p>
      {example.note ? <p className="guide-caption">{example.note}</p> : null}
    </div>
  )
}

function GuideStack({
  title,
  caption,
  examples
}: {
  title: string
  caption?: string
  examples: readonly GuideStackExample[]
}) {
  return (
    <figure className="not-prose guide-panel">
      <p className="guide-block-title">{title}</p>
      <div className="guide-stack-examples">
        {examples.map(example => (
          <StackExample key={example.title} example={example} />
        ))}
      </div>
      {caption ? (
        <figcaption className="guide-caption">{caption}</figcaption>
      ) : null}
    </figure>
  )
}

/** Draws one block of guide presentation data. */
export function GuideBlockView({ block }: { block: GuideBlock }) {
  switch (block.type) {
    case "callout":
      return (
        <GuideCallout tone={block.tone} title={block.title}>
          {block.text}
        </GuideCallout>
      )
    case "cards":
      return (
        <GuideCards
          title={block.title}
          columns={block.columns}
          cards={block.cards}
        />
      )
    case "days":
      return <GuideDayTabs title={block.title} days={block.days} />
    case "bars":
      return (
        <GuideBars
          title={block.title}
          caption={block.caption}
          groups={block.groups}
        />
      )
    case "stack":
      return (
        <GuideStack
          title={block.title}
          caption={block.caption}
          examples={block.examples}
        />
      )
    case "timeline":
      return (
        <GuideTimeline
          title={block.title}
          caption={block.caption}
          stops={block.stops}
        />
      )
    case "steps":
      return (
        <GuideSteps
          title={block.title}
          caption={block.caption}
          steps={block.steps}
        />
      )
    case "checklist":
      return <GuideChecklist title={block.title} groups={block.groups} />
  }
}

/** A row of dated stops: a rail on a phone, a track across from 768px. */
function GuideTimeline({
  title,
  caption,
  stops
}: {
  title: string
  caption?: string
  stops: readonly GuideStop[]
}) {
  return (
    <figure className="not-prose guide-panel">
      <p className="guide-block-title">{title}</p>
      <ol className="guide-stops" data-count={stops.length}>
        {stops.map(stop => (
          <li
            key={`${stop.when}-${stop.what}`}
            className="guide-stop"
            data-highlight={stop.highlight ? "" : undefined}
          >
            <p className="guide-stop-when">{stop.when}</p>
            <p className="guide-stop-what">{stop.what}</p>
            {stop.detail ? (
              <p className="guide-stop-detail">{stop.detail}</p>
            ) : null}
          </li>
        ))}
      </ol>
      {caption ? (
        <figcaption className="guide-caption">{caption}</figcaption>
      ) : null}
    </figure>
  )
}

/** Numbered steps as cards. The number is drawn here, not stored. */
function GuideSteps({
  title,
  caption,
  steps
}: {
  title?: string
  caption?: string
  steps: readonly GuideStep[]
}) {
  return (
    <figure className="not-prose guide-block">
      {title ? <p className="guide-block-title">{title}</p> : null}
      <ol className="guide-steps">
        {steps.map((step, index) => (
          <li key={step.title} className="guide-step">
            <span className="guide-step-num" aria-hidden="true">
              {index + 1}
            </span>
            <p className="guide-step-title">{step.title}</p>
            <p className="guide-step-text">{step.text}</p>
          </li>
        ))}
      </ol>
      {caption ? (
        <figcaption className="guide-caption">{caption}</figcaption>
      ) : null}
    </figure>
  )
}

const CHECK_ICONS = {
  yes: Check,
  no: X,
  note: Info
} as const

/** Two or more lists side by side: allowed, not allowed, or worth knowing. */
function GuideChecklist({
  title,
  groups
}: {
  title: string
  groups: readonly GuideCheckGroup[]
}) {
  return (
    <figure className="not-prose guide-block">
      <p className="guide-block-title">{title}</p>
      <div className="guide-check-groups">
        {groups.map(group => {
          const Icon = CHECK_ICONS[group.tone]
          return (
            <div
              key={group.heading}
              className="guide-check-group"
              data-tone={group.tone}
            >
              <p className="guide-check-heading">
                <Icon aria-hidden="true" className="guide-icon" />
                {group.heading}
              </p>
              <ul className="guide-check-list">
                {group.items.map(item => (
                  <li key={item}>
                    <Icon aria-hidden="true" className="guide-icon" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </figure>
  )
}

export function GuideBlocks({ blocks }: { blocks: readonly GuideBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => (
        <GuideBlockView key={`${block.type}-${index}`} block={block} />
      ))}
    </>
  )
}
