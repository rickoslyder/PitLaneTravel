import type { ReactNode } from "react"
import { HeroPhoto } from "@/components/landing/hero-photo"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import { HOME_HERO_PHOTO } from "@/data/site-photos"

/**
 * Server frame for the home hero. The LCP photograph lives here, outside
 * the client overlay, so it can paint without waiting for hydration.
 */
export function HeroFrame({ children }: { children: ReactNode }) {
  return (
    <section className="relative flex min-h-[95vh] items-start justify-center overflow-hidden sm:items-center">
      <div className="absolute inset-0">
        <HeroPhoto />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30" />
      </div>
      <div className="max-w-page px-gutter relative z-10 mx-auto w-full">
        {children}
      </div>
      <div
        data-hero-photo-credit=""
        className="absolute bottom-1 left-1 z-20 w-[min(20rem,calc(100%-0.5rem))]"
      >
        <RacePhotoCredit
          credit={{
            author: HOME_HERO_PHOTO.author,
            licence: HOME_HERO_PHOTO.licence,
            licenceUrl: HOME_HERO_PHOTO.licenceUrl,
            commonsUrl: HOME_HERO_PHOTO.commonsUrl
          }}
        />
      </div>
    </section>
  )
}
