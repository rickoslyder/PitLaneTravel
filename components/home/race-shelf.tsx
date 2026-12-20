"use client"

import Link from "next/link"
import { ArrowRight, CalendarDays, Info, MapPin } from "lucide-react"
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent
} from "react"
import { RaceCircuitImage } from "@/components/races/race-circuit-image"
import {
  CreditLinks,
  creditLabel,
  creditSummary
} from "@/components/races/race-photo-credit"
import { CardTicketChip } from "@/components/races/ticket-status-chip"
import type { HomeRaceCard, HomeShelf } from "@/lib/home-race-shelf"
import type { RaceImageCredit } from "@/lib/race-series-image"
import "@/styles/race-photo-credit.css"

const DOT_COLOURS = {
  green: "var(--hp-dot-green)",
  amber: "var(--hp-dot-amber)",
  grey: "var(--hp-dot-grey)"
}

function CardCredit({ credit }: { credit: RaceImageCredit }) {
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  return (
    <div
      className="hp-card-credit race-photo-credit"
      data-race-photo-credit=""
      onKeyDown={event => {
        if (event.key === "Escape") setOpen(false)
      }}
      onBlur={event => {
        const next = event.relatedTarget
        if (next instanceof Node && event.currentTarget.contains(next)) return
        setOpen(false)
      }}
    >
      <button
        type="button"
        className="hp-credit-button"
        aria-expanded={open}
        aria-controls={detailsId}
        aria-label={
          open
            ? "Hide photograph credit"
            : `Show photograph credit. ${creditSummary(credit)}`
        }
        onClick={() => setOpen(current => !current)}
      >
        <span className="race-photo-credit-pill gap-1 py-0.5 pl-2 pr-1.5">
          <span className="hp-credit-text">{creditLabel(credit)}</span>
          <Info aria-hidden="true" className="size-3 shrink-0" />
        </span>
      </button>
      <div id={detailsId} hidden={!open} className="hp-credit-panel">
        <CreditLinks credit={credit} className="underline underline-offset-2" />
      </div>
    </div>
  )
}

function Card({ card }: { card: HomeRaceCard }) {
  const [failed, setFailed] = useState(false)
  const titleId = `home-race-${card.id}`
  const media = card.media.kind === "photo" && !failed ? card.media : null
  return (
    <article className="hp-card" data-race-card="">
      <Link
        className="hp-card-cover"
        href={card.href}
        aria-labelledby={titleId}
      />
      <div className="hp-card-media">
        {media ? (
          <RaceCircuitImage
            src={media.src}
            alt={media.alt}
            fill
            sizes="(min-width: 1024px) 395px, (min-width: 640px) 420px, 78vw"
            className="object-cover"
            onLoadError={() => setFailed(true)}
          />
        ) : (
          <div className="hp-plate">
            <span className="hp-plate-rule" aria-hidden="true" />
            <span className="hp-plate-name">{card.circuit}</span>
            <span className="hp-plate-place">{card.location}</span>
          </div>
        )}
        <span className="hp-chip-series">{card.series.label}</span>
        {card.status ? (
          <span className="hp-chip-status">
            <CardTicketChip
              status={card.status.state}
              label={card.status.chipLabel}
              dotColor={card.status.tone ? DOT_COLOURS[card.status.tone] : null}
              background="rgba(28, 25, 22, 0.84)"
              truncate
            />
          </span>
        ) : null}
        {media?.credit ? <CardCredit credit={media.credit} /> : null}
      </div>
      <div className="hp-card-body">
        <h3 id={titleId}>{card.name}</h3>
        <p className="hp-card-place">
          <MapPin aria-hidden="true" />
          <span>
            {card.circuit} · {card.location}
          </span>
        </p>
        <p className="hp-card-date">
          <CalendarDays aria-hidden="true" />
          <span>{card.dateLabel}</span>
        </p>
      </div>
      <div className="hp-card-foot" aria-hidden="true">
        Tickets, seats and travel
        <ArrowRight className="size-4" />
      </div>
    </article>
  )
}

export function RaceShelf({ shelf }: { shelf: HomeShelf }) {
  const [selected, setSelected] = useState("all")
  const listRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const tabId = (slug: string) => `${panelId}-${slug}`
  const active =
    shelf.tabs.find(tab => tab.slug === selected) ?? shelf.tabs[0]!

  const updateFade = () => {
    const list = listRef.current
    if (!list) return
    list.toggleAttribute(
      "data-end",
      list.scrollLeft + list.clientWidth >= list.scrollWidth - 1
    )
  }

  /** Scroll the tab row only, and only when the tab is fully out of view. */
  const revealTab = (slug: string) => {
    const list = listRef.current
    const tab = list?.querySelector<HTMLElement>(`[data-series="${slug}"]`)
    if (!list || !tab) return
    const hidden =
      tab.offsetLeft + tab.offsetWidth <= list.scrollLeft ||
      tab.offsetLeft >= list.scrollLeft + list.clientWidth
    if (hidden) list.scrollLeft = tab.offsetLeft
  }

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("series")
    if (wanted && shelf.tabs.some(tab => tab.slug === wanted)) {
      setSelected(wanted)
      revealTab(wanted)
    }
    updateFade()
  }, [shelf])

  const select = (slug: string) => {
    setSelected(slug)
    revealTab(slug)
    if (railRef.current) railRef.current.scrollLeft = 0
    const url = new URL(window.location.href)
    if (slug === "all") url.searchParams.delete("series")
    else url.searchParams.set("series", slug)
    window.history.replaceState(window.history.state, "", url)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = shelf.tabs.findIndex(tab => tab.slug === active.slug)
    const last = shelf.tabs.length - 1
    const next =
      event.key === "ArrowRight"
        ? index === last
          ? 0
          : index + 1
        : event.key === "ArrowLeft"
          ? index === 0
            ? last
            : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null
    if (next === null) return
    event.preventDefault()
    const slug = shelf.tabs[next]!.slug
    select(slug)
    listRef.current
      ?.querySelector<HTMLElement>(`[data-series="${slug}"]`)
      ?.focus({ preventScroll: true })
  }

  return (
    <>
      <div
        ref={listRef}
        className="hp-tabs"
        role="tablist"
        aria-label="Race series"
        onKeyDown={onKeyDown}
        onScroll={updateFade}
      >
        {shelf.tabs.map(tab => (
          <button
            key={tab.slug}
            type="button"
            role="tab"
            id={tabId(tab.slug)}
            data-series={tab.slug}
            aria-selected={tab.slug === active.slug}
            aria-controls={panelId}
            tabIndex={tab.slug === active.slug ? 0 : -1}
            onClick={() => select(tab.slug)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <p className="hp-caption rg-small" aria-live="polite">
        {active.caption}
      </p>
      <div
        ref={railRef}
        className="hp-rail"
        role="tabpanel"
        tabIndex={0}
        id={panelId}
        aria-labelledby={tabId(active.slug)}
      >
        {active.cards.map(card => (
          <Card key={card.id} card={card} />
        ))}
      </div>
    </>
  )
}
