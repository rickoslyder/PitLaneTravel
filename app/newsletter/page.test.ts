import { readFileSync } from "node:fs"
import path from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const { notFoundMock, getCircuitsActionMock, getHubCircuitsActionMock } =
  vi.hoisted(() => ({
    notFoundMock: vi.fn(() => {
      throw new Error("NEXT_HTTP_ERROR_FALLBACK;404")
    }),
    getCircuitsActionMock: vi.fn(),
    getHubCircuitsActionMock: vi.fn()
  }))

vi.mock("next/navigation", () => ({
  notFound: notFoundMock
}))

vi.mock("@/actions/db/circuits-actions", () => ({
  getCircuitsAction: getCircuitsActionMock,
  getHubCircuitsAction: getHubCircuitsActionMock
}))

import { NEWSLETTER_CONSENT_TEXT } from "@/lib/newsletter/signup"
import { formatPublicCopyLeak, leaksInText } from "@/lib/public-content-hygiene"
import { NEWSLETTER_PAGE_DESCRIPTION, NEWSLETTER_PAGE_TITLE } from "./metadata"
import NewsletterPage, { generateMetadata } from "./page"

const ORIGINAL_FLAG = process.env.NEWSLETTER_SIGNUP_ENABLED

function extractHeadingLevels(html: string): number[] {
  const levels: number[] = []
  const headingRe = /<h([1-6])\b/g
  let match: RegExpExecArray | null
  while ((match = headingRe.exec(html)) !== null) {
    levels.push(Number(match[1]))
  }
  return levels
}

function extractAttributeValues(html: string, attr: string): string[] {
  const regex = new RegExp(`\\b${attr}="([^"]+)"`, "g")
  const values: string[] = []
  let match: RegExpExecArray | null
  while ((match = regex.exec(html)) !== null) {
    values.push(match[1])
  }
  return values
}

beforeEach(() => {
  delete process.env.NEWSLETTER_SIGNUP_ENABLED
  notFoundMock.mockClear()
  getCircuitsActionMock.mockReset()
  getHubCircuitsActionMock.mockReset()
  getCircuitsActionMock.mockResolvedValue({
    isSuccess: true,
    message: "ok",
    data: []
  })
  getHubCircuitsActionMock.mockResolvedValue({
    isSuccess: true,
    message: "ok",
    data: []
  })
})

afterEach(() => {
  if (ORIGINAL_FLAG === undefined) {
    delete process.env.NEWSLETTER_SIGNUP_ENABLED
  } else {
    process.env.NEWSLETTER_SIGNUP_ENABLED = ORIGINAL_FLAG
  }
})

