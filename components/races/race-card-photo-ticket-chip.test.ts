import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { RaceCard } from "@/components/races/RaceCard"
import { ListingCardView } from "@/components/races/race-listing-card-view"
import type { ListingCardModel } from "@/components/races/race-listing-card-view"
import type { SeriesCalendarRace } from "@/lib/series-card-image"
import { ticketChip } from "@/lib/race-tile"

const BAHRAIN_SLUG = "bapco-energies-8-hours-of-bahrain-2027-wec-2027"
const SANYA_SLUG = "sanya-e-prix-2027-formula-e-2027"
const PHOTO_SRC = "/images/race-cards/bahrain-wec-2022.webp"

function raceFor(
  slug: string,
  name: string,
  series: { short_name: string; slug: string; accent_color: string }
): SeriesCalendarRace {
  return {
    id: slug,
    name,
    slug,
    date: "2027-11-06T12:00:00.000Z",
    season: 2027,
    country: "Bahrain",
    status: "upcoming",
    series,
    circuit: {
      name: "Bahrain International Circuit",
      location: "Sakhir, Bahrain",
      country: "Bahrain",
      image_url: null,
      timezone_id: "Asia/Bahrain"
    }
  }
}

const bahrain = raceFor(
  BAHRAIN_SLUG,
  "Bapco Energies 8 Hours of Bahrain 2027",
  {
    short_name: "WEC",
    slug: "wec",
    accent_color: "#0067a0"
  }
)
const sanya = raceFor(SANYA_SLUG, "Sanya E-Prix 2027", {
  short_name: "Formula E",
  slug: "formula-e",
  accent_color: "#00a19b"
})

function listingModelFor(race: SeriesCalendarRace): ListingCardModel {
  return {
    id: race.id,
    timing: "upcoming",
    seriesSlug: race.series?.slug ?? "wec",
    seriesLabel: race.series?.short_name ?? null,
    seriesColor: race.series?.accent_color ?? null,
    name: race.name,
    circuitName: race.circuit?.name ?? "",
    country: race.country,
    location: race.circuit?.location ?? "",
    month: "November",
    dateIso: race.date,
    dateLabel: "November 5–6, 2027",
    href: `/races/${race.slug}`,
    slug: race.slug,
    season: race.season,
    cancelled: false,
    cancellationReason: null,
    listingState: "empty",
    image: {
      src: PHOTO_SRC,
      sizes: "(max-width: 640px) calc(100vw - 8rem), 33vw",
      alt: race.name
    },
    fallbackTitle: race.name,
    fallbackSeries: race.series?.short_name ?? null,
    fallbackCountry: race.country
  }
}

function chipLabel(slug: string) {
  const chip = ticketChip({ slug, listingState: "empty" })
  expect(chip).not.toBeNull()
  return chip!.label
}

function overlayMarkup(html: string, marker: string): string {
  const start = html.indexOf(marker)
  expect(start).toBeGreaterThanOrEqual(0)
  const end = html.indexOf("</span></div>", start)
  return html.slice(
    start,
    end === -1 ? undefined : end + "</span></div>".length
  )
}

