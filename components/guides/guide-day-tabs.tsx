"use client"

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react"
import type { GuideDay } from "@/lib/guide-presentation"
import "@/styles/prose.css"
import "@/styles/guide-article.css"

/** The heading of the second column when a guide does not name its own. */
export const DEFAULT_TICKET_LABEL = "Single-day adult ticket"

function DayDetails({
  day,
  ticketLabel
}: {
  day: GuideDay
  ticketLabel: string
}) {
  return (
    <div className="guide-day-grid">
      <div>
        <p className="guide-day-label">What you see</p>
        <dl className="guide-day-list">
          {day.sees.map(row => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <p className="guide-day-label">{ticketLabel}</p>
        <dl className="guide-day-list">
          {day.prices.map(row => (
            <div key={row.label} className="guide-price-row">
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      {day.note ? <p className="guide-day-note">{day.note}</p> : null}
    </div>
  )
}

/**
 * A day-by-day picker. Without JavaScript, and for crawlers, every day is a
 * visible card, stacked. Once the page is interactive the days become tabs:
 * arrow keys, Home and End move between them, and one panel shows at a time.
 */
export function GuideDayTabs({
  title,
  days,
  ticketLabel = DEFAULT_TICKET_LABEL
}: {
  title: string
  days: readonly GuideDay[]
  /** The heading of the ticket column, for a week without published prices. */
  ticketLabel?: string
}) {
  const baseId = useId()
  // Four tabs share the row. A longer week keeps each tab wide enough to read
  // and scrolls the row sideways instead.
  const long = days.length > 4
  const [enhanced, setEnhanced] = useState(false)
  const [activeId, setActiveId] = useState(days[0]?.id)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  useEffect(() => setEnhanced(true), [])

  function focusTab(id: string) {
    setActiveId(id)
    // Focusing also scrolls the tab into view on a row that scrolls sideways.
    tabRefs.current[id]?.focus()
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = days.length - 1
    let next: number | null = null
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = index === last ? 0 : index + 1
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = index === 0 ? last : index - 1
    } else if (event.key === "Home") {
      next = 0
    } else if (event.key === "End") {
      next = last
    }
    if (next === null) return
    event.preventDefault()
    focusTab(days[next].id)
  }

  return (
    <section aria-label={title} className="not-prose guide-block guide-panel">
      <p className="guide-block-title">{title}</p>

      {enhanced ? (
        <div
          role="tablist"
          aria-label={title}
          className="guide-tabs-list"
          data-long={long ? "" : undefined}
          style={
            long
              ? undefined
              : {
                  gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))`
                }
          }
        >
          {days.map((day, index) => {
            const selected = day.id === activeId
            return (
              <button
                key={day.id}
                ref={node => {
                  tabRefs.current[day.id] = node
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${day.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${day.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(day.id)}
                onKeyDown={event => onKeyDown(event, index)}
                className="guide-tab"
              >
                {day.tab ?? day.label}
              </button>
            )
          })}
        </div>
      ) : null}

      <div className="guide-days">
        {days.map(day => (
          <div
            key={day.id}
            id={`${baseId}-panel-${day.id}`}
            role={enhanced ? "tabpanel" : undefined}
            aria-labelledby={enhanced ? `${baseId}-tab-${day.id}` : undefined}
            tabIndex={enhanced ? 0 : undefined}
            hidden={enhanced && day.id !== activeId}
            className="guide-day"
          >
            <div className="guide-day-head">
              <h3 className="guide-day-name">{day.label}</h3>
              <p className="guide-day-summary">{day.summary}</p>
            </div>
            <DayDetails day={day} ticketLabel={ticketLabel} />
          </div>
        ))}
      </div>
    </section>
  )
}
