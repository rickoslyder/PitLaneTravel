import { type Page } from "@playwright/test"
import { RACE_TICKET_STATUS } from "@/data/race-ticket-status"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import {
  test,
  expect,
  E2E_FAN_TIPS_ABU_DHABI_NAME,
  E2E_FAN_TIPS_ABU_DHABI_SLUG,
  E2E_MEXICO_CITY_EPRIX_2027_NAME,
  E2E_MEXICO_CITY_EPRIX_2027_SLUG
} from "./fixtures"

// The catalogue's checked date for the Mexico City E-Prix moves whenever the
// official page is read again, so the Key facts line is built from it.
const MEXICO_CITY_EPRIX_TICKET_STATUS =
  RACE_TICKET_STATUS[E2E_MEXICO_CITY_EPRIX_2027_SLUG]

const FORBIDDEN_COPY = [
  "Book now",
  "Book Now",
  "Buy tickets",
  "Get ticket alerts"
] as const

async function expectNoForbiddenCopy(page: Page) {
  const text = await page.locator("body").innerText()
  for (const phrase of FORBIDDEN_COPY) {
    expect(text, phrase).not.toContain(phrase)
  }
}

async function expectOneCanonical(page: Page) {
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
}

async function brandHeroLabels(page: Page): Promise<string[]> {
  // The hero has two groups: over the photo from 640px, on the deck below it
  // on phones. Only the one on screen counts. The buy button is red when
  // tickets can be bought now; other states use an ink button.
  return page
    .locator(
      "[data-race-hero-ctas] button, [data-race-hero-ctas] a, [data-race-deck-ctas] button, [data-race-deck-ctas] a"
    )
    .evaluateAll(nodes =>
      nodes
        .filter(node => {
          if (node.getClientRects().length === 0) return false
          const color = getComputedStyle(node).backgroundColor.replace(
            /\s+/g,
            ""
          )
          return color === "rgb(225,6,0)" || color === "rgb(139,90,46)"
        })
        .map(node => (node.textContent || "").replace(/\s+/g, " ").trim())
    )
}

async function expectCtasClearOfConsent(page: Page) {
  const ctas = page.locator(
    "[data-race-hero-ctas]:visible, [data-race-deck-ctas]:visible"
  )
  const banner = page.locator("section").filter({
    has: page.getByText("Usage analytics", { exact: true })
  })
  await expect(ctas).toBeVisible()
  await expect(banner).toBeVisible()
  const ctaBox = await ctas.boundingBox()
  const bannerBox = await banner.boundingBox()
  expect(ctaBox).toBeTruthy()
  expect(bannerBox).toBeTruthy()
  expect(ctaBox!.y + ctaBox!.height).toBeLessThanOrEqual(bannerBox!.y + 1)
}

