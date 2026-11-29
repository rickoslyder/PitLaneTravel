import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import GuidePage, {
  generateMetadata,
  generateStaticParams
} from "@/app/(marketing)/guides/[slug]/page"
import GuidesIndexPage from "@/app/(marketing)/guides/page"
import { leMans2027FirstTimerFaq } from "@/data/guides/24-hours-of-le-mans-2027-first-timer-guide-faq"
import { f1HospitalityVsGrandstand2027Faq } from "@/data/guides/f1-hospitality-vs-grandstand-2027-faq"
import { f1RaceTripCost2027Faq } from "@/data/guides/f1-race-trip-cost-2027-faq"
import { f1TicketsAfterYouBuyFaq } from "@/data/guides/f1-tickets-after-you-buy-refunds-transfers-resale-faq"
import { f1WhichDayToGoFaq } from "@/data/guides/f1-which-day-to-go-faq"
import { motogp2027FirstTimerFaq } from "@/data/guides/motogp-2027-first-timer-guide-faq"
import { whereToStayF1RaceWeekendFaq } from "@/data/guides/where-to-stay-f1-race-weekend-faq"
import {
  buildArticleJsonLd,
  buildGuideBreadcrumbJsonLd,
  getGuide,
  listGuides
} from "./guides"

const GUIDES = [
  {
    slug: "where-to-stay-f1-race-weekend",
    faq: whereToStayF1RaceWeekendFaq,
    faqCount: 5,
    affiliates: ["https://airalo.pxf.io/PzEM6e", "https://omio.sjv.io/jR09OP"]
  },
  {
    slug: "f1-which-day-to-go",
    faq: f1WhichDayToGoFaq,
    faqCount: 5,
    affiliates: ["https://airalo.pxf.io/PzEM6e"]
  },
  {
    slug: "f1-race-trip-cost-2027",
    faq: f1RaceTripCost2027Faq,
    faqCount: 5,
    affiliates: ["https://airalo.pxf.io/PzEM6e", "https://omio.sjv.io/jR09OP"]
  },
  {
    slug: "f1-tickets-after-you-buy-refunds-transfers-resale",
    faq: f1TicketsAfterYouBuyFaq,
    faqCount: 6,
    affiliates: []
  },
  {
    slug: "motogp-2027-first-timer-guide",
    faq: motogp2027FirstTimerFaq,
    faqCount: 6,
    affiliates: ["https://airalo.pxf.io/PzEM6e", "https://omio.sjv.io/jR09OP"]
  },
  {
    slug: "24-hours-of-le-mans-2027-first-timer-guide",
    faq: leMans2027FirstTimerFaq,
    faqCount: 6,
    affiliates: ["https://airalo.pxf.io/PzEM6e", "https://omio.sjv.io/jR09OP"]
  },
  {
    slug: "f1-hospitality-vs-grandstand-2027",
    faq: f1HospitalityVsGrandstand2027Faq,
    faqCount: 5,
    affiliates: []
  }
] as const

const SLUGS = GUIDES.map(guide => guide.slug)

const PRIVATE_MARKERS = [
  "<!--",
  "VIDEO SLOT",
  "VideoObject",
  "Brief's claim",
  "conflict resolved"
]

