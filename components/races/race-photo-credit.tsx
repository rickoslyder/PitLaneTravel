import { MapCredit } from "@/components/photos/map-credit"
import { PhotoAttribution } from "@/components/photos/photo-attribution"
import { creditNotesCrop, type RaceImageCredit } from "@/lib/race-series-image"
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

/**
 * Public credit for a hosted race picture. A photograph has the shared "i"
 * button; a map's credit is written on it. A thumbnail too small for either
 * keeps the credit for screen readers only.
 */
export function RacePhotoCredit({
  credit,
  visuallyHidden = false,
  corner
}: {
  credit: RaceImageCredit
  visuallyHidden?: boolean
  corner?: "bottom-right" | "bottom-left" | "top-right" | "top-left"
}) {
  if (visuallyHidden) {
    return (
      <p className="race-photo-credit sr-only" data-race-photo-credit="">
        <CreditLinks credit={credit} />
      </p>
    )
  }

  if (credit.kind === "map") {
    return (
      <MapCredit>
        <CreditLinks credit={credit} />
      </MapCredit>
    )
  }

  return (
    <PhotoAttribution corner={corner} data-race-photo-credit="">
      <CreditLinks credit={credit} className={linkClass} />
    </PhotoAttribution>
  )
}
