import type { IndyCarBlock, IndyCarVenue } from "@/content/indycar-venues"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import { indyCarPhotoCreditLine } from "@/data/indycar-venue-photos"
import {
  buildRaceExperience,
  experienceSketch,
  type ExperiencePhoto,
  type ExperienceThing,
  type RaceExperience
} from "@/lib/race-experience"
import { indyCarPlainText } from "./indycar-text"

function sketchSource(blocks: readonly IndyCarBlock[]): string | null {
  for (const block of blocks) {
    if (!("paragraphs" in block)) continue
    for (const paragraph of block.paragraphs) {
      if (typeof paragraph === "string") return paragraph
      if (Array.isArray(paragraph)) return indyCarPlainText(paragraph)
    }
  }
  return null
}

/** The dated, sourced tips of the race-day and what-to-bring sections. */
function tipThings(venue: IndyCarVenue): ExperienceThing[] {
  const page = venue.racePage
  if (!page) return []
  const things: ExperienceThing[] = []
  for (const section of [page.raceDayTips, page.whatToBring]) {
    for (const block of section.blocks) {
      if (!("tips" in block)) continue
      for (const tip of block.tips) {
        things.push({
          title:
            (tip.lead ?? "").replace(/[.:]+$/, "").trim() || "Good to know",
          text: tip.text,
          source: { label: tip.sourceLabel, href: tip.sourceUrl }
        })
      }
    }
  }
  return things
}

/**
 * "What it's like" for a built IndyCar venue: the summary's opening, three of
 * the organisers' own sourced tips, and the venue's second photograph when it
 * has a seating photograph as well, so the essay never repeats a picture used
 * lower on the page. Null when the venue lacks the minimum.
 */
export function indyCarExperience(venue: IndyCarVenue): RaceExperience | null {
  const page = venue.racePage
  if (!page) return null
  const set = INDYCAR_VENUE_PHOTOS[venue.slug]
  const photos: ExperiencePhoto[] = []
  const overview = set?.overview
  if (overview && set?.["where-to-sit"]) {
    photos.push({
      src: overview.src,
      srcSet: overview.srcSet,
      width: overview.width,
      height: overview.height,
      alt: overview.alt,
      caption: overview.caption,
      credit: indyCarPhotoCreditLine(overview),
      creditHref: overview.commonsUrl
    })
  }
  return buildRaceExperience({
    sketch: experienceSketch(sketchSource(page.summary.blocks)),
    things: tipThings(venue),
    photos,
    heroSrcs: [set?.hero?.src, set?.["hero-mobile"]?.src]
  })
}
