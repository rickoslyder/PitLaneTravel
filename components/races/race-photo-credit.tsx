"use client"

import { Info } from "lucide-react"
import { useId, useState } from "react"
import { creditNotesCrop, type RaceImageCredit } from "@/lib/race-series-image"
import { cn } from "@/lib/utils"
import "@/styles/race-photo-credit.css"

const linkClass = "underline underline-offset-2"

export function CreditLinks({
  credit,
  className
}: {
  credit: RaceImageCredit
  className?: string
}) {
  if (credit.kind === "map") {
    return (
      <>
        Map data ©{" "}
        <a
          href={credit.commonsUrl}
          className={className}
          rel="noopener noreferrer"
          target="_blank"
        >
          {credit.author}
        </a>
        ,{" "}
        <a
          href={credit.licenceUrl}
          className={className}
          rel="license noopener noreferrer"
          target="_blank"
        >
          {credit.licence}
        </a>
      </>
    )
  }
  if (credit.creditDate) {
    return (
      <>
        Photo:{" "}
        <a
          href={credit.commonsUrl}
          className={className}
          rel="noopener noreferrer"
          target="_blank"
        >
          {credit.author}
        </a>
        ,{" "}
        <a
          href={credit.licenceUrl}
          className={className}
          rel="license noopener noreferrer"
          target="_blank"
        >
          {credit.licence}
        </a>
        , {credit.creditDate}, via{" "}
        <a
          href={credit.commonsUrl}
          className={className}
          rel="noopener noreferrer"
          target="_blank"
        >
          Wikimedia Commons
        </a>
      </>
    )
  }
  if (credit.sourceName === "Flickr") {
    return (
      <>
        Photo:{" "}
        <a
          href={credit.commonsUrl}
          className={className}
          rel="noopener noreferrer"
          target="_blank"
        >
          {credit.author}
        </a>
        ,{" "}
        <a
          href={credit.licenceUrl}
          className={className}
          rel="license noopener noreferrer"
          target="_blank"
        >
          {credit.licence}
        </a>
        , via{" "}
        <a
          href={credit.commonsUrl}
          className={className}
          rel="noopener noreferrer"
          target="_blank"
        >
          Flickr
        </a>
      </>
    )
  }
  if (credit.sourceName) {
    return (
      <>
        Photo:{" "}
        <a
          href={credit.commonsUrl}
          className={className}
          rel="noopener noreferrer"
          target="_blank"
        >
          {credit.author} / {credit.sourceName}
        </a>
        ,{" "}
        <a
          href={credit.licenceUrl}
          className={className}
          rel="license noopener noreferrer"
          target="_blank"
        >
          {credit.licence}
        </a>
      </>
    )
  }
  return (
    <>
      Photo:{" "}
      {credit.authorUrl ? (
        <a
          href={credit.authorUrl}
          className={className}
          rel="noopener noreferrer"
          target="_blank"
        >
          {credit.author}
        </a>
      ) : (
        credit.author
      )}
      ,{" "}
      <a
        href={credit.licenceUrl}
        className={className}
        rel="license noopener noreferrer"
        target="_blank"
      >
        {credit.licence}
      </a>
      {creditNotesCrop(credit) ? " (cropped)" : null}, via{" "}
      <a
        href={credit.commonsUrl}
        className={className}
        rel="noopener noreferrer"
        target="_blank"
      >
        Wikimedia Commons
      </a>
    </>
  )
}

/** The wording OpenStreetMap asks for on a map drawn from its data. */
function mapCredit(credit: RaceImageCredit): string {
  return `Map data © ${credit.author}, ${credit.licence}`
}

/** The wording a source asks for: its licence notice and its date. */
function datedCredit(credit: RaceImageCredit): string {
  return `Photo: ${credit.author}, ${credit.licence}, ${credit.creditDate}, via Wikimedia Commons`
}

