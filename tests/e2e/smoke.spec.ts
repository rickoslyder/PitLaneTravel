import type { Page } from "@playwright/test"
import { racesPageDescription } from "@/app/races/metadata"
import {
  test,
  expect,
  E2E_CIRCUIT_NAME,
  E2E_FAN_TIPS_LAS_VEGAS_NAME,
  E2E_FAN_TIPS_LAS_VEGAS_SLUG,
  E2E_IMAGELESS_CIRCUIT_NAME,
  E2E_IMAGELESS_RACE_NAME,
  E2E_IMAGELESS_RACE_SLUG,
  E2E_RACE_CANCELLED_SLUG,
  E2E_RACE_COMPLETED_SLUG,
  E2E_RACE_IN_PROGRESS_NAME,
  E2E_RACE_IN_PROGRESS_SLUG,
  E2E_RACE_NAME,
  E2E_RACE_SLUG
} from "./fixtures"

test.describe("production smoke", () => {
  test("homepage is served and shows seeded upcoming race from the async server page", async ({
    page
  }) => {
    const response = await page.goto("/")
    expect(response, "homepage should return a response").toBeTruthy()
    expect(response!.ok(), "homepage should be HTTP success").toBeTruthy()

    await expect(page.getByText("PitLane Travel").first()).toBeVisible()
    await expect(
      page.getByRole("heading", { name: "Upcoming races", exact: true })
    ).toBeVisible()
    await expect(
      page.getByRole("heading", { name: E2E_RACE_NAME, exact: true })
    ).toBeVisible()
  })

  test("races calendar is served and lists the seeded race", async ({
    page
  }) => {
    const response = await page.goto("/races")
    expect(response, "/races should return a response").toBeTruthy()
    expect(response!.ok(), "/races should be HTTP success").toBeTruthy()

    await expect(
      page.getByRole("heading", {
        name: "Motorsport Race Calendar",
        exact: true
      })
    ).toBeVisible()
    await expect(
      page.getByRole("heading", { name: E2E_RACE_NAME, exact: true })
    ).toBeVisible()
  })

  test("async race detail server component renders the seeded race by slug", async ({
    page
  }) => {
    const response = await page.goto(`/races/${E2E_RACE_SLUG}`)
    expect(response, "race detail should return a response").toBeTruthy()
    expect(response!.ok(), "race detail should be HTTP success").toBeTruthy()

    await expect(
      page.getByRole("heading", { name: E2E_RACE_NAME, exact: true })
    ).toBeVisible()
    await expect(page.getByText("E2E Fixture City").first()).toBeVisible()
  })

  test("race page does not scroll sideways at 375 or 768", async ({ page }) => {
    for (const width of [375, 768]) {
      await page.setViewportSize({ width, height: 900 })
      const response = await page.goto(`/races/${E2E_RACE_SLUG}`)
      expect(response, "race detail should return a response").toBeTruthy()
      expect(response!.ok(), "race detail should be HTTP success").toBeTruthy()
      await expect(
        page.getByRole("heading", { name: E2E_RACE_NAME, exact: true })
      ).toBeVisible()

      const metrics = await page.evaluate(() => ({
        innerWidth: window.innerWidth,
        documentScrollWidth: document.documentElement.scrollWidth
      }))
      expect(
        metrics.documentScrollWidth,
        `${width}px documentElement.scrollWidth ${metrics.documentScrollWidth} > innerWidth ${metrics.innerWidth}`
      ).toBeLessThanOrEqual(metrics.innerWidth)
    }
  })

  test("grandstand guides is served and shows the seeded circuit", async ({
    page
  }) => {
    const response = await page.goto("/circuits/grandstands")
    expect(response, "grandstands should return a response").toBeTruthy()
    expect(response!.ok(), "grandstands should be HTTP success").toBeTruthy()

    await expect(
      page.getByRole("heading", { name: "Grandstand Guides", exact: true })
    ).toBeVisible()
    await expect(
      page.getByRole("heading", { name: E2E_CIRCUIT_NAME, exact: true })
    ).toBeVisible()
  })

  test("grandstand page links the next open race, and hides that link when none exists", async ({
    page
  }) => {
    const outboundHops: string[] = []
    page.on("request", request => {
      const url = request.url()
      if (url.includes("/go/") || url.includes("/api/redirect/")) {
        outboundHops.push(url)
      }
    })

    const guidePath = `/races/${E2E_RACE_SLUG}`
    const ticketsPath = `${guidePath}?tab=tickets`
    const response = await page.goto(
      "/circuits/synthetic-e2e-circuit/grandstands"
    )
    expect(
      response?.ok(),
      "seeded grandstands should be HTTP success"
    ).toBeTruthy()

    const tickets = page.getByRole("link", {
      name: "Tickets for this race",
      exact: true
    })
    const guide = page.getByRole("link", {
      name: `Part of the ${E2E_RACE_NAME} guide`,
      exact: true
    })
    await expect(tickets).toBeVisible()
    await expect(tickets).toHaveAttribute("href", ticketsPath)
    await expect(guide).toBeVisible()
    await expect(guide).toHaveAttribute("href", guidePath)
    await expect(
      page.getByText("PitLane Travel does not sell tickets.")
    ).toBeVisible()

    await tickets.click()
    await expect(page).toHaveURL(new RegExp(`/races/${E2E_RACE_SLUG}#tickets$`))
    await expect(page.locator("#tickets")).toBeVisible()
    expect(outboundHops).toEqual([])

    const quiet = await page.goto("/circuits/yas-marina-circuit/grandstands")
    expect(
      quiet?.ok(),
      "Yas Marina grandstands should be HTTP success"
    ).toBeTruthy()
    await expect(
      page.getByRole("heading", {
        name: "Best grandstands at Yas Marina Circuit",
        exact: true
      })
    ).toBeVisible()
    await expect(
      page.getByRole("link", { name: "Tickets for this race", exact: true })
    ).toHaveCount(0)
    await expect(page.getByRole("link", { name: /^Part of the / })).toHaveCount(
      0
    )
    expect(outboundHops).toEqual([])
  })

  test("race page links where to sit only when the circuit has grandstands", async ({
    page
  }) => {
    const grandstandsPath = "/circuits/synthetic-e2e-circuit/grandstands"
    const response = await page.goto(`/races/${E2E_RACE_SLUG}`)
    expect(response?.ok()).toBeTruthy()

    const where = page.getByRole("link", { name: /^Where to sit/ })
    await expect(where).toBeVisible()
    await expect(where).toHaveAttribute("href", grandstandsPath)
    await expect(where).toContainText(E2E_CIRCUIT_NAME)

    await where.click()
    await expect(page).toHaveURL(
      /\/circuits\/synthetic-e2e-circuit\/grandstands$/
    )
    await expect(
      page.getByRole("heading", {
        name: `Best grandstands at ${E2E_CIRCUIT_NAME}`,
        exact: true
      })
    ).toBeVisible()

    const imageless = await page.goto(`/races/${E2E_IMAGELESS_RACE_SLUG}`)
    expect(imageless?.ok()).toBeTruthy()
    await expect(
      page.getByRole("heading", { name: E2E_IMAGELESS_RACE_NAME, exact: true })
    ).toBeVisible()
    await expect(page.getByRole("link", { name: /^Where to sit/ })).toHaveCount(
      0
    )

    const otherSeries = await page.goto(`/races/${E2E_RACE_IN_PROGRESS_SLUG}`)
    expect(otherSeries?.ok()).toBeTruthy()
    await expect(
      page.getByRole("heading", {
        name: E2E_RACE_IN_PROGRESS_NAME,
        exact: true
      })
    ).toBeVisible()
    await expect(page.getByRole("link", { name: /^Where to sit/ })).toHaveCount(
      0
    )
  })

  test("race compare is served and can pick the seeded race", async ({
    page
  }) => {
    const response = await page.goto("/races/compare")
    expect(response, "compare should return a response").toBeTruthy()
    expect(response!.ok(), "compare should be HTTP success").toBeTruthy()

    await expect(
      page.getByRole("heading", { name: "Compare Race Weekends", exact: true })
    ).toBeVisible()

    await page.getByRole("button", { name: "Add a race", exact: true }).click()
    await expect(page.getByText(E2E_RACE_NAME, { exact: true })).toBeVisible()
  })

  test("anonymous /trips redirects to /login with redirect intent and hides trip content", async ({
    request
  }) => {
    const response = await request.get("/trips", { maxRedirects: 0 })
    expect(response.status(), "/trips should stay on the 307").toBe(307)

    const location = response.headers()["location"]
    expect(location, "/trips Location header").toBeTruthy()
    const arrived = new URL(location!, "http://localhost:3100")
    expect(arrived.pathname).toMatch(/\/login\/?$/)
    expect(arrived.searchParams.get("redirect_url")).toBe("/trips")

    const body = await response.text()
    expect(body).not.toMatch(/Your Trips/)
    expect(body).not.toMatch(/No Trips Yet/)
    expect(body).not.toMatch(/Error Loading Trips/)
    expect(body).not.toMatch(/Manage and plan your F1 race weekends/)
  })

  test("guides index lists both articles", async ({ page }) => {
    const response = await page.goto("/guides")
    expect(response, "/guides should return a response").toBeTruthy()
    expect(response!.ok(), "/guides should be HTTP success").toBeTruthy()

    await expect(
      page.getByRole("heading", { name: "Guides", exact: true })
    ).toBeVisible()
    await expect(
      page.getByRole("link", {
        name: "Your first race: F1, MotoGP, Le Mans, Formula E, Indy 500 or NASCAR?",
        exact: true
      })
    ).toBeVisible()
    await expect(
      page.getByRole("link", {
        name: "Two races, one trip: best cross-series pairings for 2027",
        exact: true
      })
    ).toBeVisible()
    await expect(
      page.getByRole("link", {
        name: "WEC 2027 tickets: which round to book",
        exact: true
      })
    ).toBeVisible()
    await expect(
      page.getByRole("link", {
        name: "Azerbaijan Grand Prix 2027 tickets: best grandstands",
        exact: true
      })
    ).toBeVisible()
  })

  test("which-race-first guide renders the article, a race link, and JSON-LD", async ({
    page
  }) => {
    const response = await page.goto("/guides/which-race-first-2027")
    expect(response, "guide article should return a response").toBeTruthy()
    expect(response!.ok(), "guide article should be HTTP success").toBeTruthy()

    await expect(
      page.getByRole("heading", {
        name: "Which motorsport race should you go to first? F1, MotoGP, Le Mans, Formula E, the Indy 500 or NASCAR",
        exact: true
      })
    ).toBeVisible()
    await expect(
      page.getByRole("link", {
        name: "British Grand Prix race page",
        exact: true
      })
    ).toBeVisible()
    await expect(
      page.getByRole("link", {
        name: "Two races, one trip: best cross-series pairings for 2027",
        exact: true
      })
    ).toBeVisible()

    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents()
    const parsed = blocks.map(
      block => JSON.parse(block) as { "@type"?: string }
    )
    expect(parsed.some(block => block["@type"] === "Article")).toBe(true)
    expect(parsed.some(block => block["@type"] === "BreadcrumbList")).toBe(true)
  })

  test("WEC and Baku guides render indexable articles on mobile and desktop", async ({
    page
  }) => {
    const cases = [
      {
        path: "/guides/wec-2027-launch-week",
        heading: "WEC 2027 tickets: which round to book, and what it cost",
        disclosure:
          "This page has two affiliate links: Airalo (eSIMs) and Omio (trains and buses).",
        faq: "When was WEC Launch Week 2026?",
        omio: true,
        faqCount: 5
      },
      {
        path: "/guides/azerbaijan-grand-prix-2027-tickets-travel",
        heading:
          "Azerbaijan Grand Prix 2027 tickets: best grandstands and planning your trip",
        disclosure:
          "Our only affiliate link here is to Airalo, an eSIM provider.",
        faq: "How much are Azerbaijan Grand Prix 2027 tickets?",
        omio: false,
        faqCount: 4
      }
    ] as const

    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      for (const item of cases) {
        const response = await page.goto(item.path)
        expect(response, `${item.path} should return a response`).toBeTruthy()
        expect(
          response!.ok(),
          `${item.path} should be HTTP success`
        ).toBeTruthy()

        await expect(
          page.getByRole("heading", { name: item.heading, exact: true })
        ).toBeVisible()
        const disclosure = page.getByText(item.disclosure)
        await expect(disclosure).toBeVisible()
        await expect(page.getByText(item.faq, { exact: true })).toBeVisible()
        await expect(page.getByRole("main")).toHaveCount(1)

        const disclosureBox = await disclosure.boundingBox()
        const firstSection = await page
          .getByRole("heading", { level: 2 })
          .first()
          .boundingBox()
        expect(disclosureBox?.y).toBeLessThan(900)
        expect(disclosureBox!.y).toBeLessThan(firstSection!.y)

        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          "href",
          `https://www.pitlanetravel.com${item.path}`
        )
        const robots = await page
          .locator('meta[name="robots"]')
          .getAttribute("content")
        expect(robots).toContain("index")
        expect(robots).not.toContain("noindex")
        await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
          "content",
          `https://www.pitlanetravel.com${item.path}`
        )
        await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
          "content",
          "article"
        )

        const airalo = page.locator('a[href="https://airalo.pxf.io/PzEM6e"]')
        await expect(airalo).toHaveCount(1)
        await expect(airalo).toHaveAttribute(
          "rel",
          "sponsored nofollow noopener noreferrer"
        )
        const omio = page.locator('a[href="https://omio.sjv.io/jR09OP"]')
        await expect(omio).toHaveCount(item.omio ? 1 : 0)
        if (item.omio) {
          await expect(omio).toHaveAttribute(
            "rel",
            "sponsored nofollow noopener noreferrer"
          )
        }

        const html = await page.content()
        expect(html).not.toContain("VideoObject")
        expect(html).not.toContain("SEO desk")
        expect(html).not.toContain("Engineering Lead")
        expect(html).not.toContain("VIDEO SLOT")
        expect(html).not.toContain("/workspace/")
        const blocks = await page
          .locator('script[type="application/ld+json"]')
          .allTextContents()
        const parsed = blocks.map(
          block =>
            JSON.parse(block) as { "@type"?: string; mainEntity?: unknown[] }
        )
        expect(parsed.some(block => block["@type"] === "Article")).toBe(true)
        expect(parsed.some(block => block["@type"] === "BreadcrumbList")).toBe(
          true
        )
        const faq = parsed.find(block => block["@type"] === "FAQPage")
        expect(faq?.mainEntity).toHaveLength(item.faqCount)
        if (item.path.endsWith("azerbaijan-grand-prix-2027-tickets-travel")) {
          expect(html).not.toMatch(/early[- ]bird/i)
        }
        expect(parsed.some(block => block["@type"] === "VideoObject")).toBe(
          false
        )

        const metrics = await page.evaluate(() => ({
          innerWidth: window.innerWidth,
          documentScrollWidth: document.documentElement.scrollWidth
        }))
        expect(
          metrics.documentScrollWidth,
          `${item.path} at ${width}px overflows`
        ).toBeLessThanOrEqual(metrics.innerWidth)
      }
    }
  })

  test("sitemap lists /cancellation, /packages, and finished races, and leaves out /races/compare", async ({
    request
  }) => {
    // The production build runs before this fixture inserts races. A sitemap
    // frozen at build time would miss the seeded upcoming slug.
    const response = await request.get("/sitemap.xml")
    expect(response.ok(), "sitemap should be HTTP success").toBeTruthy()
    const xml = await response.text()

    expect(xml).toContain("https://www.pitlanetravel.com/cancellation")
    expect(xml).toContain("https://www.pitlanetravel.com/packages")
    expect(xml).not.toContain("https://www.pitlanetravel.com/races/compare")
    expect(xml).toContain(
      `https://www.pitlanetravel.com/races/${E2E_RACE_SLUG}`
    )
    expect(xml).toContain(
      `https://www.pitlanetravel.com/races/${E2E_RACE_COMPLETED_SLUG}`
    )
    // Cancelled race pages are still published and indexable, so they are listed.
    expect(xml).toContain(
      `https://www.pitlanetravel.com/races/${E2E_RACE_CANCELLED_SLUG}`
    )
  })

  test("home, races, a race, and a guide publish canonical, og:image, and JSON-LD", async ({
    page
  }) => {
    const ogImage = "https://www.pitlanetravel.com/images/og-default.jpg"

    async function expectShareMetadata(canonical: string, image = ogImage) {
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        canonical
      )
      await expect(
        page.locator('meta[property="og:image"]').first()
      ).toHaveAttribute("content", image)
    }

    async function jsonLdTypes(): Promise<string[]> {
      const blocks = await page
        .locator('script[type="application/ld+json"]')
        .allTextContents()
      return blocks.map(block => {
        const parsed = JSON.parse(block) as { "@type"?: string }
        return parsed["@type"] ?? ""
      })
    }

    let response = await page.goto("/")
    expect(response?.ok()).toBeTruthy()
    await expectShareMetadata("https://www.pitlanetravel.com")
    expect(await jsonLdTypes()).toEqual(
      expect.arrayContaining(["Organization", "WebSite"])
    )

    response = await page.goto("/races")
    expect(response?.ok()).toBeTruthy()
    await expectShareMetadata("https://www.pitlanetravel.com/races")
    expect(await jsonLdTypes()).toContain("WebPage")

    response = await page.goto(`/races/${E2E_RACE_SLUG}?tab=info`)
    expect(response?.ok()).toBeTruthy()
    await expect(page).toHaveURL(/#glance$/)
    await expectShareMetadata(
      `https://www.pitlanetravel.com/races/${E2E_RACE_SLUG}`,
      `https://www.pitlanetravel.com/races/${E2E_RACE_SLUG}/opengraph-image`
    )
    await page
      .getByRole("navigation", { name: "On this page" })
      .getByRole("link", { name: "Tickets", exact: true })
      .click()
    await expect(page).toHaveURL(/#tickets$/)
    await expectShareMetadata(
      `https://www.pitlanetravel.com/races/${E2E_RACE_SLUG}`,
      `https://www.pitlanetravel.com/races/${E2E_RACE_SLUG}/opengraph-image`
    )
    const raceBlocks = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents()
    const sportsEvent = raceBlocks
      .map(block => JSON.parse(block) as { "@type"?: string; url?: string })
      .find(block => block["@type"] === "SportsEvent")
    expect(sportsEvent?.url).toBe(
      `https://www.pitlanetravel.com/races/${E2E_RACE_SLUG}`
    )
    await expect(page.locator('a[href="/saved"]')).toHaveCount(0)
    await expect(page.locator('a[href="/recent"]')).toHaveCount(0)

    response = await page.goto("/guides/which-race-first-2027")
    expect(response?.ok()).toBeTruthy()
    await expectShareMetadata(
      "https://www.pitlanetravel.com/guides/which-race-first-2027"
    )
    expect(await jsonLdTypes()).toContain("Article")
  })

  test("shows only the sections with content and maps an old tab link to its section", async ({
    page
  }) => {
    const response = await page.goto(`/races/${E2E_RACE_SLUG}?tab=schedule`)
    expect(response?.ok()).toBeTruthy()
    await expect(
      page.getByRole("heading", { name: E2E_RACE_NAME, exact: true })
    ).toBeVisible()

    const chips = page.getByRole("navigation", { name: "On this page" })
    await expect(
      chips.getByRole("link", { name: "At a glance", exact: true })
    ).toBeVisible()
    await expect(
      chips.getByRole("link", { name: "Tickets", exact: true })
    ).toBeVisible()
    await expect(
      chips.getByRole("link", { name: "Travel", exact: true })
    ).toBeVisible()
    await expect(page.getByRole("tab")).toHaveCount(0)

    // The old schedule link lands on the weekend section.
    await expect(page).toHaveURL(/#weekend$/)
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://www.pitlanetravel.com/races/${E2E_RACE_SLUG}`
    )
    await expect(
      page.getByText("Session times not yet published by the organiser")
    ).toHaveCount(0)
    await expect(page.getByText(/Based on 0 reviews/)).toHaveCount(0)
    await expect(page.getByText("Karting Experience")).toHaveCount(0)
  })

  test("lists published session rows on a race that has them", async ({
    page
  }) => {
    const response = await page.goto(
      `/races/${E2E_FAN_TIPS_LAS_VEGAS_SLUG}?tab=schedule`
    )
    expect(response?.ok()).toBeTruthy()
    await expect(
      page.getByRole("heading", {
        name: E2E_FAN_TIPS_LAS_VEGAS_NAME,
        exact: true
      })
    ).toBeVisible()
    await expect(page).toHaveURL(/#weekend$/)

    const timeline = page.locator("[data-race-weekend-timeline]")
    await expect(timeline).toBeVisible()
    await expect(timeline.getByText(/Practice 1/)).toBeVisible()
    await expect(timeline.getByText(/Practice 2/)).toBeVisible()
    await expect(timeline.getByText(/Practice 3/)).toBeVisible()
    await expect(timeline.getByText(/Qualifying/)).toBeVisible()
    await expect(timeline.getByText(/Race/).last()).toBeVisible()
  })

  test("imageless race cards render the designed fallback, not placeholder.jpg", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    const home = await page.goto("/")
    expect(home?.ok()).toBeTruthy()
    await page
      .getByRole("button", { name: "Reject non-essential", exact: true })
      .click()

    // The "All" tab shows one race per series and prefers a venue photo, so
    // Formula E shows its earliest photographed race there. The imageless
    // card is found on the Formula E tab.
    const photo = page.locator("[data-race-card]", {
      has: page.getByRole("heading", { name: E2E_RACE_NAME, exact: true })
    })
    const photoImg = photo.locator("img")
    await expect(photoImg).toBeVisible()
    const photoSrc = `${await photoImg.getAttribute("src")} ${await photoImg.getAttribute("srcset")}`
    expect(photoSrc).toContain("android-chrome-512x512")
    expect(photoSrc).not.toContain("placeholder.jpg")
    await assertPageOmitsPlaceholderPhoto(page, "home 1440 all")

    await page.getByRole("tab", { name: "Formula E", exact: true }).click()
    await assertImagelessHomeCard(page)
    await assertPageOmitsPlaceholderPhoto(page, "home 1440")

    await page.setViewportSize({ width: 375, height: 812 })
    await assertImagelessHomeCard(page)
    await assertPageOmitsPlaceholderPhoto(page, "home 375")

    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: width === 375 ? 812 : 1000 })
      const races = await page.goto("/races")
      expect(races?.ok()).toBeTruthy()
      await assertImagelessRaceCard(page)
      await assertPageOmitsPlaceholderPhoto(page, `/races ${width}`)

      const series = await page.goto("/series/formula-e")
      expect(series?.ok()).toBeTruthy()
      await assertImagelessRaceCard(page)
      await assertPageOmitsPlaceholderPhoto(page, `/series/formula-e ${width}`)
    }
  })
})

