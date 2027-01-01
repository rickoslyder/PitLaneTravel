import { readFileSync } from "node:fs"
import path from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import GuidePage, {
  generateMetadata,
  generateStaticParams
} from "@/app/(marketing)/guides/[slug]/page"
import GuidesIndexPage from "@/app/(marketing)/guides/page"
import { motogpWecFormulaETicketSaleFaq } from "@/data/guides/2027-ticket-on-sale-dates-motogp-wec-formula-e-faq"
import {
  buildArticleJsonLd,
  buildGuideBreadcrumbJsonLd,
  getGuide,
  listGuides
} from "./guides"

const SLUG = "2027-ticket-on-sale-dates-motogp-wec-formula-e"
const PATH = `/guides/${SLUG}`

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
  const end = body.indexOf("\n## Sources\n", start)
  const faq = start >= 0 ? body.slice(start + startMarker.length, end) : ""
  return faq
    .split(/\n### /)
    .map(block => block.trim())
    .filter(Boolean)
    .map(block => {
      const [nameLine, ...rest] = block.split("\n")
      return {
        name: nameLine.trim(),
        text: rest.join("\n").trim()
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

async function renderGuide(slug: string): Promise<string> {
  const element = await GuidePage({
    params: Promise.resolve({ slug })
  })
  return renderToStaticMarkup(element)
}

describe("2027 MotoGP, WEC and Formula E on-sale dates guide", () => {
  it("is listed for the guides hub and the sitemap", () => {
    const slugs = listGuides().map(guide => guide.slug)
    expect(slugs).toContain(SLUG)
    expect(generateStaticParams().map(item => item.slug)).toContain(SLUG)

    const sitemap = readFileSync(
      path.join(process.cwd(), "app/sitemap.ts"),
      "utf8"
    )
    expect(sitemap).toContain("listGuides()")
    expect(sitemap).toContain("`${BASE_URL}/guides/${guide.slug}`")
  })

  it("keeps the approved title, dates and public copy", () => {
    const guide = getGuide(SLUG)
    expect(guide).not.toBeNull()
    expect(guide!.title).toBe(
      "2027 ticket on-sale dates: MotoGP, WEC and Formula E"
    )
    expect(guide!.description).toBe(
      "What is on sale now and what opens next for 2027 MotoGP, WEC and Formula E rounds, with official links. Updated weekly; checked December 13, 2026. Imola updated January 1, 2027."
    )
    expect(guide!.headline).toBe(
      "2027 ticket on-sale dates: MotoGP, WEC and Formula E"
    )
    expect(guide!.slug).toBe(SLUG)
    expect(guide!.publishedAt).toBe("2026-11-28")
    expect(guide!.updatedAt).toBe("2027-01-01")
    expect(guide!.author).toBe("PitLane Travel")
    expect(guide!.body).toContain(
      "Two links on this page are affiliate links, to Airalo (eSIMs) and Omio (trains and coaches)."
    )
    expect(guide!.body).toContain("https://airalo.pxf.io/PzEM6e")
    expect(guide!.body).toContain("https://omio.sjv.io/jR09OP")
    expect(guide!.body).not.toContain("/go/")
    expect(guide!.body).not.toContain("/api/redirect/")
    expect(guide!.body).toContain("Great Britain, Brands Hatch")
    expect(guide!.body).not.toContain("London E-Prix")
    expect(guide!.body).not.toContain(
      "### How 2027 ticket releases work (video coming)"
    )
    expect(guide!.body).not.toContain("video coming")
    expect(guide!.body).not.toContain("<iframe")
    expect(guide!.body).not.toContain("<video")
    for (const marker of PRIVATE_MARKERS) {
      expect(guide!.body).not.toContain(marker)
    }
    const disclosureAt = guide!.body.indexOf(
      "Two links on this page are affiliate links"
    )
    const firstAffiliateAt = Math.min(
      guide!.body.indexOf("https://airalo.pxf.io/PzEM6e"),
      guide!.body.indexOf("https://omio.sjv.io/jR09OP")
    )
    expect(disclosureAt).toBeGreaterThan(-1)
    expect(firstAffiliateAt).toBeGreaterThan(disclosureAt)
  })

  it("matches each visible FAQ to FAQPage JSON-LD and emits Article plus BreadcrumbList", () => {
    const guide = getGuide(SLUG)
    expect(guide).not.toBeNull()
    const visible = visibleFaq(guide!.body)
    const faq = motogpWecFormulaETicketSaleFaq
    expect(faq["@type"]).toBe("FAQPage")
    expect(faq.mainEntity).toHaveLength(5)
    expect(visible).toHaveLength(5)
    faq.mainEntity.forEach((entity, index) => {
      expect(entity.name).toBe(visible[index].name)
      expect(entity.acceptedAnswer.text).toBe(visible[index].text)
    })

    const article = buildArticleJsonLd(guide!)
    const breadcrumb = buildGuideBreadcrumbJsonLd(guide!)
    expect(article.datePublished).toBe("2026-11-28")
    expect(article.dateModified).toBe("2027-01-01")
    expect(article.headline).toBe(guide!.headline)
    expect(article.mainEntityOfPage["@id"]).toBe(
      `https://www.pitlanetravel.com${PATH}`
    )
    expect(article).not.toHaveProperty("image")
    expect(JSON.stringify(article)).not.toContain("VideoObject")
    expect(JSON.stringify(faq)).not.toContain("VideoObject")
    expect(breadcrumb.itemListElement[2]).toMatchObject({
      position: 3,
      name: guide!.title,
      item: `https://www.pitlanetravel.com${PATH}`
    })
  })

  it("renders on the hub and the guide page with affiliate rels and no extra landmarks", async () => {
    const indexHtml = renderToStaticMarkup(await GuidesIndexPage())
    expect(indexHtml).toContain(`href="${PATH}"`)
    expect(indexHtml).toContain(
      "2027 ticket on-sale dates: MotoGP, WEC and Formula E"
    )

    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: SLUG })
    })
    const canonical = `https://www.pitlanetravel.com${PATH}`
    expect(metadata.alternates).toEqual({ canonical })
    expect(metadata.robots).toEqual({ index: true, follow: true })
    expect(metadata.openGraph).toMatchObject({
      url: canonical,
      type: "article",
      locale: "en_GB",
      siteName: "PitLane Travel"
    })

    const html = await renderGuide(SLUG)
    expect(html.match(/<main[\s>]/g) ?? []).toHaveLength(0)
    expect(html.match(/<article[\s>]/g)).toHaveLength(1)
    const blocks = jsonLdBlocks(html)
    expect(blocks.map(block => block["@type"]).sort()).toEqual([
      "Article",
      "BreadcrumbList",
      "FAQPage"
    ])
    const faq = blocks.find(block => block["@type"] === "FAQPage") as
      | {
          mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }>
        }
      | undefined
    expect(faq?.mainEntity).toHaveLength(5)
    const visible = visibleFaq(getGuide(SLUG)!.body)
    faq!.mainEntity.forEach((entity, index) => {
      expect(entity.name).toBe(visible[index].name)
      expect(entity.acceptedAnswer.text).toBe(visible[index].text)
    })
    expect(html).not.toContain("video coming")
    expect(html).toContain("guide-tracker")
    expect(html).not.toContain("VideoObject")
    expect(html).not.toContain("/go/")
    expect(html).not.toContain("/api/redirect/")
    for (const marker of PRIVATE_MARKERS) {
      expect(html).not.toContain(marker)
    }
    expect(html).toContain(
      'href="https://airalo.pxf.io/PzEM6e" target="_blank" rel="sponsored nofollow noopener noreferrer"'
    )
    expect(html).toContain(
      'href="https://omio.sjv.io/jR09OP" target="_blank" rel="sponsored nofollow noopener noreferrer"'
    )
    const disclosureAt = html.indexOf(
      "Two links on this page are affiliate links"
    )
    const airaloAt = html.indexOf("https://airalo.pxf.io/PzEM6e")
    expect(disclosureAt).toBeGreaterThan(-1)
    expect(airaloAt).toBeGreaterThan(disclosureAt)
  })
})