describe("photo card ticket chip", () => {
  it.each([
    [bahrain, "Tickets not on sale yet"],
    [sanya, "Register interest"]
  ] as const)(
    "shows the chip over the photo on the RaceCard grid (%s)",
    (race, label) => {
      expect(chipLabel(race.slug!)).toBe(label)
      const html = renderToStaticMarkup(
        createElement(RaceCard, { race, listingState: "empty" })
      )
      expect(html).toContain('data-race-card-ticket-overlay=""')
      const overlay = overlayMarkup(html, "data-race-card-ticket-overlay")
      expect(overlay).toContain("data-card-ticket-chip")
      expect(overlay).toContain(label)
      expect(overlay).not.toMatch(/class="[^"]*\bhidden\b[^"]*"/)
      expect(html).toContain("overflow-hidden")
      // The photo is present, so the tile and its chip do not render.
      expect(html).not.toContain("data-race-image-fallback")
      expect(html.match(new RegExp(label, "g"))).toHaveLength(1)
    }
  )

  it.each([
    [bahrain, "Tickets not on sale yet"],
    [sanya, "Register interest"]
  ] as const)(
    "shows the chip next to the title on the RaceCard list (%s)",
    (race, label) => {
      const html = renderToStaticMarkup(
        createElement(RaceCard, {
          race,
          variant: "list",
          listingState: "empty"
        })
      )
      expect(html).toContain("data-card-ticket-chip")
      expect(html).toContain(label)
      expect(html.match(new RegExp(label, "g"))).toHaveLength(1)
      const chipStart = html.indexOf("data-card-ticket-chip")
      const titleEnd = html.indexOf("</h3>")
      expect(chipStart).toBeGreaterThan(titleEnd)
    }
  )

  it.each([
    [bahrain, "Tickets not on sale yet"],
    [sanya, "Register interest"]
  ] as const)(
    "shows the chip over the photo and next to the list title in ListingCardView (%s)",
    (race, label) => {
      const html = renderToStaticMarkup(
        createElement(ListingCardView, { model: listingModelFor(race) })
      )
      expect(html).toContain("data-race-listing-ticket-overlay")
      const overlay = overlayMarkup(html, "data-race-listing-ticket-overlay")
      expect(overlay).toContain(label)
      expect(overlay).not.toMatch(/class="[^"]*\bhidden\b[^"]*"/)
      expect(html).toContain("data-race-listing-ticket-inline")
      const inlineStart = html.indexOf("data-race-listing-ticket-inline")
      const inline = html.slice(
        inlineStart,
        html.indexOf("</span></span>", inlineStart)
      )
      expect(inline).toContain(label)
      expect(inline).not.toMatch(/class="[^"]*\bhidden\b[^"]*"/)
      expect(inlineStart).toBeGreaterThan(html.indexOf("</h3>"))
    }
  )

  it("keeps the chip exactly once on a tile card with no photo", () => {
    // A later season: the 2027 Arlington card wears a locator map, not a tile.
    const tileRace = raceFor(
      "grand-prix-of-arlington-2030-indycar-2030",
      "Grand Prix of Arlington 2030",
      { short_name: "IndyCar", slug: "indycar", accent_color: "#0033a0" }
    )
    const label = chipLabel(tileRace.slug!)
    const html = renderToStaticMarkup(
      createElement(RaceCard, { race: tileRace, listingState: "empty" })
    )
    expect(html).toContain("data-race-image-fallback")
    expect(html).not.toContain("data-race-card-ticket-overlay")
    expect(html).not.toContain("data-card-ticket-chip")
    expect(html.match(new RegExp(label, "g"))).toHaveLength(1)
  })

  it("does not add an overlay to a photo card that shows Find tickets", () => {
    const card = renderToStaticMarkup(
      createElement(RaceCard, { race: bahrain, listingState: "listed" })
    )
    expect(card).not.toContain("data-race-card-ticket-overlay")
    expect(card).not.toContain("data-card-ticket-chip")
    expect(card).toContain("Find tickets")

    const listing = renderToStaticMarkup(
      createElement(ListingCardView, {
        model: { ...listingModelFor(bahrain), listingState: "listed" }
      })
    )
    expect(listing).not.toContain("data-race-listing-ticket-overlay")
    expect(listing).not.toContain("data-race-listing-ticket-inline")
    expect(listing).not.toContain("data-card-ticket-chip")
    expect(listing).toContain("Find tickets")
  })

  it("hides the photo chip when a failed photo reveals the tile chip", () => {
    const css = readFileSync(
      path.join(process.cwd(), "styles/race-card-media.css"),
      "utf8"
    )
    expect(css).toMatch(
      /:has\(> \[data-race-image-fallback\]\)\s*\[data-race-card-ticket-overlay\]\s*\{\s*display: none !important;/
    )
    const listingSource = readFileSync(
      path.join(process.cwd(), "components/races/race-listing-card-view.tsx"),
      "utf8"
    )
    expect(listingSource).toMatch(
      /\.race-listing-photo\[data-race-photo-failed\] \[data-race-listing-ticket-overlay\]\{display:none !important\}/
    )
    expect(listingSource).toMatch(
      /\[data-race-card\]:has\(\.race-listing-photo\[data-race-photo-failed\]\) \.race-listing-ticket-inline\{display:none !important\}/
    )
  })
  it("styles the card chip without relying on Tailwind utilities", () => {
    const surfaces = [
      renderToStaticMarkup(
        createElement(RaceCard, { race: bahrain, listingState: "empty" })
      ),
      renderToStaticMarkup(
        createElement(RaceCard, {
          race: bahrain,
          variant: "list",
          listingState: "empty"
        })
      ),
      renderToStaticMarkup(
        createElement(ListingCardView, { model: listingModelFor(bahrain) })
      )
    ]
    for (const html of surfaces) {
      const chipTag = /<span[^>]*data-card-ticket-chip=""[^>]*>/.exec(html)
      expect(chipTag).not.toBeNull()
      const tag = chipTag![0]
      expect(tag).toContain("background-color:rgba(0, 0, 0, 0.68)")
      expect(tag).toContain("color:rgb(255, 255, 255)")
      expect(tag).toContain("border:1px solid rgba(255, 255, 255, 0.35)")
      expect(tag).toContain("border-radius:999px")
      expect(tag).toContain("padding:2px 8px")
      expect(tag).toContain("font-size:12px")
      expect(tag).toContain("line-height:16px")
      expect(tag).toContain("white-space:nowrap")
      expect(tag).not.toContain("bg-black")
      expect(tag).not.toContain("text-white")
      expect(html).toContain('style="width:14px;height:14px;flex-shrink:0"')
    }
  })

  it("puts the series photo chip under the badge while the phone consent bar is open", () => {
    const css = readFileSync(
      path.join(process.cwd(), "styles/race-card-media.css"),
      "utf8"
    )
    expect(css).toMatch(
      /@media \(max-width: 639px\)[\s\S]*html:has\(\[data-analytics-consent-bar\]\)\s*\[data-series-page\]\s*\[data-race-card\]\s*\[data-race-card-media-top\]\s*\{[^}]*flex-direction:\s*column;/
    )
    expect(css).toMatch(
      /\[data-race-card-media-top\]\s*\{[^}]*justify-content:\s*space-between;/
    )
    expect(css).toMatch(
      /\[data-race-card-ticket-overlay\]\s*\{[^}]*max-width:\s*100%;/
    )
    const html = renderToStaticMarkup(
      createElement(RaceCard, { race: bahrain, listingState: "empty" })
    )
    expect(html).toContain("data-race-card-media-top")
    const upcoming = readFileSync(
      path.join(process.cwd(), "components/home/race-shelf.tsx"),
      "utf8"
    )
    expect(upcoming).not.toContain("data-race-card-ticket-overlay")
  })
})