/** The home shelf draws an ink plate with the circuit name, never a photo. */
async function assertImagelessHomeCard(page: Page): Promise<void> {
  const card = page.locator("[data-race-card]", {
    has: page.getByRole("heading", {
      name: E2E_IMAGELESS_RACE_NAME,
      exact: true
    })
  })
  await card.scrollIntoViewIfNeeded()
  await expect(card).toBeVisible()
  await expect(card.locator(".hp-plate")).toContainText(
    E2E_IMAGELESS_CIRCUIT_NAME
  )
  await expect(card.locator(".hp-chip-series")).toHaveText("Formula E")
  await expect(card.locator("img")).toHaveCount(0)
}

async function assertImagelessRaceCard(page: Page): Promise<void> {
  const card = page.locator("[data-race-card]", {
    has: page.getByRole("heading", {
      name: E2E_IMAGELESS_RACE_NAME,
      exact: true
    })
  })
  await expect(card).toBeVisible()
  const fallback = card.locator("[data-race-image-fallback]")
  await expect(fallback).toBeVisible()
  await expect(fallback).toContainText(E2E_IMAGELESS_CIRCUIT_NAME)
  // Listing cards lay their own series badge over the fallback, so there
  // the fallback names the series only in its accessible label. Home cards
  // have no badge, so the fallback shows the series chip itself.
  const overlay = card.locator(".race-listing-badges-overlay")
  if ((await overlay.count()) > 0) {
    await expect(overlay).toContainText("FE")
    await expect(fallback).toHaveAttribute("aria-label", /^FE /)
    await expect(fallback).not.toContainText("FE")
  } else {
    // Grid cards paint their own series badge over the tile and the tile
    // leaves its chip out, so the series shows once on the card either way.
    await expect(card).toContainText("FE")
    await expect(fallback).toHaveAttribute("aria-label", /^FE /)
  }
  await expect(fallback.locator("[data-country-flag]")).toHaveText("🇵🇹")
  await expect(card.locator("img")).toHaveCount(0)
}

