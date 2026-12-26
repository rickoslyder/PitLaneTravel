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
 * Public credit for a hosted race photograph: the shared "i" button, or for a
 * thumbnail too small to carry one, the credit for screen readers only.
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

  return (
    <PhotoAttribution
      label={credit.kind === "map" ? "Map credit" : "Photo credit"}
      corner={corner}
      data-race-photo-credit=""
    >
      <CreditLinks credit={credit} className={linkClass} />
    </PhotoAttribution>
  )
}