test.describe("race hero CTAs", () => {
  test("Abu Dhabi 2026 has one copper Find tickets button that opens the tickets panel", async ({
    page
  }) => {
    const outboundHops: string[] = []
    page.on("request", request => {
      const url = request.url()
      if (/\/go\/|\/api\/redirect\//.test(url)) outboundHops.push(url)
    })

    for (const viewport of [
      { width: 375, height: 812 },
      { width: 1440, height: 900 }
    ]) {
      await page.setViewportSize(viewport)
      const response = await page.goto(`/races/${E2E_FAN_TIPS_ABU_DHABI_SLUG}`)
      expect(response?.ok()).toBeTruthy()
      await expect(
        page.getByRole("heading", {
          name: E2E_FAN_TIPS_ABU_DHABI_NAME,
          exact: true
        })
      ).toBeVisible()
      await expectCtasClearOfConsent(page)
      expect(await brandHeroLabels(page)).toEqual(["Find tickets"])
    }

    await expectOneCanonical(page)
    await expectNoForbiddenCopy(page)
    await expect(
      page.getByRole("link", {
        name: `Find tickets for ${E2E_FAN_TIPS_ABU_DHABI_NAME}`,
        exact: true
      })
    ).toBeVisible()
    await expect(
      page.getByRole("link", {
        name: `Plan your trip to ${E2E_FAN_TIPS_ABU_DHABI_NAME}`,
        exact: true
      })
    ).toBeVisible()

    const canonicalBefore = await page
      .locator('link[rel="canonical"]')
      .getAttribute("href")

    await page
      .getByRole("link", {
        name: `Find tickets for ${E2E_FAN_TIPS_ABU_DHABI_NAME}`,
        exact: true
      })
      .click()

    await expect(page).toHaveURL(/#tickets$/)
    await expect(page.getByText("Yas Marina grandstand")).toBeVisible()

    const waitlist = page.getByRole("link", {
      name: "Join official waitlist",
      exact: true
    })
    const ticketPage = page.getByRole("link", {
      name: "Official ticket page",
      exact: true
    })
    await expect(waitlist).toBeVisible()
    await expect(waitlist).toHaveAttribute("href", /^\/go\/\d+$/)
    await expect(waitlist).toHaveAttribute("target", "_blank")
    await expect(waitlist).toHaveAttribute("rel", "noopener noreferrer")
    await expect(ticketPage).toBeVisible()
    await expect(ticketPage).toHaveAttribute("href", /^\/go\/\d+$/)
    await expect(ticketPage).toHaveAttribute("target", "_blank")
    await expect(ticketPage).toHaveAttribute("rel", "noopener noreferrer")

    const unlinked = page
      .locator('[data-ticket-availability="not_on_sale"]')
      .filter({
        hasText: "Unlinked grandstand"
      })
    await expect(unlinked).toBeVisible()
    await expect(unlinked).toContainText("Not on sale yet.")
    await expect(unlinked.getByRole("link")).toHaveCount(0)
    await expect(
      page.getByRole("button", { name: "Join Waitlist", exact: true })
    ).toHaveCount(0)

    await expectOneCanonical(page)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      canonicalBefore!
    )
    expect(page.url()).not.toContain("/go/")
    expect(page.url()).not.toContain("/api/redirect")
    expect(outboundHops).toEqual([])
  })

  test("Mexico City E-Prix 2027 shows the same on-sale status in the hero and Key facts", async ({
    page
  }) => {
    for (const viewport of [
      { width: 375, height: 812 },
      { width: 1440, height: 900 }
    ]) {
      await page.setViewportSize(viewport)
      const response = await page.goto(
        `/races/${E2E_MEXICO_CITY_EPRIX_2027_SLUG}`,
        { waitUntil: "domcontentloaded" }
      )
      expect(response?.ok()).toBeTruthy()
      await expect(
        page.getByRole("heading", {
          name: E2E_MEXICO_CITY_EPRIX_2027_NAME,
          exact: true
        })
      ).toBeVisible()
      await expectCtasClearOfConsent(page)
      expect(await brandHeroLabels(page)).toEqual(["Find tickets"])
      await expect(
        page.getByText("Tickets aren't listed yet", { exact: false })
      ).toHaveCount(0)
    }

    await expectOneCanonical(page)
    await expectNoForbiddenCopy(page)
    await expect(
      page
        .locator("[data-race-key-facts]")
        .getByText(
          `On sale (checked ${formatIsoCalendarDay(MEXICO_CITY_EPRIX_TICKET_STATUS.checkedOn)}).`,
          { exact: false }
        )
    ).toBeVisible()
    await expect(
      page.getByRole("link", {
        name: `Find tickets for ${E2E_MEXICO_CITY_EPRIX_2027_NAME}`,
        exact: true
      })
    ).toBeVisible()

    await page
      .getByRole("link", {
        name: `Find tickets for ${E2E_MEXICO_CITY_EPRIX_2027_NAME}`,
        exact: true
      })
      .click()

    await expect(page).toHaveURL(/#tickets$/)
    await expect(page.locator("#tickets")).toContainText(
      "On sale at Formula E"
    )
    await expect(page.locator("#tickets")).not.toContainText(
      "Loading tickets"
    )
    await expect(
      page.getByText("Tickets aren't listed yet", { exact: false })
    ).toHaveCount(0)
    await expectOneCanonical(page)
  })

  test("the race calendar does not use Book now, Buy tickets, or Get ticket alerts", async ({
    page
  }) => {
    const response = await page.goto("/races")
    expect(response?.ok()).toBeTruthy()
    await expect(
      page.getByRole("heading", {
        name: "Motorsport Race Calendar",
        exact: true
      })
    ).toBeVisible()
    await expectNoForbiddenCopy(page)
  })
})