test("home LCP image preload is in the document head once", async ({
  page
}) => {
  const response = await page.request.get("/")
  expect(response.ok(), "homepage should be HTTP success").toBeTruthy()
  const html = await response.text()
  const headEnd = html.toLowerCase().indexOf("</head>")
  expect(headEnd).toBeGreaterThan(0)
  const head = html.slice(0, headEnd)
  const body = html.slice(headEnd)
  // One preload for each side of 640px, both in the head.
  for (const [file, media] of [
    ["/images/home-hero-640.avif", "(max-width: 639px)"],
    ["/images/home-hero-1600.avif", "(min-width: 640px)"]
  ] as const) {
    const headPreloads = linkTags(head, file, "preload")
    expect(headPreloads, file).toHaveLength(1)
    expect(linkTags(html, file, "preload"), file).toHaveLength(1)
    const tag = headPreloads[0].toLowerCase()
    expect(tag).toContain('as="image"')
    expect(tag).toContain('type="image/avif"')
    expect(tag).toContain(`media="${media}"`)
    expect(tag).toContain('fetchpriority="high"')
    expect(body).toContain(file)
  }

  const images = imgTags(html)
  const high = images.filter(img =>
    img.toLowerCase().includes('fetchpriority="high"')
  )
  expect(high).toHaveLength(1)
  expect(high[0].toLowerCase()).toContain("/images/home-hero.jpg")
  expect(high[0].toLowerCase()).not.toContain('loading="lazy"')
  expect(html.toLowerCase()).not.toContain('fetchpriority="auto"')
})

