import { existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  getGuidePresentation,
  guidePresentationSlugs
} from "@/lib/guide-presentation"
import { resolveGuidePhoto } from "@/lib/guide-photos"
import { findCircuitSlugForRaceSlug } from "@/lib/newsletter/circuit-catalog"

const QATAR_MOTOGP_2027 = "/races/grand-prix-of-qatar-2027-motogp-2027"
const LUSAIL = "lusail-international-circuit"

function circuitForHref(href: string): string | null {
  const circuit = /^\/circuits\/([^/]+)\/?$/.exec(href)
  if (circuit?.[1]) return circuit[1]
  const race = /^\/races\/([^/]+)\/?$/.exec(href)
  if (race?.[1]) return findCircuitSlugForRaceSlug(race[1])
  return null
}

function linkedVenueCards() {
  const cards: {
    guide: string
    href: string
    shows: string
    slot: string | undefined
  }[] = []
  for (const slug of guidePresentationSlugs()) {
    const hero = getGuidePresentation(slug)?.hero
    if (hero?.kind !== "venues") continue
    for (const venue of hero.venues) {
      if (venue.href && venue.photo.circuitSlug) {
        cards.push({
          guide: slug,
          href: venue.href,
          shows: venue.photo.circuitSlug,
          slot: venue.photo.slot
        })
      }
    }
  }
  return cards
}

function qatarCards() {
  const cards: {
    guide: string
    photo: ReturnType<typeof resolveGuidePhoto>
  }[] = []
  for (const slug of guidePresentationSlugs()) {
    const hero = getGuidePresentation(slug)?.hero
    if (hero?.kind !== "venues") continue
    for (const venue of hero.venues) {
      if (venue.href === QATAR_MOTOGP_2027) {
        cards.push({ guide: slug, photo: resolveGuidePhoto(venue.photo) })
      }
    }
  }
  return cards
}

describe("guide venue cards", () => {
  it("links every card to one circuit the site can name", () => {
    const cards = linkedVenueCards()
    expect(cards.length).toBeGreaterThan(10)
    expect(cards.filter(card => circuitForHref(card.href) === null)).toEqual([])
  })

  it("shows each card a photograph of its own circuit", () => {
    expect(
      linkedVenueCards().filter(
        card => card.shows !== circuitForHref(card.href)
      )
    ).toEqual([])
  })

  it("shows Lusail on both Qatar cards", () => {
    const cards = linkedVenueCards().filter(
      card => card.href === QATAR_MOTOGP_2027
    )
    expect(cards.map(card => card.guide).sort()).toEqual([
      "2027-ticket-on-sale-dates-motogp-wec-formula-e",
      "motogp-2027-first-timer-guide"
    ])
    expect(cards.map(card => card.shows)).toEqual([LUSAIL, LUSAIL])
    expect(cards.map(card => card.slot).sort()).toEqual([
      "photo-overview",
      undefined
    ])
  })

  it("resolves a credited Lusail photograph for each Qatar card", () => {
    const cards = qatarCards()
    expect(cards).toHaveLength(2)
    for (const { photo } of cards) {
      expect(photo).toMatchObject({
        author: "Trinidade",
        licence: "CC BY-SA 3.0"
      })
      expect(photo?.sourcePageUrl).toMatch(
        /^https:\/\/commons\.wikimedia\.org\/wiki\/File:(Grand_Stand|Title_board_LIS)\.JPG$/
      )
      expect(
        photo
          ? existsSync(path.join(process.cwd(), "public", photo.src))
          : false
      ).toBe(true)
    }
    expect(new Set(cards.map(card => card.photo?.src)).size).toBe(2)
    expect(
      cards.every(card => card.photo?.src.includes(`/circuits/${LUSAIL}/`))
    ).toBe(true)
  })
})
