import { HeroActions } from "@/components/home/hero-actions"
import { NextRaceLine, type NextRace } from "@/components/home/next-race-line"
import {
  HOME_HERO_ALT,
  HOME_HERO_MOBILE_MEDIA,
  HOME_HERO_SOURCES,
  HOME_HERO_SRC
} from "@/lib/home-hero-image"
import type { ReactNode } from "react"

/**
 * The picture stays raw HTML so fetchpriority on the img survives React. The
 * matching preload links are on the home server page. If the file fails to
 * load, the frame's ink colour shows.
 */
const PHOTO_MARKUP = `<picture><source media="${HOME_HERO_MOBILE_MEDIA}" type="image/avif" srcset="${HOME_HERO_SOURCES.mobileAvif}" sizes="100vw"><source media="${HOME_HERO_MOBILE_MEDIA}" type="image/webp" srcset="${HOME_HERO_SOURCES.mobileWebp}" sizes="100vw"><source type="image/avif" srcset="${HOME_HERO_SOURCES.desktopAvif}" sizes="100vw"><source type="image/webp" srcset="${HOME_HERO_SOURCES.desktopWebp}" sizes="100vw"><img alt="${HOME_HERO_ALT}" src="${HOME_HERO_SRC}" fetchpriority="high" width="2400" height="1346" onerror="this.remove()"></picture>`

/**
 * The photograph, outside the race-data suspense boundary so the largest
 * element is in the first HTML chunk.
 */
export function HeroFrame({ children }: { children: ReactNode }) {
  return (
    <section className="hp-hero" aria-label="PitLane Travel">
      <div
        className="hp-hero-photo"
        dangerouslySetInnerHTML={{ __html: PHOTO_MARKUP }}
      />
      <div className="hp-hero-scrim" aria-hidden="true" />
      {children}
    </section>
  )
}

/** "Monaco. Le Mans." on the first line, the third name on the second. */
function headlineLines(headline: string): [string, string] {
  const names = headline.split(/(?<=\.) (?=[A-Z])/)
  if (names.length < 3) return [headline, ""]
  return [names.slice(0, 2).join(" "), names.slice(2).join(" ")]
}

export function HeroContent({
  headline,
  nextRace,
  headingAs = "h1"
}: {
  headline: string
  nextRace?: NextRace | null
  /** The loading fallback is a paragraph, so the page keeps one h1. */
  headingAs?: "h1" | "p"
}) {
  const Heading = headingAs
  const [first, second] = headlineLines(headline)
  return (
    <>
      <div className="hp-hero-head">
        <p className="rg-eyebrow">Race weekend guides</p>
        <Heading
          className="rg-h1 font-bold"
          {...(headingAs === "h1" ? { id: "home-title", tabIndex: -1 } : {})}
        >
          {first}
          {second ? (
            <>
              {" "}
              <br />
              {second}
            </>
          ) : null}
        </Heading>
      </div>
      <div className="hp-hero-body">
        <p className="rg-lead">
          Go like you&apos;ve been before. Where to sit, how to get there and
          who sells the tickets.
        </p>
        {nextRace === undefined ? (
          <div className="hp-next" aria-hidden="true" />
        ) : nextRace ? (
          <NextRaceLine race={nextRace} />
        ) : null}
        <HeroActions />
        <p className="hp-hero-credit">Original artwork: Pit Lane Travel</p>
      </div>
    </>
  )
}
