import type { ReactNode } from "react"
import {
  CIRCUIT_TYPE_LABELS,
  type CircuitType
} from "@/data/indycar-circuit-types"
import type { IndyCarPhotoImage } from "@/data/indycar-venue-photos"
import { cn } from "@/lib/utils"
import "@/styles/race-trip.css"

/** A venue photograph, sized by the page that places it. */
export function VenuePhoto({
  photo,
  sizes,
  priority = false,
  className
}: {
  photo: IndyCarPhotoImage
  sizes: string
  priority?: boolean
  className?: string
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized files with their own srcset
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={photo.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={cn("size-full object-cover", className)}
    />
  )
}

/**
 * The credit under or over a photograph: "Photo: Author, licence, via
 * Wikimedia Commons", the author and the source linked to the file page and the
 * licence to its terms. Kept small; it states the licence, nothing more.
 */
export function PhotoCreditLine({
  photo,
  className
}: {
  photo: IndyCarPhotoImage
  className?: string
}) {
  const link = "underline underline-offset-2"
  return (
    <p data-photo-credit="" className={cn("text-xs leading-snug", className)}>
      Photo:{" "}
      <a
        href={photo.commonsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={link}
      >
        {photo.author}
      </a>
      ,{" "}
      <a
        href={photo.licenceUrl}
        target="_blank"
        rel="license noopener noreferrer"
        className={link}
      >
        {photo.licence}
      </a>
      , via{" "}
      <a
        href={photo.commonsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={link}
      >
        Wikimedia Commons
      </a>
    </p>
  )
}

const TILE_ART: Record<CircuitType, ReactNode> = {
  oval: (
    <rect
      x="14"
      y="26"
      width="92"
      height="48"
      rx="24"
      fill="none"
      strokeWidth="6"
    />
  ),
  road: (
    <path
      d="M16 66c10-30 22-30 30-12s20 22 30-4 18-30 28-10"
      fill="none"
      strokeWidth="6"
      strokeLinecap="round"
    />
  ),
  street: (
    <path
      d="M20 24h28v26h26V24h26M20 76h54V50"
      fill="none"
      strokeWidth="6"
      strokeLinecap="square"
    />
  )
}

/**
 * The designed stand-in for a venue with no usable photograph: the track type
 * drawn as a line, on a tint of the type's colour.
 */
export function VenueTile({
  type,
  label,
  className
}: {
  type: CircuitType
  label: string
  className?: string
}) {
  return (
    <div
      data-venue-tile={type}
      role="img"
      aria-label={`${label}: ${CIRCUIT_TYPE_LABELS[type].toLowerCase()}`}
      className={cn(
        "rt-tile flex size-full items-center justify-center",
        `rt-tile-${type}`,
        className
      )}
    >
      <svg
        viewBox="0 0 120 100"
        aria-hidden="true"
        className="h-2/3 w-auto max-w-[80%] stroke-current"
      >
        {TILE_ART[type]}
      </svg>
    </div>
  )
}
