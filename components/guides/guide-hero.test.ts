import { createElement, type ComponentType } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
  GuideHeroVisual,
  requireGuideHero,
  resolveGuideHero,
  type GuideHeroModel
} from "@/components/guides/guide-hero"
import { GuideShell } from "@/components/guides/guide-shell"
import {
  raceHubSubpageRegistry,
  subpagesForBuild
} from "@/lib/race-hub-subpages"
import { listGuides } from "@/lib/guides"

/** The components take children; createElement's typing wants them as an argument. */
const Shell = GuideShell as unknown as ComponentType<Record<string, unknown>>

/** What kind of hero each guide opens with. */
const HERO_KINDS: Readonly<Record<string, GuideHeroModel["kind"]>> = {
  // One venue: the circuit's credited photograph.
  "24-hours-of-le-mans-2027-first-timer-guide": "venue",
  "6-hours-of-spa-2027-tickets-planner": "venue",
  "honda-indy-200-mid-ohio-2027-planner": "venue",
  "indycar-phoenix-2027-planner": "venue",
  "kansas-speedway-2027-indycar-nascar-weekend-guide": "venue",
  "long-beach-grand-prix-2027-tickets-travel-guide": "venue",
  "barber-indycar-2027-tickets-travel-planner": "venue",
  "detroit-grand-prix-2027-tickets-travel-guide": "venue",
  "british-motogp-silverstone-2027-tickets-travel-guide": "venue",
  "monaco-grand-prix-2027-tickets-travel-guide": "venue",
  "motogp-sachsenring-2027-tickets-travel-guide": "venue",
  // Several venues: a grid of cards with their credited photographs.
  "2027-ticket-on-sale-dates-motogp-wec-formula-e": "venues",
  "f1-hospitality-vs-grandstand-2027": "venues",
  "f1-race-trip-cost-2027": "venues",
  "f1-tickets-after-you-buy-refunds-transfers-resale": "venues",
  "f1-which-day-to-go": "venues",
  "indycar-2027-ticket-on-sale-dates": "venues",
  "indycar-race-trip-cost-2027": "venues",
  "motogp-2027-first-timer-guide": "venues",
  "where-to-stay-f1-race-weekend": "venues",
  // A hero figure the article draws itself, from its own figures.
  "abu-dhabi-grand-prix-travel-guide": "figure",
  "azerbaijan-grand-prix-2027-tickets-travel": "figure",
  "f1-2027-ticket-on-sale-dates": "figure",
  "two-races-one-trip-2027": "figure",
  "wec-2027-launch-week": "figure",
  "which-race-first-2027": "figure",
  // A dedicated template that opens with its own credited photographs.
  "indianapolis-500-2027-first-timer-guide": "template"
}

function images(html: string): string[] {
  return [...html.matchAll(/<img [^>]*>/g)].map(match => match[0])
}

function attribute(tag: string, name: string): string | undefined {
  return new RegExp(`${name}="([^"]*)"`).exec(tag)?.[1]
}

describe("every guide fills the hero image slot", () => {
  it("names a kind of hero for every guide file, and no more", () => {
    const slugs = listGuides()
      .map(guide => guide.slug)
      .sort()
    expect(Object.keys(HERO_KINDS).sort()).toEqual(slugs)
  })

  it("resolves the expected hero for every guide", () => {
    for (const [slug, kind] of Object.entries(HERO_KINDS)) {
      const hero = resolveGuideHero(slug)
      expect(hero, slug).not.toBeNull()
      expect(hero?.kind, slug).toBe(kind)
    }
  })

  it("resolves a hero figure for every published sub-page", () => {
    const pages = subpagesForBuild(raceHubSubpageRegistry)
    expect(pages.length).toBeGreaterThan(0)
    for (const page of pages) {
      const hero = resolveGuideHero(`${page.hubSlug}/${page.slug}`)
      expect(hero?.kind, page.slug).toBe("figure")
    }
  })

  it("refuses to publish a guide without one", () => {
    expect(() => requireGuideHero("no-such-guide")).toThrow(/no hero image/)
    expect(resolveGuideHero("no-such-guide")).toBeNull()
  })
})