export function creditSummary(credit: RaceImageCredit): string {
  if (credit.kind === "map") return mapCredit(credit)
  if (credit.creditDate) return datedCredit(credit)
  if (credit.sourceName === "Flickr") {
    return `Photo: ${credit.author}, ${credit.licence}, via Flickr`
  }
  return credit.sourceName
    ? `Photo: ${credit.author} / ${credit.sourceName}, ${credit.licence}`
    : `Photo: ${credit.author}, ${credit.licence}${creditNotesCrop(credit) ? " (cropped)" : ""}, via Wikimedia Commons`
}

/** The short credit on the pill. */
export function creditLabel(credit: RaceImageCredit): string {
  if (credit.kind === "map") return `© ${credit.author}, ${credit.licence}`
  if (credit.creditDate) return datedCredit(credit)
  if (credit.sourceName === "Flickr") {
    return `Photo: ${credit.author}, ${credit.licence}`
  }
  return credit.sourceName
    ? `Photo: ${credit.author} / ${credit.sourceName}`
    : `Photo: ${credit.author}, ${credit.licence}`
}

/**
 * Public credit for a hosted race photograph.
 * A compact corner pill sits on the image; the full credit and its links
 * appear on hover, keyboard focus, or a tap, so they are never hover-only.
 * With `expanded`, the full linked credit line is always shown instead.
 */
export function RacePhotoCredit({
  credit,
  visuallyHidden = false,
  expanded = false
}: {
  credit: RaceImageCredit
  visuallyHidden?: boolean
  /** Show the whole credit line, linked, with no pill to open. */
  expanded?: boolean
}) {
  const [pinned, setPinned] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const open = pinned || hovered || focused
  const detailsId = useId()
  const summary = creditSummary(credit)

  if (visuallyHidden) {
    return (
      <p className="race-photo-credit sr-only" data-race-photo-credit="">
        <CreditLinks credit={credit} />
      </p>
    )
  }

  if (expanded) {
    return (
      <p
        className="race-photo-credit-details race-photo-credit-line pointer-events-auto m-1.5 max-w-[min(calc(100%-0.75rem),22rem)] rounded-md px-2 py-0.5 text-right"
        data-race-photo-credit=""
        data-state="open"
        onClick={event => event.stopPropagation()}
      >
        <CreditLinks credit={credit} className={linkClass} />
      </p>
    )
  }

  return (
    <div
      className="race-photo-credit pointer-events-auto flex w-full min-w-0 max-w-full flex-col-reverse items-start gap-1 p-1.5"
      data-race-photo-credit=""
      data-state={open ? "open" : "closed"}
      onClick={event => event.stopPropagation()}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => {
        const next = event.relatedTarget
        if (next instanceof Node && event.currentTarget.contains(next)) return
        setFocused(false)
        setPinned(false)
      }}
      onKeyDown={event => {
        if (event.key === "Escape") {
          setPinned(false)
          setFocused(false)
          if (event.target instanceof HTMLElement) event.target.blur()
        }
      }}
    >
      <button
        type="button"
        className={cn(
          "race-photo-credit-pill flex w-auto min-w-0 max-w-[min(100%,12rem)] items-center gap-1 py-0.5 pl-2 pr-1.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 md:max-w-full"
        )}
        aria-expanded={open}
        aria-controls={detailsId}
        aria-label={
          open
            ? `Hide ${credit.kind === "map" ? "map" : "photograph"} credit`
            : `Show ${credit.kind === "map" ? "map" : "photograph"} credit. ${summary}`
        }
        onClick={() => setPinned(current => !current)}
      >
        <span className="race-photo-credit-face">
          <span className="min-w-0">{creditLabel(credit)}</span>
          <Info aria-hidden="true" className="size-3 shrink-0" />
        </span>
      </button>
      <div
        id={detailsId}
        hidden={!open}
        className="race-photo-credit-details max-w-[min(100%,20rem)] rounded-md px-2 py-1.5"
      >
        <CreditLinks credit={credit} className={linkClass} />
      </div>
    </div>
  )
}