function visibleFaq(body: string): Array<{ name: string; text: string }> {
  const startMarker = "\n## Frequently asked questions\n"
  const start = body.indexOf(startMarker)
  const rest = start >= 0 ? body.slice(start + startMarker.length) : ""
  const next = rest.search(/\n## (?!Frequently)/)
  const faq = next >= 0 ? rest.slice(0, next) : rest
  return faq
    .split(/\n(?=### |\*\*)/)
    .map(block => block.trim())
    .filter(Boolean)
    .filter(
      block => !block.split("\n", 1)[0].toLowerCase().includes("(video coming)")
    )
    .flatMap(block => {
      if (block.startsWith("### ")) {
        const [nameLine, ...restLines] = block.split("\n")
        return [
          {
            name: nameLine.slice(4).trim(),
            text: restLines.join("\n").trim()
          }
        ]
      }
      if (block.startsWith("**") && block.split("\n", 1)[0].endsWith("**")) {
        const [nameLine, ...restLines] = block.split("\n")
        return [
          {
            name: nameLine.trim().slice(2, -2).trim(),
            text: restLines.join("\n").trim()
          }
        ]
      }
      return []
    })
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

describe("2027 planning guides", () => {
  it("registers every guide for the hub and the sitemap", () => {
    const slugs = listGuides().map(guide => guide.slug)
    expect(slugs).toEqual(expect.arrayContaining(SLUGS))
    expect(generateStaticParams().map(item => item.slug)).toEqual(
      expect.arrayContaining(SLUGS)
    )
    const sitemap = readFileSync(
      path.join(process.cwd(), "app/sitemap.ts"),
      "utf8"
    )
    expect(sitemap).toContain("listGuides()")
    expect(sitemap).toContain("`${BASE_URL}/guides/${guide.slug}`")
  })

  it("keeps approved titles, dates and public copy", () => {
    for (const { slug, affiliates } of GUIDES) {
      const guide = getGuide(slug)
      expect(guide).not.toBeNull()
      expect(guide!.slug).toBe(slug)
      expect(guide!.publishedAt).toBe("2026-11-28")
      expect(guide!.updatedAt).toBe("2026-11-28")
      expect(guide!.author).toBe("PitLane Travel")
      expect(guide!.body).not.toMatch(/\(video coming\)/i)
      expect(guide!.body).not.toMatch(/will sit here/i)
      expect(guide!.body).not.toMatch(/no player on (this |the )?page/i)
      expect(guide!.body).not.toMatch(/\]\(\/flights\)/)
      expect(guide!.body).not.toMatch(/\]\(\/hotels\)/)
      expect(guide!.body).not.toMatch(/\]\(\/transport\)/)
      expect(guide!.body).not.toContain("<iframe")
      expect(guide!.body).not.toContain("<video")
      expect(guide!.body).not.toContain("/go/")
      expect(guide!.body).not.toContain("/api/redirect/")
      expect(guide!.body).not.toContain("https://www.pitlanetravel.com/")
      expect(guide!.body).not.toContain("/guides/buying-f1-tickets-safely")
      expect(guide!.body).not.toContain(
        "/guides/f1-2027-general-admission-vs-grandstand"
      )
      expect(guide!.body).not.toContain("<table")
      expect(guide!.body).not.toContain("<a ")
      for (const marker of PRIVATE_MARKERS) {
        expect(guide!.body).not.toContain(marker)
      }
      for (const href of affiliates) {
        expect(guide!.body).toContain(href)
      }
      if (affiliates.length > 0) {
        const disclosureAt = guide!.body.search(/affiliate links/i)
        const firstAffiliateAt = Math.min(
          ...affiliates.map(href => guide!.body.indexOf(href))
        )
        expect(disclosureAt).toBeGreaterThan(-1)
        expect(firstAffiliateAt).toBeGreaterThan(disclosureAt)
      }
    }
  })

  it("matches each visible FAQ to FAQPage JSON-LD", () => {
    for (const { slug, faq, faqCount } of GUIDES) {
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
      expect(article.datePublished).toBe("2026-11-28")
      expect(JSON.stringify(article)).not.toContain("VideoObject")
      expect(JSON.stringify(faq)).not.toContain("VideoObject")
      expect(breadcrumb.itemListElement[2]).toMatchObject({
        position: 3,
        name: guide!.title,
        item: `https://www.pitlanetravel.com/guides/${slug}`
      })
    }
  })

  it("renders each guide on the hub with affiliate rels and no extra landmarks", async () => {
    const indexHtml = renderToStaticMarkup(await GuidesIndexPage())
    for (const { slug } of GUIDES) {
      const guide = getGuide(slug)!
      expect(indexHtml).toContain(`href="/guides/${slug}"`)
      expect(indexHtml).toContain(guide.title)

      const metadata = await generateMetadata({
        params: Promise.resolve({ slug })
      })
      const canonical = `https://www.pitlanetravel.com/guides/${slug}`
      expect(metadata.alternates).toEqual({ canonical })
      expect(metadata.robots).toEqual({ index: true, follow: true })

      const html = await renderGuide(slug)
      expect(html.match(/<article[\s>]/g)).toHaveLength(1)
      const blocks = jsonLdBlocks(html)
      expect(blocks.map(block => block["@type"]).sort()).toEqual([
        "Article",
        "BreadcrumbList",
        "FAQPage"
      ])
      const faq = blocks.find(block => block["@type"] === "FAQPage") as {
        mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }>
      }
      const visible = visibleFaq(guide.body)
      expect(faq.mainEntity).toHaveLength(visible.length)
      faq.mainEntity.forEach((entity, index) => {
        expect(entity.name).toBe(visible[index].name)
        expect(entity.acceptedAnswer.text).toBe(visible[index].text)
      })
      expect(html).not.toContain("VideoObject")
      expect(html).not.toContain("/go/")
      expect(html).not.toContain("/api/redirect/")
      for (const marker of PRIVATE_MARKERS) {
        expect(html).not.toContain(marker)
      }
      expect(html).not.toContain("(video coming)")
      expect(html).not.toMatch(/will sit here/i)
      expect(html).not.toMatch(/href="\/(flights|hotels|transport)(?:\/|"|\?)/)
      expect(html).not.toContain("<iframe")
    }
  })

  it("marks affiliate destinations as sponsored nofollow when present", async () => {
    for (const { slug, affiliates } of GUIDES) {
      const html = await renderGuide(slug)
      for (const href of affiliates) {
        expect(html).toContain(
          `href="${href}" target="_blank" rel="sponsored nofollow noopener noreferrer"`
        )
      }
      if (affiliates.length === 0) {
        expect(html).not.toContain("pxf.io")
        expect(html).not.toContain("sjv.io")
      }
    }
  })

  it("drops unfinished video placeholders and retired travel-tool links from every guide source", () => {
    const roots = [
      path.join(process.cwd(), "content/guides"),
      path.join(process.cwd(), "content/race-hub-subpages")
    ]
    const files = roots.flatMap(root =>
      readdirSync(root)
        .filter(name => /\.(mdx?|ts)$/.test(name))
        .map(name => path.join(root, name))
    )
    expect(files.length).toBeGreaterThan(10)
    for (const file of files) {
      const source = readFileSync(file, "utf8")
      expect(source, file).not.toMatch(/\(video coming\)/i)
      expect(source, file).not.toMatch(/will sit here/i)
      expect(source, file).not.toMatch(/no player on (this |the )?page/i)
      expect(source, file).not.toMatch(/nothing to play yet/i)
      expect(source, file).not.toMatch(/\]\(\/flights\)/)
      expect(source, file).not.toMatch(/\]\(\/hotels\)/)
      expect(source, file).not.toMatch(/\]\(\/transport\)/)
    }
  })
})
