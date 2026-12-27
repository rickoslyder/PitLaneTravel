/**
 * "What it's like": an editorial sketch, a short photo essay and three things
 * to know, all from content the site already holds. Pure builders, so the
 * tier rules can be unit tested. A race that cannot meet the minimum gets no
 * band: its sketch stays in At a glance and the nav chip is dropped.
 */

import {
  CIRCUIT_PHOTOS,
  circuitPhotoSrc,
  circuitPhotoSrcSet
} from "@/data/circuit-photos"
import { plainInline } from "@/lib/inline-markdown"
import type { FanTipsBox } from "@/content/fan-tips/types"
import { visibleFanTipSlots } from "@/content/fan-tips/types"

export interface ExperiencePhoto {
  src: string
  srcSet?: string
  width: number
  height: number
  alt: string
  caption?: string
  /** "Photo: Name, CC BY-SA 4.0, via Wikimedia Commons". */
  credit: string
  creditHref: string
}

export interface ExperienceThing {
  /** A short title, such as "Getting out". */
  title: string
  text: string
  source?: { label: string; href: string }
}

export interface RaceExperience {
  sketch: string
  things: ExperienceThing[]
  /** Up to three. None on a lean race. */
  photos: ExperiencePhoto[]
}

const STOCK =
  /\b(unforgettable|ultimate|thrill(?:s|ing)?|experience the|best seats in the house|adrenaline|bucket list)\b/i

/** At most two sentences, 280 characters, with no stock phrases. */
export function experienceSketch(
  source: string | null | undefined
): string | null {
  const clean = source?.replace(/\s+/g, " ").trim()
  if (!clean) return null
  // Split only where punctuation is followed by a space, so decimals such as
  // "2.5-mile (4.0 km)" stay inside their sentence.
  const sentences = clean.split(/(?<=[.!?])\s+/)
  let text = ""
  for (const sentence of sentences.slice(0, 2)) {
    const next = `${text} ${sentence.trim()}`.trim()
    if (plainInline(next).length > 280) break
    text = next
  }
  const plain = plainInline(text)
  if (plain.length < 40 || STOCK.test(plain)) return null
  return text
}

function firstSentence(text: string, max = 200): string {
  const clean = text.replace(/\s+/g, " ").trim()
  const sentence = /^(.+?[.!?])(?:\s|$)/.exec(clean)?.[1] ?? clean
  return sentence.length > max
    ? `${sentence.slice(0, max - 1).trimEnd()}…`
    : sentence
}

/** The first bullet of up to three sourced fan-tip slots. */
export function thingsFromFanTips(box: FanTipsBox | null): ExperienceThing[] {
  if (!box) return []
  return visibleFanTipSlots(box.slots)
    .slice(0, 3)
    .map(slot => ({
      title: slot.title,
      text: firstSentence(slot.bullets.find(b => b.trim()) ?? ""),
      source: slot.source
        ? { label: slot.source.label, href: slot.source.href }
        : undefined
    }))
    .filter(thing => thing.text.length > 0)
}

/** Photographs of the race's circuit other than its hero. At most three. */
export function essayPhotosFromCircuit(input: {
  circuitSlug: string | null
  raceSlug?: string | null
  heroSrcs: readonly (string | null | undefined)[]
}): ExperiencePhoto[] {
  if (!input.circuitSlug) return []
  const hero = new Set(input.heroSrcs.filter(Boolean))
  const photos: ExperiencePhoto[] = []
  for (const photo of CIRCUIT_PHOTOS) {
    if (photo.circuitSlug !== input.circuitSlug) continue
    if (photo.night || !photo.alt) continue
    if (photo.racePages?.some(page => page.slug === input.raceSlug)) continue
    const size =
      [...photo.sizes].reverse().find(item => item.width <= 1200) ??
      photo.sizes[0]
    if (!size) continue
    const src = circuitPhotoSrc(photo, size.width)
    if (hero.has(src) || photos.some(item => item.src === src)) continue
    photos.push({
      src,
      srcSet: circuitPhotoSrcSet(photo),
      width: size.width,
      height: size.height,
      alt: photo.alt,
      caption: photo.caption,
      credit: photo.credit,
      creditHref: photo.sourcePageUrl
    })
    if (photos.length === 3) break
  }
  return photos
}

/**
 * The band, or null when the race lacks a sketch or three sourced things.
 * Photos never repeat the hero photograph.
 */
export function buildRaceExperience(input: {
  sketch: string | null
  things: readonly ExperienceThing[]
  photos: readonly ExperiencePhoto[]
  heroSrcs?: readonly (string | null | undefined)[]
}): RaceExperience | null {
  if (!input.sketch || input.things.length < 3) return null
  const hero = new Set((input.heroSrcs ?? []).filter(Boolean))
  return {
    sketch: input.sketch,
    things: input.things.slice(0, 3).map(thing => ({ ...thing })),
    photos: input.photos.filter(photo => !hero.has(photo.src)).slice(0, 3)
  }
}
