import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import GuidePage from "@/app/(marketing)/guides/[slug]/page"
import { PhotoSlot } from "@/components/guides/indycar-shared"
import { StatusChip } from "@/components/guides/indycar-status"
import {
  IndycarTrackerTable,
  TrackerPrice
} from "@/components/guides/indycar-tracker-table"
import {
  INDYCAR_2027_TRACKER,
  INDYCAR_TICKET_STATUSES,
  type IndycarTrackerRow
} from "@/data/guides/indycar-2027-ticket-tracker"
import {
  IMS_MAP_NARROW,
  IMS_MAP_WIDE
} from "@/data/guides/indianapolis-motor-speedway-map"
import {
  INDY_500_MAP_KEY,
  INDY_500_MAY_DAYS,
  INDY_500_MAY_EVENTS
} from "@/data/guides/indianapolis-500-2027-first-timer-guide-visuals"
import { INDY_500_FIRST_TIMER_PHOTOS } from "@/data/guides/indycar-guide-photos"
import { contrastRatio } from "@/lib/color-contrast"
import { formatDistanceKm } from "@/lib/format-distance"
import { resolveGuideFacts } from "@/lib/guide-facts"
import { getGuide } from "@/lib/guides"
import { IMAGE_CREDIT_PHOTOS } from "@/lib/image-credits"
import {
  plainMarkdown,
  sentences,
  splitAtHeadings,
  splitTable
} from "@/lib/indycar-guide-sections"
import {
  INDYCAR_STATUS_LABELS,
  sortTrackerRows,
  trackerDateRange,
  trackerPriceCell,
  trackerRaceDay,
  trackerShortDates,
  trackerStatusCounts
} from "@/lib/indycar-tracker"

const FIRST_TIMER = "indianapolis-500-2027-first-timer-guide"
const TRACKER = "indycar-2027-ticket-on-sale-dates"

async function render(slug: string): Promise<string> {
  return renderToStaticMarkup(
    await GuidePage({ params: Promise.resolve({ slug }) })
  )
}

