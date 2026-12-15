import { existsSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import GuidePage, {
  generateMetadata,
  generateStaticParams
} from "@/app/(marketing)/guides/[slug]/page"
import { GuideDayTabs } from "@/components/guides/guide-day-tabs"
import { segmentGuide } from "@/components/guides/guide-figures"
import { CIRCUIT_PHOTOS, findCircuitPhoto } from "@/data/circuit-photos"
import { daytona5002027Faq } from "@/data/guides/daytona-500-2027-planner-faq"
import { getGuidePresentation } from "@/lib/guide-presentation"
import { resolveGuidePhoto } from "@/lib/guide-photos"
import { getGuide, listGuides } from "@/lib/guides"
import { IMAGE_CREDIT_PHOTOS } from "@/lib/image-credits"

const SLUG = "daytona-500-2027-planner"
const CIRCUIT = "daytona-international-speedway"
const GUIDE_HREF = `/guides/${SLUG}`
const GUIDE_NAME = "Daytona 500 2027 planner"
const MONTHS =
  "January|February|March|April|May|June|July|August|September|October|November|December"

function body(): string {
  const guide = getGuide(SLUG)
  if (!guide) throw new Error(`no guide ${SLUG}`)
  return guide.body
}

function source(): string {
  return body().replace(/^# .+\n+/, "")
}

function visibleFaq(text: string): Array<{ name: string; text: string }> {
  const heading = text.match(/\n## Frequently asked questions\n/)
  if (!heading || heading.index === undefined) return []
  const start = heading.index + heading[0].length
  const next = text.indexOf("\n## ", start)
  return text
    .slice(start, next >= 0 ? next : text.length)
    .split(/\n\*\*/)
    .map(block => block.trim())
    .filter(Boolean)
    .map(block => {
      const [nameLine, ...answerLines] = block.split("\n")
      return {
        name: nameLine.replace(/\*\*$/, "").trim(),
        text: answerLines.join("\n").trim()
      }
    })
}

function jsonLdBlocks(html: string): Array<Record<string, unknown>> {
  return [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
    )
  ].map(match => JSON.parse(match[1]) as Record<string, unknown>)
}

describe("Daytona 500 2027 planner", () => {
  const guide = getGuide(SLUG)

  it("is published with the approved title and the day it was checked", () => {
    expect(guide).not.toBeNull()
    expect(guide!.title).toBe(
      "Daytona 500 2027 planner: Speedweeks tickets, camping and getting there"
    )
    expect(guide!.publishedAt).toBe("2026-12-15")
    expect(guide!.updatedAt).toBe("2026-12-15")
    expect(guide!.author).toBe("PitLane Travel")
    expect(guide!.readingMinutes).toBeGreaterThan(5)
    expect(guide!.body.startsWith(`# ${guide!.headline}`)).toBe(true)
    expect(guide!.title).not.toContain("PitLane Travel")
    // No NASCAR race page exists yet, so the guide links to none.
    expect(guide!.relatedRaces).toEqual([])
    expect(listGuides().map(item => item.slug)).toContain(SLUG)
    expect(generateStaticParams().map(item => item.slug)).toContain(SLUG)
  })

  it("writes dates month first and never hides an unpublished status", () => {
    const text = body()
    expect(
      text.match(new RegExp(`\\b\\d{1,2} (${MONTHS})\\b`))?.[0] ?? null
    ).toBeNull()
    expect(text).not.toMatch(/coming soon|\bTBC\b|to be confirmed/i)
    expect(text).toContain("Checked December 15, 2026")
    expect(text).toContain("no start time has been announced yet")
    expect(text).toContain("\n## Not announced yet\n")
    expect(text).toContain("Prices are not listed yet")
  })

  it("uses and, not an ampersand, in its title and headings", () => {
    expect(guide!.title).not.toContain("&")
    for (const heading of body().match(/^#{1,3} .+$/gm) ?? []) {
      expect(heading, heading).not.toContain("&")
    }
  })

  it("links only to guides that exist, and to no race or circuit page", () => {
    const text = body()
    const slugs = new Set(listGuides().map(item => item.slug))
    const internal = [...text.matchAll(/\]\((\/[^)\s]*)\)/g)].map(
      match => match[1]
    )
    expect(internal.length).toBeGreaterThan(0)
    for (const href of internal) {
      expect(href, href).toMatch(/^\/guides\/[a-z0-9-]+$/)
      expect(slugs.has(href.replace("/guides/", "")), href).toBe(true)
    }
  })

  it("states the official status for tickets, camping and the UK broadcaster", () => {
    const text = body()
    expect(text).toContain("Sunday, February 21, 2027")
    expect(text).toContain("February 13 to 21, 2027")
    expect(text).toContain("Tickets and packages available now")
    expect(text).toContain("every Speedweeks campground is sold out")
    expect(text).toContain("Ticketmaster")
    expect(text).toContain("1-800-PITSHOP")
    expect(text).toContain("NASCAR lists Premier Sports")
    expect(text).toContain("Daytona is five hours behind the UK")
    expect(text).toContain(
      "https://www.gov.uk/foreign-travel-advice/usa/entry-requirements"
    )
    expect(text).toContain("https://esta.cbp.dhs.gov/")
  })

  it("cites the track, NASCAR, the airport and the official time sources", () => {
    const sources = body().slice(body().indexOf("\n## Sources\n"))
    expect(sources.length).toBeGreaterThan(200)
    for (const url of [
      "https://www.daytonainternationalspeedway.com/events/daytona-500/",
      "https://www.daytonainternationalspeedway.com/events/speedweeks-by-adventhealth/",
      "https://www.daytonainternationalspeedway.com/speedweeks-camping/",
      "https://www.daytonainternationalspeedway.com/directions-and-parking/",
      "https://www.daytonainternationalspeedway.com/faq/",
      "https://www.nascar.com/international/how-to-watch",
      "https://cf.nascar.com/cacher/2027/race_list_basic.json",
      "https://www.flydaytonafirst.com/airline-and-flight-information/airline-information.stml",
      "https://www.time.gov/",
      "https://www.legislation.gov.uk/ukpga/1972/6/section/1"
    ]) {
      expect(sources, url).toContain(url)
    }
  })

  it("matches the visible FAQ to the FAQPage schema, question for question", () => {
    expect(daytona5002027Faq["@type"]).toBe("FAQPage")
    const visible = visibleFaq(body())
    expect(visible).toHaveLength(7)
    expect(daytona5002027Faq.mainEntity).toHaveLength(visible.length)
    daytona5002027Faq.mainEntity.forEach((entity, index) => {
      expect(entity.name).toBe(visible[index].name)
      expect(entity.acceptedAnswer.text).toBe(visible[index].text)
    })
  })

  it("renders one indexable article with the hero photograph and its credit", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: SLUG })
    })
    const canonical = `https://www.pitlanetravel.com${GUIDE_HREF}`
    expect(metadata.alternates).toEqual({ canonical })
    expect(metadata.robots).toEqual({ index: true, follow: true })

    const html = renderToStaticMarkup(
      await GuidePage({ params: Promise.resolve({ slug: SLUG }) })
    )
    expect(html.match(/<main[\s>]/g) ?? []).toHaveLength(0)
    expect(html.match(/<article[\s>]/g)).toHaveLength(1)
    expect(
      jsonLdBlocks(html)
        .map(block => block["@type"])
        .sort()
    ).toEqual(["Article", "BreadcrumbList", "FAQPage"])
    expect(html).toContain(
      "daytona-500-2027-planner/hero-frontstretch-mobile-800.webp"
    )
    expect(html).toContain(
      "daytona-500-2027-planner/hero-frontstretch-desktop-1600.webp"
    )
    expect(html).toContain(
      'src="/images/guides/daytona-500-2027-planner/hero-frontstretch-desktop-1600.jpg"'
    )
    expect(html).toContain("David Jones")
    expect(html).toContain("CC BY 2.0")
    expect(html).toContain('href="/guides/which-race-first-2027"')
    expect(html).toContain('rel="sponsored nofollow noopener noreferrer"')
    expect(html).not.toContain("/circuits/")
    expect(html).not.toContain("/races/")
  })

  it("shows a day picker for the six ticketed Speedweeks days", () => {
    const presentation = getGuidePresentation(SLUG)!
    const days = presentation.afterHeading?.["speedweeks-2027-day-by-day"]?.[0]
    expect(days?.type).toBe("days")
    if (days?.type !== "days") return
    expect(days.ticketLabel).toBe("Tickets")
    expect(days.days.map(day => day.tab)).toEqual([
      "Sat, Feb 13",
      "Wed, Feb 17",
      "Thu, Feb 18",
      "Fri, Feb 19",
      "Sat, Feb 20",
      "Sun, Feb 21"
    ])

    // Without script every day is visible, each with the ticket column heading.
    const html = renderToStaticMarkup(
      createElement(GuideDayTabs, {
        title: days.title,
        ticketLabel: days.ticketLabel,
        days: days.days
      })
    )
    expect(html.match(/class="guide-day"/g)).toHaveLength(6)
    expect(html).toContain(">Tickets</p>")
    expect(html).not.toContain("Single-day adult ticket")
  })

  it("files every photograph it shows for Daytona alone and credits each to this guide", () => {
    const presentation = getGuidePresentation(SLUG)!
    const photos = CIRCUIT_PHOTOS.filter(photo => photo.circuitSlug === CIRCUIT)
    expect(photos.length).toBeGreaterThanOrEqual(7)
    for (const photo of photos) {
      expect(photo.licenceCheckedOn).toBe("2026-12-15")
      expect(photo.sourcePageUrl).toMatch(
        /^https:\/\/commons\.wikimedia\.org\/wiki\/File:.+\.(?:jpg|JPG)$/
      )
      expect(photo.pages?.map(page => page.href)).toEqual([GUIDE_HREF])
      const rows = IMAGE_CREDIT_PHOTOS.filter(
        row => row.commonsUrl === photo.sourcePageUrl
      )
      // Until the circuit hub is published, the credits page links the guide only.
      expect(rows).toHaveLength(1)
      expect(rows[0]?.usedOn).toEqual([{ href: GUIDE_HREF, name: GUIDE_NAME }])
      for (const size of photo.sizes) {
        const file = path.join(
          process.cwd(),
          "public",
          "images",
          "circuits",
          CIRCUIT,
          `${photo.slot}-${size.width}.webp`
        )
        expect(existsSync(file), file).toBe(true)
      }
    }

    const refs = Object.values(presentation.afterHeading ?? {})
      .flatMap(blocks => [...blocks])
      .flatMap(block =>
        block.type === "cards"
          ? block.cards.flatMap(card => (card.photo ? [card.photo] : []))
          : []
      )
    expect(refs.length).toBeGreaterThanOrEqual(6)
    for (const ref of refs) {
      const photo = findCircuitPhoto(ref.circuitSlug, ref.slot)
      expect(photo, ref.slot).not.toBeNull()
      expect(photo!.licence).toMatch(/^(?:CC BY(?:-SA)? \d\.\d|Public domain)$/)
      const resolved = resolveGuidePhoto(ref)
      expect(resolved?.creditHtml).toContain(photo!.licence)
      expect(resolved?.creditHtml).toContain(photo!.sourcePageUrl)
    }
  })

  it("shows a credited hero figure before its first section, with files on disk", () => {
    const segments = segmentGuide(SLUG, source())
    const figures = segments.filter(segment => segment.kind === "figure")
    expect(figures).toHaveLength(1)
    const figure = figures[0]
    if (figure?.kind !== "figure") throw new Error("missing hero figure")
    expect(figure.figure.id).toBe("hero-frontstretch")
    expect(figure.figure.priority).toBe(true)
    // The figure sits between the introduction and the first section.
    const before = segments.slice(0, segments.indexOf(figure))
    expect(before.length).toBeGreaterThan(0)
    const introduction = before.flatMap(segment =>
      segment.kind === "markdown" ? [segment.text] : []
    )
    expect(introduction).toHaveLength(before.length)
    expect(introduction.join("\n")).not.toContain("\n## ")
    for (const file of [
      figure.figure.mobile.webp,
      figure.figure.mobile.jpg,
      figure.figure.desktop.webp,
      figure.figure.desktop.jpg
    ]) {
      expect(existsSync(path.join(process.cwd(), "public", file)), file).toBe(
        true
      )
    }
  })
})
