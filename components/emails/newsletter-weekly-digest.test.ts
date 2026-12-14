import * as React from "react"
import { render } from "@react-email/components"
import { describe, expect, it } from "vitest"
import {
  BRAND_MARK_ALT,
  BRAND_MARK_URL,
  CHANGE_TYPE_CHIP_STYLES,
  DEFAULT_POSTAL_ADDRESS,
  DIGEST_COLORS,
  NewsletterWeeklyDigestEmail,
  formatDigestDate,
  groupDigestItems,
  renderWeeklyDigest,
  renderWeeklyDigestText
} from "./newsletter-weekly-digest"
import {
  NEWSLETTER_POSTAL_ADDRESS,
  NEWSLETTER_POSTAL_ADDRESS_LINES
} from "@/config/newsletter"
import { DEV_WEEKLY_DIGEST_FIXTURE } from "@/lib/newsletter/digest-fixture.dev"
import { CHANGE_TYPE_SLUGS } from "@/lib/newsletter/topic-keys"
import {
  FORBIDDEN_PUBLIC_COPY,
  leaksInText
} from "@/lib/public-content-hygiene"

function relativeLuminance(hex: string): number {
  const clean = hex.replace("#", "")
  const channels = [0, 2, 4].map(offset => {
    const value = parseInt(clean.slice(offset, offset + 2), 16) / 255
    return value <= 0.03928
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

function contrastRatio(foreground: string, background: string): number {
  const l1 = relativeLuminance(foreground)
  const l2 = relativeLuminance(background)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

function decodeHtmlAttr(value: string): string {
  return value.replace(/&amp;/g, "&")
}

function extractHrefs(html: string): string[] {
  const hrefs: string[] = []
  const pattern = /href="([^"]+)"/g
  let match: RegExpExecArray | null
  while ((match = pattern.exec(html)) !== null) {
    hrefs.push(decodeHtmlAttr(match[1]))
  }
  return hrefs
}

function extractImgTags(html: string): string[] {
  return html.match(/<img\b[^>]*>/gi) ?? []
}

describe("NewsletterWeeklyDigestEmail", () => {
  it("renders complete HTML and plain text with all required footer elements", async () => {
    const element = React.createElement(
      NewsletterWeeklyDigestEmail,
      DEV_WEEKLY_DIGEST_FIXTURE
    )
    const html = await render(element)
    const reactPlainText = await render(element, { plainText: true })
    const rendered = await renderWeeklyDigest(DEV_WEEKLY_DIGEST_FIXTURE)

    expect(rendered.html).toBe(html)
    expect(rendered.text).toBe(
      renderWeeklyDigestText(DEV_WEEKLY_DIGEST_FIXTURE)
    )

    const normalizedReactPlainText = reactPlainText.replace(/\s+/g, " ")
    expect(DEFAULT_POSTAL_ADDRESS).toBe(NEWSLETTER_POSTAL_ADDRESS)
    for (const output of [html, rendered.text, normalizedReactPlainText]) {
      expect(output).toContain("PitLane Travel")
      expect(output).toContain("updates@notifications.pitlanetravel.com")
      expect(output).toContain(DEV_WEEKLY_DIGEST_FIXTURE.reasonForReceiving)
      for (const line of NEWSLETTER_POSTAL_ADDRESS_LINES) {
        expect(output).toContain(line)
      }
      expect(output).toContain("Update your preferences")
      expect(output).toContain("Unsubscribe")
      expect(output).toContain("Privacy policy")
    }
    expect(rendered.text).toContain(NEWSLETTER_POSTAL_ADDRESS)
    expect(reactPlainText).not.toContain("not-realUnsubscribe")
  })

  it("renders a custom postal address verbatim when provided", async () => {
    const address = "PitLane Travel Ltd, PO Box 1234, London, W1A 1AA, UK"
    const rendered = await renderWeeklyDigest({
      ...DEV_WEEKLY_DIGEST_FIXTURE,
      postalAddress: address
    })
    expect(rendered.html).toContain(address)
    expect(rendered.text).toContain(address)
    expect(rendered.html).not.toContain("447 Sutter St")
    expect(rendered.text).not.toContain("447 Sutter St")
  })

  it("groups items by canonical series order and then by canonical change type", async () => {
    const rendered = await renderWeeklyDigest(DEV_WEEKLY_DIGEST_FIXTURE)

    const f1Pos = rendered.html.indexOf(">Formula 1<")
    const motogpPos = rendered.html.indexOf(">MotoGP<")
    const indycarPos = rendered.html.indexOf(">IndyCar<")
    const wecPos = rendered.html.indexOf(">World Endurance Championship (WEC)<")

    expect(f1Pos).toBeGreaterThan(-1)
    expect(motogpPos).toBeGreaterThan(f1Pos)
    expect(indycarPos).toBeGreaterThan(motogpPos)
    expect(wecPos).toBeGreaterThan(indycarPos)

    const onSalePos = rendered.html.indexOf(">Tickets on sale<")
    const grandstandsPos = rendered.html.indexOf(
      ">New grandstands and seating<"
    )
    const transportPos = rendered.html.indexOf(">Transport and fan facilities<")

    expect(onSalePos).toBeGreaterThan(f1Pos)
    expect(grandstandsPos).toBeGreaterThan(onSalePos)
    expect(transportPos).toBeGreaterThan(grandstandsPos)
    expect(transportPos).toBeLessThan(motogpPos)

    expect(rendered.html).toContain("Checked March 11, 2027")
    expect(rendered.html).toContain("Checked March 10, 2027")
    expect(rendered.text).toContain("Checked March 11, 2027")
  })

  it("adds UTM params to item and site links, keeps token links untagged and keeps official sources untouched", async () => {
    const rendered = await renderWeeklyDigest(DEV_WEEKLY_DIGEST_FIXTURE)
    const hrefs = extractHrefs(rendered.html)

    const itemLinks = hrefs.filter(
      href =>
        href.startsWith("https://www.pitlanetravel.com/races/") ||
        href.startsWith("https://www.pitlanetravel.com/circuits/")
    )
    expect(itemLinks).toHaveLength(DEV_WEEKLY_DIGEST_FIXTURE.items.length)

    itemLinks.forEach((href, index) => {
      const parsed = new URL(href)
      expect(parsed.searchParams.get("utm_source")).toBe("newsletter")
      expect(parsed.searchParams.get("utm_medium")).toBe("email")
      expect(parsed.searchParams.get("utm_campaign")).toBe("weekly-2027-03-11")
      expect(parsed.searchParams.get("utm_content")).toBe(`item-${index + 1}`)
      for (const value of parsed.searchParams.values()) {
        expect(value).not.toContain("@")
      }
      expect(rendered.text).toContain(href)
    })

    const privacyLinks = hrefs.filter(href =>
      href.startsWith("https://www.pitlanetravel.com/privacy")
    )
    expect(privacyLinks).toHaveLength(1)
    const privacyUrl = new URL(privacyLinks[0])
    expect(privacyUrl.searchParams.get("utm_source")).toBe("newsletter")
    expect(privacyUrl.searchParams.get("utm_medium")).toBe("email")
    expect(privacyUrl.searchParams.get("utm_campaign")).toBe(
      "weekly-2027-03-11"
    )
    expect(privacyUrl.searchParams.get("utm_content")).toBe("footer-privacy")

    const tokenLinks = hrefs.filter(
      href =>
        href.includes("/n/preferences/") || href.includes("/n/unsubscribe/")
    )
    expect(tokenLinks.length).toBeGreaterThanOrEqual(4)
    for (const tokenHref of tokenLinks) {
      const parsed = new URL(tokenHref)
      expect(parsed.searchParams.toString()).toBe("")
      expect(tokenHref).not.toContain("utm_")
    }
    expect(rendered.text).toContain(
      `Update your preferences: ${DEV_WEEKLY_DIGEST_FIXTURE.preferencesUrl}`
    )
    expect(rendered.text).toContain(
      `Unsubscribe: ${DEV_WEEKLY_DIGEST_FIXTURE.unsubscribeUrl}`
    )

    for (const item of DEV_WEEKLY_DIGEST_FIXTURE.items) {
      expect(hrefs).toContain(item.officialSourceUrl)
      expect(rendered.text).toContain(item.officialSourceUrl)
      const matchingSources = hrefs.filter(href =>
        href.startsWith(item.officialSourceUrl)
      )
      expect(matchingSources).toEqual([item.officialSourceUrl])
    }
  })

  it("never links to phase-2 archive or updates routes and never mentions monthly", async () => {
    const rendered = await renderWeeklyDigest(DEV_WEEKLY_DIGEST_FIXTURE)
    for (const output of [
      rendered.subject,
      rendered.previewText,
      rendered.html,
      rendered.text
    ]) {
      expect(output).not.toContain("/updates")
      expect(output).not.toContain("/newsletter/issues")
      expect(output.toLowerCase()).not.toContain("monthly")
    }

    expect(() =>
      groupDigestItems(
        [
          {
            ...DEV_WEEKLY_DIGEST_FIXTURE.items[0],
            pagePath: "/updates/2027-03-11-example"
          }
        ],
        new Date("2027-03-11T15:00:00Z")
      )
    ).toThrow()

    expect(() =>
      groupDigestItems(
        [
          {
            ...DEV_WEEKLY_DIGEST_FIXTURE.items[0],
            pagePath: "/newsletter/issues/2027-03-11"
          }
        ],
        new Date("2027-03-11T15:00:00Z")
      )
    ).toThrow()
  })

  it("contains zero internal strings from the public content hygiene denylist", async () => {
    const element = React.createElement(
      NewsletterWeeklyDigestEmail,
      DEV_WEEKLY_DIGEST_FIXTURE
    )
    const reactPlainText = await render(element, { plainText: true })
    const rendered = await renderWeeklyDigest(DEV_WEEKLY_DIGEST_FIXTURE)

    const payloads = [
      ["subject", rendered.subject],
      ["previewText", rendered.previewText],
      ["html", rendered.html],
      ["text", rendered.text],
      ["reactPlainText", reactPlainText]
    ] as const

    for (const [label, content] of payloads) {
      expect(leaksInText(label, content), label).toEqual([])
      for (const rule of FORBIDDEN_PUBLIC_COPY) {
        rule.pattern.lastIndex = 0
        expect(rule.pattern.test(content), `${label}: ${rule.label}`).toBe(
          false
        )
      }
    }
  })

  it("has no tracking pixel and gives every image descriptive alt text", async () => {
    const rendered = await renderWeeklyDigest(DEV_WEEKLY_DIGEST_FIXTURE)
    const imgs = extractImgTags(rendered.html)
    expect(imgs.length).toBeGreaterThanOrEqual(1)

    for (const tag of imgs) {
      const altMatch = /\balt="([^"]*)"/i.exec(tag)
      expect(altMatch, tag).not.toBeNull()
      const alt = altMatch![1].trim()
      expect(alt.length, tag).toBeGreaterThan(0)
      expect(alt.length, tag).toBeLessThanOrEqual(125)
      expect(alt.toLowerCase().startsWith("image of"), tag).toBe(false)
      expect(/\.(png|jpe?g|webp|gif|svg)$/i.test(alt), tag).toBe(false)

      const widthMatch = /\bwidth="(\d+)"/i.exec(tag)
      const heightMatch = /\bheight="(\d+)"/i.exec(tag)
      expect(Number(widthMatch?.[1] ?? 0), tag).toBeGreaterThan(1)
      expect(Number(heightMatch?.[1] ?? 0), tag).toBeGreaterThan(1)
    }

    expect(rendered.html).toContain(BRAND_MARK_URL)
    expect(rendered.html).toContain(`alt="${BRAND_MARK_ALT}"`)
  })

  it("meets email-safe structure, dark-mode, size, subject and house-style rules", async () => {
    const rendered = await renderWeeklyDigest(DEV_WEEKLY_DIGEST_FIXTURE)

    expect(rendered.subject.length).toBeGreaterThan(0)
    expect(rendered.subject.length).toBeLessThanOrEqual(60)
    expect(rendered.previewText.length).toBeGreaterThan(0)
    expect(rendered.previewText.length).toBeLessThanOrEqual(110)

    const htmlBytes = Buffer.byteLength(rendered.html, "utf8")
    expect(htmlBytes).toBeLessThan(85 * 1024)

    expect(rendered.html).toMatch(/<html\b[^>]*\blang="en"/i)
    expect(rendered.html).toMatch(/<title>[^<]+<\/title>/i)
    expect(rendered.html).toContain(
      '<meta name="color-scheme" content="light dark"/>'
    )
    expect(rendered.html).toContain(
      '<meta name="supported-color-schemes" content="light dark"/>'
    )
    expect(rendered.html).toContain("@media (prefers-color-scheme: dark)")
    expect(rendered.html).toContain("max-width:600px")

    expect(rendered.html.match(/<h1\b/gi)?.length).toBe(1)
    const tables = rendered.html.match(/<table\b[^>]*>/gi) ?? []
    expect(tables.length).toBeGreaterThan(0)
    for (const table of tables) {
      expect(table, table).toContain('role="presentation"')
    }

    expect(rendered.html).not.toMatch(/<(script|form|iframe|link)\b/i)
    expect(rendered.html).not.toMatch(/@import|@font-face/i)
    expect(rendered.html).not.toMatch(/display:\s*(flex|grid)/i)
    expect(rendered.html).not.toMatch(/position:\s*(absolute|fixed|sticky)/i)
    expect(rendered.html).not.toMatch(
      /background-color:\s*(#000000|#000\b|#ffffff|#fff\b)/i
    )

    for (const slug of CHANGE_TYPE_SLUGS) {
      expect(rendered.html).toContain(`.nl-chip-${slug}`)
    }

    const dayFirstPattern =
      /\b\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\b/i
    expect(dayFirstPattern.test(rendered.text)).toBe(false)
    const textWithoutPostalAddress = rendered.text.replace(
      NEWSLETTER_POSTAL_ADDRESS,
      ""
    )
    expect(textWithoutPostalAddress).not.toContain("Pit Lane Travel")
    expect(rendered.text).toContain("18 km (11 miles)")
    expect(/\b\d+(?:\.\d+)?\s*mi\b/i.test(rendered.text)).toBe(false)
  })

  it("passes WCAG AA contrast (>= 4.5:1) for all light and dark palette and chip tokens", () => {
    for (const mode of ["light", "dark"] as const) {
      const palette = DIGEST_COLORS[mode]
      const pairs: Array<[string, string, string]> = [
        ["ink on frame", palette.ink, palette.frame],
        ["ink on canvas", palette.ink, palette.canvas],
        ["ink on card", palette.ink, palette.card],
        ["ink on controls", palette.ink, palette.controls],
        ["body on frame", palette.body, palette.frame],
        ["body on card", palette.body, palette.card],
        ["muted on frame", palette.muted, palette.frame],
        ["muted on card", palette.muted, palette.card],
        ["muted on controls", palette.muted, palette.controls],
        ["brand on frame", palette.brand, palette.frame],
        ["brand on card", palette.brand, palette.card],
        ["brand button text", palette.brandFg, palette.brand]
      ]

      for (const [label, fg, bg] of pairs) {
        expect(bg.toLowerCase()).not.toBe("#000000")
        expect(bg.toLowerCase()).not.toBe("#ffffff")
        expect(
          contrastRatio(fg, bg),
          `${mode} ${label} (${fg} on ${bg})`
        ).toBeGreaterThanOrEqual(4.5)
      }

      for (const slug of CHANGE_TYPE_SLUGS) {
        const chip = CHANGE_TYPE_CHIP_STYLES[slug][mode]
        expect(
          contrastRatio(chip.text, chip.bg),
          `${mode} chip ${slug} (${chip.text} on ${chip.bg})`
        ).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it("handles circuit-only items, series-prefixed keys and empty digests gracefully", async () => {
    const sendDate = new Date("2027-03-11T15:00:00Z")
    expect(formatDigestDate(sendDate)).toBe("March 11, 2027")

    const grouped = groupDigestItems(
      [
        {
          ...DEV_WEEKLY_DIGEST_FIXTURE.items[0],
          id: "prefixed-series",
          seriesKey: "series:f1"
        },
        {
          ...DEV_WEEKLY_DIGEST_FIXTURE.items[1],
          id: "venue-only",
          seriesKey: null
        }
      ],
      sendDate
    )
    expect(grouped.map(g => g.seriesKey)).toEqual(["f1", "venue"])
    expect(grouped[1].label).toBe("Circuit updates")

    const emptyRendered = await renderWeeklyDigest({
      ...DEV_WEEKLY_DIGEST_FIXTURE,
      items: []
    })
    expect(emptyRendered.html).toContain(
      "No confirmed calendar, ticket or travel changes"
    )
    expect(emptyRendered.text).toContain(
      "No confirmed calendar, ticket or travel changes"
    )
    for (const line of NEWSLETTER_POSTAL_ADDRESS_LINES) {
      expect(emptyRendered.html).toContain(line)
    }
    expect(emptyRendered.text).toContain(NEWSLETTER_POSTAL_ADDRESS)
  })
})