describe("a single venue's photograph", () => {
  const hero = requireGuideHero("24-hours-of-le-mans-2027-first-timer-guide")

  it("shows the venue's credited photograph with its description and credit", () => {
    const html = renderToStaticMarkup(createElement(GuideHeroVisual, { hero }))
    expect(html).toContain('data-guide-hero="venue"')
    const [img] = images(html)
    expect(images(html)).toHaveLength(1)
    expect(attribute(img!, "alt")).toContain("Circuit de la Sarthe")
    // The image service resizes it: the source path is in its query string.
    const source = decodeURIComponent(attribute(img!, "src")!)
    expect(source).toContain("url=/images/circuits/circuit-de-la-sarthe/")
    // It is the page's first picture, so it is never held back.
    expect(img).not.toContain('loading="lazy"')
    expect(html).toContain("Nic Redhead")
    expect(html).toContain("CC BY-SA 2.0")
    expect(html).toContain(
      "https://commons.wikimedia.org/wiki/File:Le_Mans_Esses_at_night.jpg"
    )
    expect(html).toContain("<figcaption")
  })

  it("sits in the title block between the title and the facts", () => {
    const html = renderToStaticMarkup(
      createElement(Shell, {
        title: "A guide",
        publishedAt: "2026-11-28",
        updatedAt: "2026-12-15",
        headings: [],
        facts: [{ label: "Race", value: "June 12–13, 2027", sources: ["x"] }],
        hero
      })
    )
    const title = html.indexOf("guide-title")
    const photo = html.indexOf('data-guide-hero="venue"')
    const facts = html.indexOf('aria-label="At a glance"')
    expect(title).toBeGreaterThanOrEqual(0)
    expect(photo).toBeGreaterThan(title)
    expect(facts).toBeGreaterThan(photo)
    expect(html).toContain('data-hero="venue"')
    expect(html.match(/<h1\b/g)).toHaveLength(1)
  })
})

describe("a grid of venue cards", () => {
  const hero = requireGuideHero("motogp-2027-first-timer-guide")

  it("gives every venue its photograph, its name and its own credit", () => {
    expect(hero.kind).toBe("venues")
    if (hero.kind !== "venues") return
    const html = renderToStaticMarkup(createElement(GuideHeroVisual, { hero }))
    expect(html).toContain('data-guide-hero="venues"')
    expect(html.match(/<li class="guide-venue-card">/g)).toHaveLength(
      hero.venues.length
    )
    const tags = images(html)
    expect(tags).toHaveLength(hero.venues.length)
    const alts = tags.map(tag => attribute(tag, "alt")!)
    for (const venue of hero.venues) {
      expect(alts).toContain(venue.photo.alt)
      expect(html).toContain(venue.title)
      expect(html).toContain(`href="${venue.href}"`)
    }
    // Small cards load as they come into view.
    for (const tag of tags) expect(tag).toContain('loading="lazy"')
    // Each card carries its own credit behind its button.
    const cards = html.split('<li class="guide-venue-card">').slice(1)
    hero.venues.forEach(({ photo }, index) => {
      const card = cards[index]
      expect(card).toContain('aria-label="Photo credit"')
      expect(card).toContain(photo.author)
      expect(card).toContain(photo.licence)
      expect(card).toContain(photo.sourcePageUrl)
    })
  })

  it("adds nothing to the title block for a hero the article draws itself", () => {
    const html = renderToStaticMarkup(
      createElement(Shell, {
        title: "A guide",
        publishedAt: "2026-11-28",
        updatedAt: "2026-11-28",
        headings: [],
        hero: { kind: "figure", id: "hero-yas-sunset" }
      })
    )
    expect(images(html)).toHaveLength(0)
    expect(html).toContain('data-hero="figure"')
    expect(html).not.toContain("data-guide-hero")
  })
})

describe("hero photographs are the venue's own, and credited", () => {
  it("takes the hub's hero first and the race card's only as a stand-in", () => {
    // The hub's own photograph fills the slot when the hub has one. Until
    // then the German Grand Prix race card's photograph of the circuit does,
    // and the guide never opens without a picture of the right venue.
    const hero = resolveGuideHero(
      "motogp-sachsenring-2027-tickets-travel-guide"
    )
    expect(hero?.kind).toBe("venue")
    if (hero?.kind !== "venue") return
    expect(hero.photo.alt.toLowerCase()).toContain("sachsenring")
    expect(hero.photo.sourcePageUrl).toContain("Sachsenring")
  })
})
