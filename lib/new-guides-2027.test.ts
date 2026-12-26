import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import GuidePage, {
  generateMetadata,
  generateStaticParams
} from "@/app/(marketing)/guides/[slug]/page"
import GuidesIndexPage from "@/app/(marketing)/guides/page"
import { azerbaijanGp2027Faq } from "@/data/guides/azerbaijan-grand-prix-2027-faq"
import { f1TicketSaleFaq } from "@/data/guides/f1-2027-ticket-on-sale-faq"
import { wecLaunchWeekFaq } from "@/data/guides/wec-2027-launch-week-faq"
import {
  buildArticleJsonLd,
  buildGuideBreadcrumbJsonLd,
  getGuide,
  listGuides
} from "./guides"

const WEC_SLUG = "wec-2027-launch-week"
const BAKU_SLUG = "azerbaijan-grand-prix-2027-tickets-travel"
const NEW_SLUGS = [WEC_SLUG, BAKU_SLUG] as const

const PRIVATE_MARKERS = [
  "<!--",
  "/workspace/",
  "SEO desk",
  "Engineering Lead",
  "VIDEO SLOT",
  "VideoObject",
  "DRAFT",
  "first draft",
  "up to 50",
  "50%"
]

const WEC_INTERNAL = [
  "/circuits/silverstone-circuit/grandstands",
  "/guides/f1-2027-ticket-on-sale-dates",
  "/guides/two-races-one-trip-2027",
  "/guides/which-race-first-2027",
  "/races/24-hours-of-le-mans-2027-wec-2027",
  "/races/6-hours-of-fuji-2027-wec-2027",
  "/races/6-hours-of-imola-2027-wec-2027",
  "/races/lone-star-le-mans-2027-wec-2027",
  "/races/totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
  "/series/wec"
]

const BAKU_INTERNAL = [
  "/circuits/baku-city-circuit/grandstands",
  "/guides/f1-2027-ticket-on-sale-dates",
  "/guides/which-race-first-2027",
  "/races/azerbaijan-grand-prix-2026-f1-2026",
  "/races/azerbaijan-grand-prix-2027-f1-2027",
  "/series/f1"
]

function visibleFaq(body: string): Array<{ name: string; text: string }> {
  const marker = "\n## FAQs\n"
  const start = body.indexOf(marker)
  const end = body.indexOf("\n## Change log\n", start)
  const faq = start >= 0 ? body.slice(start + marker.length, end) : ""
  return faq
    .split(/\n\*\*/)
    .map(block => block.trim())
    .filter(Boolean)
    .map(block => {
      const [nameLine, ...rest] = block.split("\n")
      return {
        name: nameLine.replace(/\*\*$/, "").trim(),
        text: rest.join("\n").trim()
      }
    })
}

function internalPaths(body: string): string[] {
  return [...body.matchAll(/\]\((\/[^)\s]+)\)/g)].map(match => match[1]).sort()
}

function jsonLdBlocks(html: string): Array<Record<string, unknown>> {
  return [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
    )
  ].map(match => JSON.parse(match[1]) as Record<string, unknown>)
}

async function renderGuide(slug: string): Promise<string> {
  const element = await GuidePage({
    params: Promise.resolve({ slug })
  })
  return renderToStaticMarkup(element)
}

