"use client"

import {
  RaceVenueHeroCaption,
  RaceVenueHeroCredits,
  RaceVenueHeroImages
} from "@/components/races/hero/RaceVenueHeroPhoto"
import type { IndyCarPhotoImage } from "@/data/indycar-venue-photos"
import { useEffect, useRef, useState, type ReactNode } from "react"

/**
 * A guide hero with the race page's photograph, caption and credit above the
 * guide's own opening. `fallback` shows only if the photograph fails to load.
 */
export function IndycarGuideHero({
  photo,
  mobilePhoto,
  fallback,
  children
}: {
  photo: IndyCarPhotoImage
  mobilePhoto: IndyCarPhotoImage | null
  fallback: ReactNode
  children: ReactNode
}) {
  const [failed, setFailed] = useState(false)
  const frame = useRef<HTMLDivElement>(null)

  // A file that failed before the page became interactive raises no event.
  // Only the crop on screen counts: the other one is a blank stand-in.
  useEffect(() => {
    const images = Array.from(frame.current?.querySelectorAll("img") ?? [])
    const shown = images.find(image => image.offsetParent !== null)
    if (shown?.complete && shown.naturalWidth === 0) setFailed(true)
  }, [])

  if (failed) return fallback

  return (
    <div className="icg-hero icg-hero-photo">
      <div ref={frame} className="relative aspect-[4/5] md:aspect-video">
        <RaceVenueHeroImages
          photo={photo}
          mobilePhoto={mobilePhoto}
          onError={() => setFailed(true)}
        />
        <RaceVenueHeroCredits photo={photo} mobilePhoto={mobilePhoto} />
      </div>
      <RaceVenueHeroCaption photo={photo} mobilePhoto={mobilePhoto} />
      <div className="icg-hero-inner">{children}</div>
    </div>
  )
}