function visibleText(html: string): string {
  return (
    html
      .replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
      // The "Ad" badge after an affiliate link is markup the guide file lacks.
      .replace(/<span data-affiliate-ad[^>]*>[\s\S]*?<\/span><\/span>/g, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&#x27;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
  )
}

/** Spacing differs between markdown and markup, so compare without it. */
const squash = (text: string) => text.replace(/\s+/g, "")

/** Every sentence, cell and list item of a guide file, as plain text. */
function copyFragments(body: string): string[] {
  return body
    .split("\n")
    .filter(line => !/^\|[-|\s]*\|?$/.test(line) && !line.startsWith("{{"))
    .flatMap(line =>
      line.startsWith("|")
        ? line.split("|")
        : [line.replace(/^#{1,3} /, "").replace(/^- /, "")]
    )
    .map(part => plainMarkdown(part).trim())
    .flatMap(sentences)
    .map(squash)
    .filter(Boolean)
}

describe("IndyCar templates keep every line of the guide copy", () => {
  it("prints the first-timer guide in full", async () => {
    const body = resolveGuideFacts(getGuide(FIRST_TIMER)!.body)
    const page = squash(visibleText(await render(FIRST_TIMER)))
    const missing = copyFragments(body).filter(
      fragment => !page.includes(fragment)
    )
    expect(missing).toEqual([])
  })

  it("prints the tracker prose in full", async () => {
    // The "All 18 races" markdown table is drawn from the tracker data,
    // which the next block checks against it row by row.
    const body = getGuide(TRACKER)!.body.replace(
      /(\n## All 18 races\n)[\s\S]*?(\n## )/,
      "$1$2"
    )
    const page = squash(visibleText(await render(TRACKER)))
    const missing = copyFragments(body).filter(
      fragment => !page.includes(fragment)
    )
    expect(missing).toEqual([])
  })
})

describe("tracker data matches the guide file", () => {
  const body = getGuide(TRACKER)!.body
  const { sections } = splitAtHeadings(body, 2)
  const table = splitTable(
    sections.find(section => section.title === "All 18 races")!.body
  )
  const races = splitAtHeadings(
    sections.find(section => section.title === "Race by race")!.body,
    3
  ).sections
  const symbol = { USD: "US$", EUR: "€", CAD: "C$" } as const
  const money = (value: number | null, row: IndycarTrackerRow) =>
    value === null
      ? "Not listed yet"
      : value === 0
        ? "Free"
        : `${symbol[row.currency]}${value}`

  it("agrees on names, links, status and both prices", () => {
    expect(INDYCAR_2027_TRACKER).toHaveLength(18)
    expect(table.rows).toHaveLength(18)
    INDYCAR_2027_TRACKER.forEach((row, index) => {
      const [round, name, , status, lowest, raceDay] = table.rows[index]
      expect(Number(round)).toBe(row.round)
      expect(plainMarkdown(name)).toBe(row.name)
      expect(name).toContain(`](/races/${row.raceSlug})`)
      expect(status).toBe(row.statusNote ?? INDYCAR_STATUS_LABELS[row.status])
      const listed = (value: number | null) =>
        row.listingNote && value !== null
          ? `From ${money(value, row)} (${row.listingNote})`
          : money(value, row)
      expect(lowest).toBe(listed(row.lowestPrice))
      const pass = row.lowestRaceDayPass ? ` (${row.lowestRaceDayPass})` : ""
      expect(raceDay).toBe(`${listed(row.lowestRaceDayPrice)}${pass}`)
    })
  })

  it("agrees on dates, official names, notes and seller links", () => {
    INDYCAR_2027_TRACKER.forEach((row, index) => {
      const race = races[index]
      const plain = plainMarkdown(race.body)
      expect(race.heading).toContain(`](/circuits/${row.circuitSlug})`)
      expect(plain).toContain(
        `${trackerDateRange(row)} · Race day ${trackerRaceDay(row.raceDay)}`
      )
      expect(race.body).toContain(`[${row.sellerName}](${row.sellerUrl})`)
      expect(/^\*\*Official name:\*\* (.+)$/m.exec(race.body)?.[1]).toBe(
        row.officialName
      )
      for (const text of [
        row.lowestBuys,
        row.priceBlankNote,
        row.raceDayBlankNote
      ]) {
        if (text) {
          expect(plain.toLowerCase()).toContain(text.toLowerCase())
        }
      }
      expect(row.checkedOn).toBe("2026-12-13")
    })
  })

  it("never fills a blank price and gives each blank a reason", () => {
    for (const row of INDYCAR_2027_TRACKER) {
      if (row.lowestPrice !== null) continue
      expect(row.priceBlankReason).toBe(
        row.status === "on_sale" ? "checkout_only" : "not_on_sale"
      )
      expect(trackerPriceCell(row)).toEqual({
        kind: "blank",
        label: "Not listed yet",
        note: row.priceBlankNote
      })
    }
    expect(
      trackerStatusCounts(INDYCAR_2027_TRACKER).map(entry => [
        entry.status,
        entry.count
      ])
    ).toEqual([
      ["on_sale", 13],
      ["renewals_or_presale_only", 1],
      ["not_on_sale_yet", 4]
    ])
  })
})

describe("tracker display rules", () => {
  const sample = INDYCAR_2027_TRACKER[0]

  it("gives every status an icon and a word", () => {
    for (const status of INDYCAR_TICKET_STATUSES) {
      const html = renderToStaticMarkup(createElement(StatusChip, { status }))
      expect(html).toContain(`data-status="${status}"`)
      expect(html).toContain("<svg")
      expect(html).toContain(INDYCAR_STATUS_LABELS[status])
    }
  })

  it("strikes a sold-out price through and says so", () => {
    const row: IndycarTrackerRow = {
      ...sample,
      status: "sold_out",
      lowestPrice: 171
    }
    const html = renderToStaticMarkup(createElement(TrackerPrice, { row }))
    expect(html).toContain("<s>$171</s>")
    expect(html).toContain("Sold out")
  })

  it("shows free, from and per-race currency prices", () => {
    const find = (name: string) =>
      trackerPriceCell(INDYCAR_2027_TRACKER.find(row => row.name === name)!)
    expect(find("Detroit")).toEqual({
      kind: "price",
      amount: "Free",
      code: null
    })
    expect(find("Arlington")).toMatchObject({
      amount: "From $20",
      code: "USD"
    })
    expect(find("Barcelona")).toMatchObject({ amount: "€95", code: "EUR" })
    expect(
      trackerPriceCell({
        ...sample,
        currency: "CAD",
        lowestPrice: 40
      })
    ).toMatchObject({ amount: "C$40", code: "CAD" })
  })

  it("sorts by face value and keeps blank prices last", () => {
    for (const direction of ["ascending", "descending"] as const) {
      const sorted = sortTrackerRows(INDYCAR_2027_TRACKER, "price", direction)
      const prices = sorted.map(row => row.lowestPrice)
      const listed = prices.filter((price): price is number => price !== null)
      expect(prices.slice(0, listed.length)).toEqual(listed)
      expect(listed).toEqual(
        [...listed].sort((a, b) => (direction === "ascending" ? a - b : b - a))
      )
    }
    expect(
      sortTrackerRows(INDYCAR_2027_TRACKER, "date").map(row => row.round)
    ).toEqual(INDYCAR_2027_TRACKER.map(row => row.round))
    expect(sortTrackerRows(INDYCAR_2027_TRACKER, "name")[0].name).toBe(
      "Arlington"
    )
  })

  it("writes dates month first", () => {
    const portland = INDYCAR_2027_TRACKER[13]
    expect(trackerDateRange(portland)).toBe("July 30–August 1, 2027")
    expect(trackerShortDates(portland)).toBe("Jul 30–Aug 1")
    expect(trackerShortDates(sample)).toBe("Mar 5–7")
    expect(trackerRaceDay(sample.raceDay)).toBe("Sunday, March 7")
  })

  it("has sort buttons in the headers, aria-sort and a mobile sort menu", () => {
    const html = renderToStaticMarkup(
      createElement(IndycarTrackerTable, { rows: INDYCAR_2027_TRACKER })
    )
    expect(html).toMatch(
      /<th scope="col" aria-sort="ascending"><button[^>]*>Date/
    )
    expect(html.match(/aria-sort="none"><button/g)).toHaveLength(3)
    expect(html).toContain("<caption")
    expect(html).toContain('<th scope="row">')
    expect(html).toMatch(/Sort by<select/)
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1)
    expect(html).toContain("Official name: Würth 250")
    expect(html).toContain("Title for 2027 not confirmed yet")
    expect(html).not.toContain("/go/")
    expect(html).not.toContain("/api/redirect")
  })

  it("keeps a visible note when there is nothing to list", () => {
    const html = renderToStaticMarkup(
      createElement(IndycarTrackerTable, { rows: [] })
    )
    expect(html).toContain("No races to show yet.")
  })
})

describe("IndyCar template structure", () => {
  it("has one h1 and labels every section from a heading on the page", async () => {
    for (const slug of [FIRST_TIMER, TRACKER]) {
      const html = await render(slug)
      expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
      const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
      expect(new Set(ids).size, slug).toBe(ids.length)
      for (const [, id] of html.matchAll(/aria-labelledby="([^" ]+)"/g)) {
        expect(ids, `${slug} ${id}`).toContain(id)
      }
      for (const table of html.match(/<table[\s\S]*?<\/table>/g) ?? []) {
        expect(table).toContain("<caption")
        expect(table).toContain('scope="col"')
      }
      expect(visibleText(html)).not.toMatch(/\d\s?mi\b/)
      expect(html).not.toContain("/go/")
      expect(html).not.toContain("/api/redirect/")
    }
  })

  it("lays the first-timer guide out in four steps with its figures", async () => {
    const html = await render(FIRST_TIMER)
    for (const id of [
      "before-you-go",
      "race-week",
      "race-day",
      "getting-out",
      "checklist"
    ]) {
      expect(html).toContain(`id="${id}"`)
      expect(html).toContain(`href="#${id}"`)
    }
    expect(html).toContain("icg-hero-photo")
    expect(html).not.toContain("data-hero-tile")
    expect(html).toContain('aria-label="Largest cooler allowed: 46 × 38')
    expect(html).toContain("Re-entry rule: not on PitLane Travel yet")
    expect(html).toContain("Bag size limit: not on PitLane Travel yet")
    // Each checkbox sits inside its label, so the whole row is the target.
    const boxes = html.match(/<input type="checkbox"/g) ?? []
    expect(boxes.length).toBeGreaterThan(5)
    expect(html.match(/<label><input type="checkbox"/g)).toHaveLength(
      boxes.length
    )
  })

  it("draws the speedway map with a text alternative and its credit", async () => {
    for (const map of [IMS_MAP_WIDE, IMS_MAP_NARROW]) {
      expect(map.svg).toContain('role="img"')
      expect(map.svg).toContain("<title")
      expect(map.svg).toContain("<desc")
      expect(map.svg).toContain(
        formatDistanceKm(2, { style: "long" }) as string
      )
    }
    const text = visibleText(await render(FIRST_TIMER))
    expect(text.replace(/\s+/g, " ")).toContain(
      "© OpenStreetMap contributors , ODbL . For location only. Not for navigation."
    )
    for (const item of INDY_500_MAP_KEY) expect(text).toContain(item.title)
  })

  it("keeps the calendar and map key facts the same as the guide", () => {
    const body = resolveGuideFacts(getGuide(FIRST_TIMER)!.body)
    for (const [kind, event] of Object.entries(INDY_500_MAY_EVENTS)) {
      if (kind !== "grand-prix") {
        expect(body).toContain(event.price.replace(/ a day$/, ""))
      }
    }
    expect(Object.keys(INDY_500_MAY_DAYS).map(Number)).toEqual([
      14, 15, 18, 19, 20, 21, 22, 23, 24, 28, 29, 30, 31
    ])
    for (const phrase of [
      "1904 S High School Road",
      "402 Kentucky Avenue",
      "Both lots open at 6:00 AM ET and cost US$20 a vehicle.",
      "On Race Day, drop-off and pick-up is at the corner of 10th and Polco Streets."
    ]) {
      expect(body).toContain(phrase)
    }
  })

  it("draws the venue at the same size when a photo is missing", () => {
    const photo = renderToStaticMarkup(
      createElement(PhotoSlot, { photo: null, ratio: "16 / 9" })
    )
    expect(photo).toContain('data-indycar-art="outline"')
    expect(photo).toContain("aspect-video")
    expect(photo).toContain("indianapolis-motor-speedway.svg")
    expect(photo).toContain("OpenStreetMap contributors")
    expect(photo).not.toMatch(/coming soon|permission to publish/i)
  })
})

describe("IndyCar guide photos", () => {
  const credits = [
    "Photo: CantingWall3286, CC0, via Wikimedia Commons",
    "Photo: Zach Catanzareti Photo, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
    "Photo: NaBUru38, CC BY-SA 4.0 (cropped), via Wikimedia Commons"
  ]

  it("credits each photo in full on the guide and lists it", async () => {
    const html = await render(FIRST_TIMER)
    const text = visibleText(html).replace(/\s+/g, " ").replace(/ ,/g, ",")
    for (const credit of credits) expect(text).toContain(credit)
    for (const photo of Object.values(INDY_500_FIRST_TIMER_PHOTOS)) {
      expect(existsSync(path.join(process.cwd(), "public", photo.src))).toBe(
        true
      )
      expect(html).toContain(`src="${photo.src}"`)
      expect(
        IMAGE_CREDIT_PHOTOS.filter(entry => entry.src === photo.src)
      ).toHaveLength(1)
    }
    // The tracker opens with venue cards and gives every race card its
    // venue's photograph. Each is a credited photograph of that venue.
    const tracker = await render(TRACKER)
    const pictures = [...tracker.matchAll(/<img [^>]*>/g)].map(m => m[0])
    expect(pictures.length).toBeGreaterThanOrEqual(20)
    for (const picture of pictures) {
      expect(picture.match(/alt="([^"]+)"/)?.[1]?.length ?? 0).toBeGreaterThan(
        10
      )
    }
    // One credit line under the hero grid, and one under each race card.
    expect(tracker).toContain("via Wikimedia Commons")
    expect(
      tracker.match(/>Wikimedia Commons<\/a>/g)?.length ?? 0
    ).toBeGreaterThanOrEqual(18)
    for (const row of INDYCAR_2027_TRACKER) {
      expect(tracker).toContain(`data-race-card-photo="${row.circuitSlug}"`)
    }
  })
})

describe("IndyCar status colours", () => {
  const css = readFileSync(
    path.join(process.cwd(), "styles/indycar-guides.css"),
    "utf8"
  )
  const dark = /\.dark \.icg \{([\s\S]*?)\n\}/.exec(css)![1]
  const token = (name: string) =>
    new RegExp(`--icg-${name}: (#[0-9a-f]{6});`).exec(dark)![1]

  it("uses the agreed dark colours, readable on the dark card", () => {
    expect(token("success")).toBe("#8fd3a6")
    expect(token("warning")).toBe("#edb66f")
    expect(token("info")).toBe("#9cc8ea")
    for (const name of ["success", "warning", "info", "danger", "copper"]) {
      expect(contrastRatio(token(name), "#1c1916")).toBeGreaterThan(4.5)
    }
  })
})