describe("WEC Launch Week and Baku 2027 guides", () => {
  it("registers both guides for the index and sitemap without changing other FAQ schema", () => {
    const slugs = listGuides().map(guide => guide.slug)
    expect(slugs).toEqual(expect.arrayContaining([...NEW_SLUGS]))
    expect(generateStaticParams().map(item => item.slug)).toEqual(
      expect.arrayContaining([...NEW_SLUGS])
    )

    const sitemap = readFileSync(
      path.join(process.cwd(), "app/sitemap.ts"),
      "utf8"
    )
    expect(sitemap).toContain("listGuides()")
    expect(sitemap).toContain("`${BASE_URL}/guides/${guide.slug}`")

    expect(f1TicketSaleFaq.mainEntity).toHaveLength(6)
    expect(f1TicketSaleFaq.mainEntity[0].name).toBe(
      "When do 2027 F1 tickets go on sale?"
    )
  })

  it("publishes the approved titles, dates, and checked prices", () => {
    const wec = getGuide(WEC_SLUG)
    const baku = getGuide(BAKU_SLUG)
    expect(wec).not.toBeNull()
    expect(baku).not.toBeNull()

    expect(wec!.title).toBe("WEC 2027 tickets: which round to book")
    expect(wec!.description).toBe(
      "All nine 2027 WEC rounds compared: dates, cheapest official tickets and which race suits you, from Silverstone's return to Le Mans, after Launch Week ran November 10–16, 2026."
    )
    expect(baku!.title).toBe(
      "Azerbaijan Grand Prix 2027 tickets: best grandstands"
    )
    expect(baku!.description).toBe(
      "Compare every grandstand's price and view, and plan your trip to the September 24–26 race, with promoter prices checked December 16, 2026."
    )
    expect(baku!.headline).toBe(
      "Azerbaijan Grand Prix 2027 tickets: best grandstands and planning your trip"
    )

    for (const guide of [wec!, baku!]) {
      expect(guide.publishedAt).toBe("2026-11-08")
      expect(guide.author).toBe("PitLane Travel")
      for (const marker of PRIVATE_MARKERS) {
        expect(guide.body).not.toContain(marker)
      }
      expect(guide.body).not.toContain("```")
    }
    expect(wec!.updatedAt).toBe("2026-11-28")
    expect(wec!.body).toContain(
      "**Last checked: Saturday, November 28, 2026.**"
    )
    expect(baku!.updatedAt).toBe("2026-12-16")
    expect(baku!.body).toContain(
      "**Last checked: Saturday, November 28, 2026. Grandstand prices re-checked Wednesday, December 16, 2026.**"
    )

    expect(wec!.body.match(/Not shown \(Nov 8\)/g)).toHaveLength(11)
    expect(wec!.body).toContain("**¥9,000 (25% off), Nov 10–16**")
    expect(wec!.body).toContain("June early-bird from-price")
    expect(baku!.body).not.toMatch(/early[- ]bird/i)
    expect(baku!.body).toContain("up to $1,220 (Absheron C)")
    expect(baku!.body).toContain("Azneft (Turn 16, $730)")
    expect(baku!.body).toContain("Khazar ($460)")
    expect(baku!.body).not.toContain("20%")
    expect(baku!.body).not.toContain("sjv.io")
    expect(baku!.body).not.toContain("Omio")
  })

  it("matches each visible FAQ to FAQPage JSON-LD and emits Article plus BreadcrumbList", () => {
    const cases = [
      { slug: WEC_SLUG, faq: wecLaunchWeekFaq, faqCount: 5 },
      { slug: BAKU_SLUG, faq: azerbaijanGp2027Faq, faqCount: 4 }
    ] as const

    for (const { slug, faq, faqCount } of cases) {
      const guide = getGuide(slug)
      expect(guide).not.toBeNull()
      const visible = visibleFaq(guide!.body)
      expect(faq["@type"]).toBe("FAQPage")
      expect(faq.mainEntity).toHaveLength(faqCount)
      expect(visible).toHaveLength(faqCount)
      faq.mainEntity.forEach((entity, index) => {
        expect(entity.name).toBe(visible[index].name)
        expect(entity.acceptedAnswer.text).toBe(visible[index].text)
      })

      const article = buildArticleJsonLd(guide!)
      const breadcrumb = buildGuideBreadcrumbJsonLd(guide!)
      expect(article.datePublished).toBe("2026-11-08")
      if (slug === BAKU_SLUG) {
        expect(article.dateModified).toBe("2026-12-16")
      } else {
        expect(article.dateModified).toBe("2026-11-28")
      }
      expect(article.headline).toBe(guide!.headline)
      expect(article.mainEntityOfPage["@id"]).toBe(
        `https://www.pitlanetravel.com/guides/${slug}`
      )
      expect(article).not.toHaveProperty("image")
      expect(JSON.stringify(article)).not.toContain("VideoObject")
      expect(JSON.stringify(faq)).not.toContain("VideoObject")
      if (slug === BAKU_SLUG) {
        expect(JSON.stringify(article)).not.toMatch(/early[- ]bird/i)
        expect(JSON.stringify(faq)).not.toMatch(/early[- ]bird/i)
      }
      expect(breadcrumb.itemListElement[2]).toMatchObject({
        position: 3,
        name: guide!.title,
        item: `https://www.pitlanetravel.com/guides/${slug}`
      })
    }
  })

  it("keeps approved internal paths and the two known affiliate URLs", () => {
    const wec = getGuide(WEC_SLUG)!
    const baku = getGuide(BAKU_SLUG)!
    expect(internalPaths(wec.body)).toEqual(WEC_INTERNAL)
    expect(internalPaths(baku.body)).toEqual(BAKU_INTERNAL)
    expect(wec.body.match(/omio\.sjv\.io\/jR09OP/g)).toHaveLength(1)
    expect(wec.body.match(/airalo\.pxf\.io\/PzEM6e/g)).toHaveLength(1)
    expect(baku.body.match(/airalo\.pxf\.io\/PzEM6e/g)).toHaveLength(1)
    expect(wec.body).not.toContain("f1.pxf.io")
    expect(baku.body).not.toContain("f1.pxf.io")
    expect(wec.body.indexOf("two affiliate links")).toBeLessThan(
      wec.body.indexOf("## WEC Launch Week 2027 at a glance")
    )
    expect(
      baku.body.indexOf("Our only affiliate link here is to Airalo")
    ).toBeLessThan(baku.body.indexOf("## Baku 2027 at a glance"))
  })

  it("renders one article without a nested main, indexable metadata, and affiliate rels without touching other guides", async () => {
    const indexHtml = renderToStaticMarkup(await GuidesIndexPage())
    expect(indexHtml).toContain('href="/guides/wec-2027-launch-week"')
    expect(indexHtml).toContain("WEC 2027 tickets: which round to book")
    expect(indexHtml).toContain(
      'href="/guides/azerbaijan-grand-prix-2027-tickets-travel"'
    )
    expect(indexHtml).toContain(
      "Azerbaijan Grand Prix 2027 tickets: best grandstands"
    )

    for (const slug of NEW_SLUGS) {
      const metadata = await generateMetadata({
        params: Promise.resolve({ slug })
      })
      const canonical = `https://www.pitlanetravel.com/guides/${slug}`
      expect(metadata.alternates).toEqual({ canonical })
      expect(metadata.robots).toEqual({ index: true, follow: true })
      expect(metadata.openGraph).toMatchObject({
        url: canonical,
        type: "article",
        locale: "en_GB",
        siteName: "PitLane Travel"
      })
      expect(metadata.description?.length).toBeGreaterThan(0)

      const html = await renderGuide(slug)
      expect(html.match(/<main[\s>]/g) ?? []).toHaveLength(0)
      expect(html.match(/<article[\s>]/g)).toHaveLength(1)
      expect(html).toContain("<article")
      const blocks = jsonLdBlocks(html)
      expect(blocks.map(block => block["@type"]).sort()).toEqual([
        "Article",
        "BreadcrumbList",
        "FAQPage"
      ])
      const faq = blocks.find(block => block["@type"] === "FAQPage")
      expect(faq?.mainEntity).toHaveLength(slug === BAKU_SLUG ? 4 : 5)
      expect(html).not.toContain("VideoObject")
      expect(html).toContain('rel="sponsored nofollow noopener noreferrer"')
      expect(html).toContain('href="https://airalo.pxf.io/PzEM6e"')
    }

    const wecHtml = await renderGuide(WEC_SLUG)
    expect(wecHtml.match(/omio\.sjv\.io\/jR09OP/g)).toHaveLength(1)
    expect(wecHtml).toContain(
      'href="https://omio.sjv.io/jR09OP" target="_blank" rel="sponsored nofollow noopener noreferrer"'
    )
    const bakuHtml = await renderGuide(BAKU_SLUG)
    expect(bakuHtml).not.toContain("omio")
    expect(bakuHtml).not.toContain("sjv.io")
    expect(bakuHtml).not.toMatch(/early[- ]bird/i)

    const which = await renderGuide("which-race-first-2027")
    expect(which).not.toContain("<main")
    expect(jsonLdBlocks(which).map(block => block["@type"])).toEqual([
      "Article",
      "BreadcrumbList"
    ])

    const ticket = await renderGuide("f1-2027-ticket-on-sale-dates")
    expect(ticket).not.toContain("<main")
    expect(ticket).toContain("When do 2027 F1 tickets go on sale?")
    expect(ticket).not.toContain("When is WEC Launch Week 2026?")
    expect(ticket).not.toContain("When does the Baku F1 early bird end?")
    const ticketMeta = await generateMetadata({
      params: Promise.resolve({ slug: "f1-2027-ticket-on-sale-dates" })
    })
    expect(ticketMeta.robots).toBeUndefined()
  })
})
