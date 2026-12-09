import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { WhatFansSay } from "@/components/races/what-fans-say/what-fans-say"
import { OfficialAccessNote } from "@/components/races/what-fans-say/official-access-note"
import { officialAccessNoteForRaceSlug } from "@/content/race-official-access-notes"
import { whatFansSayForRaceSlug } from "@/content/what-fans-say"

const JAPAN = "japanese-grand-prix-2027-f1-2027"

const SLUGS = [
  "bahrain-grand-prix-2027-f1-2027",
  "saudi-arabian-grand-prix-2027-f1-2027",
  "australian-grand-prix-2027-f1-2027",
  JAPAN
]

function render(slug: string): string {
  return renderToStaticMarkup(createElement(WhatFansSay, { slug }))
}

describe("WhatFansSay", () => {
  it("renders nothing for a race without authored copy", () => {
    expect(render("abu-dhabi-grand-prix-2027-f1-2027")).toBe("")
    expect(render("")).toBe("")
  })

  it("shows the heading, standard note, every item, credit link and footer", () => {
    for (const slug of SLUGS) {
      const block = whatFansSayForRaceSlug(slug)
      expect(block, slug).not.toBeNull()
      const html = render(slug)

      expect(html).toContain('data-what-fans-say=""')
      expect(html).toContain(block!.heading)
      expect(html).toContain("What fans told other fans after past races.")
      expect(html).toContain("It isn&#x27;t official guidance.")

      expect(html.match(/data-what-fans-say-credit=""/g)).toHaveLength(
        block!.items.length
      )
      for (const item of block!.items) {
        for (const link of item.credit.links) {
          expect(html, `${slug} ${link.url}`).toContain(`href="${link.url}"`)
        }
      }
      expect(html).toContain('target="_blank"')
      expect(html).toContain('rel="noopener noreferrer"')

      if (block!.footer) {
        expect(html).toContain('data-what-fans-say-footer=""')
        expect(html).toContain(block!.footer)
      } else {
        expect(html).not.toContain('data-what-fans-say-footer=""')
      }
    }
  })

  it("keeps the opening copy for each race", () => {
    expect(render(SLUGS[0])).toContain(
      "Fans at the 2025 race said getting out was the weak point"
    )
    expect(render(SLUGS[1])).toContain(
      "the best plan was to be dropped off at Red Sea Mall"
    )
    expect(render(SLUGS[2])).toContain("Anzac Station worked well")
    expect(render(SLUGS[3])).toContain(
      "the 2026 merchandise was mostly gone a few hours after opening"
    )
  })
})

describe("OfficialAccessNote", () => {
  it("renders the Japan Getting there sentences with their official links", () => {
    const note = officialAccessNoteForRaceSlug(JAPAN)
    expect(note).not.toBeNull()
    const html = renderToStaticMarkup(
      createElement(OfficialAccessNote, { paragraphs: note! })
    )
    expect(html).toContain(
      "Suzuka Circuit asks visitors not to use Suzuka Circuit Ino Station"
    )
    expect(html).toContain("waits of over three hours")
    expect(html).toContain("Kintetsu Shiroko Station")
    expect(html).toContain("Checked November 29, 2026.")
    expect(html).toContain('href="https://www.suzukacircuit.jp/eng/f1/access/"')
    expect(html).toContain("Suzuka Circuit, seat information")
    expect(html).toContain(
      'href="https://www.suzukacircuit.jp/eng/f1/ticket/readme.html"'
    )
    expect(html).toContain('target="_blank"')
    expect(html).toContain('rel="noopener noreferrer"')
  })

  it("is only authored for the Japanese Grand Prix", () => {
    expect(officialAccessNoteForRaceSlug(JAPAN)).not.toBeNull()
    expect(
      officialAccessNoteForRaceSlug("bahrain-grand-prix-2027-f1-2027")
    ).toBeNull()
    expect(officialAccessNoteForRaceSlug(null)).toBeNull()
  })
})

describe("race information tab wiring", () => {
  it("adds the Japan note to Getting there, then the fan block after the official sections", () => {
    const source = readFileSync(
      path.join(process.cwd(), "components/races/tabs/RaceInfoTab.tsx"),
      "utf8"
    )
    expect(source).toContain("officialAccessNoteForRaceSlug")
    const gettingThereAt = source.indexOf('headingId="getting-there-h"')
    const noteAt = source.indexOf("<OfficialAccessNote")
    const whereToStayAt = source.indexOf('headingId="where-to-stay-h"')
    expect(gettingThereAt).toBeGreaterThan(-1)
    expect(noteAt).toBeGreaterThan(gettingThereAt)
    expect(whereToStayAt).toBeGreaterThan(noteAt)
    expect(source).toMatch(
      /<InfoFillSection\s+section=\{\{ \.\.\.guides!,[\s\S]*<WhatFansSay slug=\{race.slug\} \/>/
    )
    expect(source.indexOf("<OfficialAccessNote")).toBeLessThan(
      source.indexOf("<WhatFansSay slug={race.slug}")
    )
  })
})

describe("race page information tab", () => {
  it("renders the fan block on all four 2027 opener pages", async () => {
    const { RaceInfoTab } = await import("@/components/races/tabs/RaceInfoTab")
    for (const slug of SLUGS) {
      const race = {
        id: `race-${slug}`,
        name: slug,
        slug,
        date: "2027-03-14T00:00:00.000Z",
        weekend_start: "2027-03-12T00:00:00.000Z",
        weekend_end: "2027-03-14T00:00:00.000Z",
        status: "scheduled",
        series: { slug: "f1", name: "Formula 1" },
        circuit: {
          id: "circuit",
          name: "Test Circuit",
          location: "Test",
          country: "Test",
          details: null,
          track_map_url: null,
          local_attractions: [],
          transport_info: [],
          timezone_id: null
        }
      } as unknown as import("@/types/race").RaceWithDetails
      const html = renderToStaticMarkup(createElement(RaceInfoTab, { race }))
      const block = whatFansSayForRaceSlug(slug)!
      expect(html, slug).toContain(block.heading)
      expect(html, slug).toContain(
        "What fans told other fans after past races."
      )
      expect(html, slug).toContain(
        `href="${block.items[0].credit.links[0].url}"`
      )
      if (block.footer) expect(html, slug).toContain(block.footer)
      if (slug === JAPAN) {
        expect(html, slug).toContain(
          "Suzuka Circuit asks visitors not to use Suzuka Circuit Ino Station"
        )
        expect(html, slug).toContain(
          'href="https://www.suzukacircuit.jp/eng/f1/ticket/readme.html"'
        )
      }
    }
  })
})