test("race grids prioritise the first real photo and omit fetchpriority auto", async ({
  page
}) => {
  const series = await page.request.get("/series/f1")
  expect(series.ok(), "/series/f1 should be HTTP success").toBeTruthy()
  const seriesHtml = await series.text()
  expect(seriesHtml.toLowerCase()).not.toContain('fetchpriority="auto"')
  const seriesHigh = imgTags(seriesHtml).filter(img =>
    img.toLowerCase().includes('fetchpriority="high"')
  )
  expect(seriesHigh).toHaveLength(1)
  expect(seriesHigh[0].toLowerCase()).not.toContain('loading="lazy"')

  // /races LCP is the calendar h1, so card photos stay lazy and do not preload.
  const races = await page.request.get("/races")
  expect(races.ok(), "/races should be HTTP success").toBeTruthy()
  const racesHtml = await races.text()
  expect(racesHtml.toLowerCase()).not.toContain('fetchpriority="auto"')
  expect(racesHtml.toLowerCase()).not.toContain('fetchpriority="high"')
  expect(racesHtml).toContain("Motorsport Race Calendar")

  const head = racesHtml.slice(0, racesHtml.toLowerCase().indexOf("</head>"))
  expect(head).toContain('name="description"')
  expect(head).toContain(racesPageDescription)
})

