"use client"

import { Info } from "lucide-react"
import { useId, useState } from "react"
import { CreditLinks } from "@/components/races/race-photo-credit"
import { creditNotesCrop, type RaceImageCredit } from "@/lib/race-series-image"
import "@/styles/image-credit-pill.css"

const linkClass = "underline underline-offset-2"

/** The wording OpenStreetMap asks for on a map drawn from its data. */
function mapCredit(credit: RaceImageCredit): string {
  return `Map data © ${credit.author}, ${credit.licence}`
}

/** The wording a source asks for: its licence notice and its date. */
function datedCredit(credit: RaceImageCredit): string {
  return `Photo: ${credit.author}, ${credit.licence}, ${credit.creditDate}, via Wikimedia Commons`
}

function creditSummary(credit: RaceImageCredit): string {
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
function creditLabel(credit: RaceImageCredit): string {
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
 * The credit on a card of /image-credits, the page whose job is to show it: a
 * labelled pill on the photograph that opens the full linked credit.
 */
export function ImageCreditPill({ credit }: { credit: RaceImageCredit }) {
  const [pinned, setPinned] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const open = pinned || hovered || focused
  const detailsId = useId()
  const summary = creditSummary(credit)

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
        className="race-photo-credit-pill flex w-auto min-w-0 max-w-[min(100%,12rem)] items-center gap-1 py-0.5 pl-2 pr-1.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 md:max-w-full"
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