describe("/newsletter landing page", () => {
  it("returns not-found when NEWSLETTER_SIGNUP_ENABLED is unset or not strictly 'true'", async () => {
    for (const flagValue of [undefined, "", "false", "1", "TRUE", "yes"]) {
      if (flagValue === undefined) {
        delete process.env.NEWSLETTER_SIGNUP_ENABLED
      } else {
        process.env.NEWSLETTER_SIGNUP_ENABLED = flagValue
      }

      notFoundMock.mockClear()
      await expect(NewsletterPage(), String(flagValue)).rejects.toThrow(
        "NEXT_HTTP_ERROR_FALLBACK;404"
      )
      expect(notFoundMock).toHaveBeenCalledTimes(1)
      expect(getCircuitsActionMock).not.toHaveBeenCalled()

      const meta = await generateMetadata()
      expect(meta.title).toBe("Page not found | PitLane Travel")
      expect(meta.robots).toEqual({ index: false, follow: false })
    }
  })

  it("publishes expected SEO metadata without mentioning monthly when enabled", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"

    const meta = await generateMetadata()
    expect(meta.title).toBe(NEWSLETTER_PAGE_TITLE)
    expect(meta.description).toBe(NEWSLETTER_PAGE_DESCRIPTION)
    expect(String(meta.description)).toContain(
      "instant alerts or a weekly roundup"
    )
    expect(String(meta.title)).not.toMatch(/monthly/i)
    expect(String(meta.description)).not.toMatch(/monthly/i)
    expect(meta.alternates).toEqual({
      canonical: "https://www.pitlanetravel.com/newsletter"
    })
  })

  it("renders the full visual landing page, chooser, form and JSON-LD when enabled", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"

    const element = await NewsletterPage()
    const html = renderToStaticMarkup(element)

    const headings = extractHeadingLevels(html)
    expect(headings.filter(level => level === 1)).toHaveLength(1)
    for (let i = 1; i < headings.length; i += 1) {
      expect(
        headings[i] - headings[i - 1],
        `heading skipped from h${headings[i - 1]} to h${headings[i]}`
      ).toBeLessThanOrEqual(1)
    }

    const ids = extractAttributeValues(html, "id")
    expect(new Set(ids).size).toBe(ids.length)

    expect(html).toContain('"@type":"WebPage"')
    expect(html).toContain('"@type":"BreadcrumbList"')
    expect(html).not.toContain("VideoObject")

    expect(html).toContain("Race moves and cancellations")
    expect(html).toContain("Ticket on-sale changes")
    expect(html).toContain("Grandstands and fan facilities")
    expect(html).toContain("1. Follow series")
    expect(html).toContain("2. Follow specific circuits")
    expect(html).toContain("Weekly digest")
    expect(html).toContain("Instant alerts")
    expect(html).toContain(NEWSLETTER_CONSENT_TEXT)
    expect(html).toContain('name="sourceUrl" value="/newsletter"')

    expect(html).not.toMatch(/monthly/i)
    expect(html).not.toContain("/updates")
    expect(html).not.toContain("/newsletter/issues")
    expect(leaksInText("newsletter-page.html", html)).toEqual([])
  })

  it("merges live DB circuits with hub series and falls back cleanly on DB error", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"
    getCircuitsActionMock.mockResolvedValue({
      isSuccess: true,
      message: "ok",
      data: [
        { id: "c1", name: "Silverstone Circuit" },
        { id: "c2", name: "Circuit de Spa-Francorchamps" }
      ]
    })
    getHubCircuitsActionMock.mockResolvedValue({
      isSuccess: true,
      message: "ok",
      data: [
        {
          id: "c1",
          name: "Silverstone Circuit",
          series: [
            { slug: "f1", name: "Formula 1", sortOrder: 1 },
            { slug: "motogp", name: "MotoGP", sortOrder: 2 }
          ]
        }
      ]
    })

    const dbHtml = renderToStaticMarkup(await NewsletterPage())
    expect(dbHtml).toContain("2 circuits")
    expect(dbHtml).toContain("Silverstone Circuit")
    expect(dbHtml).toContain("Circuit de Spa-Francorchamps")

    getCircuitsActionMock.mockRejectedValue(new Error("DB unavailable"))
    const fallbackHtml = renderToStaticMarkup(await NewsletterPage())
    expect(fallbackHtml).toContain("72 circuits")
    expect(fallbackHtml).toContain("TT Circuit Assen")
  })

  it("stays out of the sitemap, navigation and existing pages", () => {
    const root = process.cwd()
    for (const relPath of [
      "app/sitemap.ts",
      "lib/sitemap-routes.ts",
      "components/header.tsx",
      "components/site-footer.tsx",
      "components/home/compare-cta.tsx"
    ]) {
      const source = readFileSync(path.join(root, relPath), "utf8")
      expect(source, `${relPath} must not reference /newsletter`).not.toMatch(
        /["'`]\/newsletter(?:\/|["'`])/
      )
    }
  })

  it("contains zero public-copy leaks or monthly wording in route source", () => {
    const root = process.cwd()
    for (const relPath of [
      "app/newsletter/page.tsx",
      "app/newsletter/layout.tsx",
      "app/newsletter/metadata.ts"
    ]) {
      const source = readFileSync(path.join(root, relPath), "utf8")
      const leaks = leaksInText(relPath, source)
      expect(leaks.map(formatPublicCopyLeak).join("\n"), relPath).toBe("")
      expect(source).not.toMatch(/monthly/i)
    }
  })
})