function linkTags(html: string, href: string, rel: string): string[] {
  const relDouble = `rel="${rel}"`
  const relSingle = `rel='${rel}'`
  return [...html.matchAll(/<link\b[^>]*>/gi)]
    .map(match => match[0])
    .filter(tag => {
      const lower = tag.toLowerCase()
      return (
        lower.includes(href) &&
        (lower.includes(relDouble) || lower.includes(relSingle))
      )
    })
}

function imgTags(html: string): string[] {
  return [...html.matchAll(/<img\b[^>]*>/gi)].map(match => match[0])
}

async function assertPageOmitsPlaceholderPhoto(
  page: Page,
  label: string
): Promise<void> {
  const html = await page.content()
  expect(html, label).not.toContain("placeholder.jpg")
}

test("/races in dark mode computes every dark brand token, before and after the full sheet loads", async ({
  page
}) => {
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem("theme", "dark")
    } catch {
      // Storage blocked: the test below then fails on the dark class.
    }
  })
  const brandTokens = () =>
    page.evaluate(() => {
      const style = getComputedStyle(document.documentElement)
      return {
        dark: document.documentElement.classList.contains("dark"),
        brand: style.getPropertyValue("--brand").trim().toLowerCase(),
        brandText: style.getPropertyValue("--brand-text").trim().toLowerCase(),
        brandTint: style.getPropertyValue("--brand-tint").trim().toLowerCase()
      }
    })
  const response = await page.goto("/races", { waitUntil: "domcontentloaded" })
  expect(response?.ok()).toBeTruthy()
  await expect(page.locator("html")).toHaveClass(/\bdark\b/)
  expect(await brandTokens()).toEqual({
    dark: true,
    brand: "#d9a273",
    brandText: "#d9a273",
    brandTint: "#2a2622"
  })
  // Wait for the deferred /races stylesheets, not networkidle.
  await expect
    .poll(async () =>
      page.evaluate(() => {
        const sheets = [
          ...document.querySelectorAll('link[rel="stylesheet"]')
        ].filter((link): link is HTMLLinkElement => {
          if (!(link instanceof HTMLLinkElement)) return false
          return (link.getAttribute("href") || "").includes("/_next/static/css/")
        })
        if (sheets.length === 0) return false
        const loaded = sheets.every(link => Boolean(link.sheet))
        const applied = sheets.some(
          link => link.media === "all" || link.media === ""
        )
        return loaded && applied
      })
    )
    .toBe(true)
  expect(await brandTokens()).toEqual({
    dark: true,
    brand: "#d9a273",
    brandText: "#d9a273",
    brandTint: "#2a2622"
  })
})
