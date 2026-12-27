import type { Page } from "@playwright/test"
import { E2E_RACE_SLUG, expect, test } from "./fixtures"

const GUIDE = "/guides/abu-dhabi-grand-prix-travel-guide"
const STANDS = "/circuits/yas-marina-circuit/grandstands"

const SEATING_ALT =
  "North-up Yas Marina Circuit locator with Main, West, North, South and Marina grandstands and an approximate Abu Dhabi Hill point, numbered to a six-area key."

const STAY_ALT =
  "Coastal map placing central Abu Dhabi west of Yas Island and Dubai to the northeast, with Dubai Marina and Downtown Dubai examples and a local inset showing Al Danah, Yas Island and Yas Marina Circuit."

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const metrics = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    documentScrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth
  }))
  expect(
    metrics.documentScrollWidth,
    `${label} documentElement.scrollWidth ${metrics.documentScrollWidth} > innerWidth ${metrics.innerWidth}`
  ).toBeLessThanOrEqual(metrics.innerWidth)
  expect(
    metrics.bodyScrollWidth,
    `${label} body.scrollWidth ${metrics.bodyScrollWidth} > innerWidth ${metrics.innerWidth}`
  ).toBeLessThanOrEqual(metrics.innerWidth)
}

async function installShiftObserver(page: Page) {
  await page.addInitScript(() => {
    const record = window as Window & { __cls?: number }
    record.__cls = 0
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & {
          hadRecentInput?: boolean
          value?: number
        }
        if (!shift.hadRecentInput) {
          record.__cls = (record.__cls ?? 0) + (shift.value ?? 0)
        }
      }
    }).observe({ type: "layout-shift", buffered: true })
  })
}

async function expectCredits(scope: ReturnType<Page["locator"]>) {
  await expect(
    scope.getByRole("link", { name: "© OpenStreetMap contributors" })
  ).toHaveAttribute("href", "https://www.openstreetmap.org/copyright")
  await expect(
    scope.getByRole("link", { name: "ODbL", exact: true })
  ).toHaveAttribute("href", "https://opendatacommons.org/licenses/odbl/1-0/")
  await expect(
    scope.getByRole("link", { name: "OpenStreetMap-derived source data" })
  ).toHaveAttribute("href", "/data/maps/yas-marina-osm-derived.json")
}

async function expectCurrentSrc(
  img: ReturnType<Page["locator"]>,
  part: string
) {
  await expect
    .poll(async () =>
      img.evaluate(element => {
        const image = element as HTMLImageElement
        return image.complete && image.naturalWidth > 0 ? image.currentSrc : ""
      })
    )
    .toContain(part)
}

async function expectShortDialogStillScrolls(page: Page, name: string) {
  await page.setViewportSize({ width: 700, height: 320 })
  const button = page.getByRole("button", { name, exact: true })
  await button.scrollIntoViewIfNeeded()
  await button.focus()
  await page.keyboard.press("Enter")
  const dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  const scroller = dialog.locator("[data-locator-scroll]")
  const metrics = await scroller.evaluate(element => {
    const credit = element.querySelector(
      'a[href="https://www.openstreetmap.org/copyright"]'
    )
    element.scrollTop = element.scrollHeight
    const creditTop = credit?.getBoundingClientRect().top ?? -1
    const scrollerBottom = element.getBoundingClientRect().bottom
    return {
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight,
      creditInside: Boolean(credit),
      creditTop,
      scrollerBottom
    }
  })
  expect(metrics.clientHeight).toBeGreaterThan(80)
  expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight)
  expect(metrics.creditInside).toBe(true)
  expect(metrics.creditTop).toBeLessThanOrEqual(metrics.scrollerBottom + 1)
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
}

async function expectKeyboardDialog(
  page: Page,
  name: string,
  desktopSvg: string
) {
  const button = page.getByRole("button", { name, exact: true })
  await button.scrollIntoViewIfNeeded()
  await button.focus()
  await page.keyboard.press("Enter")
  const dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  const expanded = dialog.locator('img[data-locator-art="expanded"]')
  await expect(expanded).toHaveAttribute("src", desktopSvg)
  await expect(expanded).toHaveAttribute("alt", /.+/)
  const scroller = dialog.locator("[data-locator-scroll]")
  await expect(scroller).toBeVisible()
  await expectCredits(scroller)
  const scrollMetrics = await scroller.evaluate(element => ({
    clientHeight: element.clientHeight,
    scrollHeight: element.scrollHeight
  }))
  expect(scrollMetrics.clientHeight).toBeGreaterThan(80)
  expect(scrollMetrics.scrollHeight).toBeGreaterThan(scrollMetrics.clientHeight)

  const focusInside = await page.evaluate(() => {
    const node = document.querySelector('[role="dialog"]')
    return Boolean(node?.contains(document.activeElement))
  })
  expect(focusInside).toBe(true)

  await page.keyboard.press("Tab")
  const stillInside = await page.evaluate(() => {
    const node = document.querySelector('[role="dialog"]')
    return Boolean(node?.contains(document.activeElement))
  })
  expect(stillInside).toBe(true)

  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(button).toBeFocused()
}

test.describe("prepared geographic locators", () => {
  test("stay-zone map sits under Where to stay and stays in the column", async ({
    page,
    request
  }) => {
    await installShiftObserver(page)
    await page.setViewportSize({ width: 375, height: 812 })
    const response = await page.goto(GUIDE)
    expect(response?.ok()).toBeTruthy()

    const figure = page.locator('[data-locator="abu-dhabi-stay-zones"]')
    const before = await figure.boundingBox()
    expect(before).toBeTruthy()

    const order = await page.evaluate(() => {
      const heading = document.getElementById(
        "where-to-stay-yas-island-vs-downtown-abu-dhabi-vs-dubai"
      )
      const map = document.querySelector(
        '[data-locator="abu-dhabi-stay-zones"]'
      )
      const table = [...document.querySelectorAll("article table")].find(
        candidate =>
          candidate.textContent?.includes("Downtown Abu Dhabi") &&
          heading != null &&
          (heading.compareDocumentPosition(candidate) &
            Node.DOCUMENT_POSITION_FOLLOWING) !==
            0
      )
      if (!heading || !map || !table) return "missing"
      const mapFollowsHeading =
        (heading.compareDocumentPosition(map) &
          Node.DOCUMENT_POSITION_FOLLOWING) !==
        0
      const tableFollowsMap =
        (map.compareDocumentPosition(table) &
          Node.DOCUMENT_POSITION_FOLLOWING) !==
        0
      return mapFollowsHeading && tableFollowsMap ? "ok" : "bad"
    })
    expect(order).toBe("ok")

    const img = figure.locator('img[data-locator-art="inline"]')
    await expect(img).toHaveAttribute("alt", STAY_ALT)
    await expect(img).toHaveAttribute("loading", "lazy")
    await expect(img).not.toHaveAttribute("fetchpriority", "high")
    await expect(
      figure.getByText("Geographic locator, not navigation.")
    ).toBeVisible()
    await expect(
      figure.getByRole("listitem").filter({ hasText: "Al Danah" })
    ).toBeVisible()
    await expectCredits(figure)
    await expect(
      figure.getByRole("link", { name: "Made with Natural Earth" })
    ).toHaveAttribute(
      "href",
      "https://www.naturalearthdata.com/about/terms-of-use/"
    )

    await figure.scrollIntoViewIfNeeded()
    await expectCurrentSrc(img, "abu-dhabi-stay-zones-375.svg")
    const width = await img.evaluate(
      element => element.getBoundingClientRect().width
    )
    expect(Math.abs(width - 343)).toBeLessThan(2)
    const after = await figure.boundingBox()
    expect(Math.abs((before?.height ?? 0) - (after?.height ?? 0))).toBeLessThan(
      1
    )

    const cls = await page.evaluate(
      () => (window as Window & { __cls?: number }).__cls ?? 0
    )
    expect(cls).toBeLessThan(0.01)

    const html = await page.content()
    expect(html).not.toContain("M02")
    expect(html).not.toContain("M03")
    await expectNoHorizontalOverflow(page, "stay-zone guide at 375")

    const source = await request.get("/data/maps/yas-marina-osm-derived.json")
    expect(source.ok()).toBeTruthy()
    const derived = (await source.json()) as { license?: string }
    expect(derived.license).toContain("ODbL")

    await expectKeyboardDialog(
      page,
      "Expand stay-zone map",
      "/images/maps/abu-dhabi-stay-zones-desktop.svg"
    )

    await page.setViewportSize({ width: 1280, height: 900 })
    await figure.scrollIntoViewIfNeeded()
    await expectCurrentSrc(img, "abu-dhabi-stay-zones-desktop.svg")
    await expectNoHorizontalOverflow(page, "stay-zone guide at desktop")
    await expectShortDialogStillScrolls(page, "Expand stay-zone map")
  })

  test("comparison table leads, then the seating map, then the stand sections", async ({
    page
  }) => {
    await installShiftObserver(page)
    await page.setViewportSize({ width: 375, height: 812 })
    const response = await page.goto(STANDS)
    expect(response?.ok()).toBeTruthy()

    const figure = page.locator('[data-locator="yas-marina-seating"]')
    const before = await figure.boundingBox()
    expect(before).toBeTruthy()

    // Filters and the result count sit between the intro and the table.
    // The table still starts inside the first phone screen.
    const table = page.getByRole("table", {
      name: "Grandstands at Yas Marina Circuit"
    })
    const intro = await page
      .locator("main header")
      .filter({ has: page.getByRole("heading", { level: 1 }) })
      .boundingBox()
    const filters = page.getByRole("button", {
      name: "Filter stands",
      exact: true
    })
    const filterBox = await filters.boundingBox()
    const tableBox = await table.boundingBox()
    expect(intro).toBeTruthy()
    expect(filterBox).toBeTruthy()
    expect(tableBox).toBeTruthy()
    expect(tableBox!.y).toBeLessThan(812)
    expect(filterBox!.y).toBeGreaterThan(intro!.y + intro!.height)
    expect(tableBox!.y).toBeGreaterThan(filterBox!.y + filterBox!.height)
    expect(filterBox!.y - (intro!.y + intro!.height)).toBeLessThan(48)
    expect(tableBox!.y - (filterBox!.y + filterBox!.height)).toBeLessThan(96)
    await expect(
      table.getByRole("link", { name: "Main", exact: true })
    ).toHaveAttribute("href", "#grandstand-main")

    const aboveCards = await page.evaluate(() => {
      const comparison = document.querySelector(
        "[data-grandstand-comparison] table"
      )
      const map = document.querySelector('[data-locator="yas-marina-seating"]')
      const card = [...document.querySelectorAll("h3")].find(
        heading => heading.textContent?.trim() === "Main"
      )
      if (!comparison || !map || !card) return false
      const following = Node.DOCUMENT_POSITION_FOLLOWING
      return Boolean(
        comparison.compareDocumentPosition(map) & following &&
          map.compareDocumentPosition(card) & following
      )
    })
    expect(aboveCards).toBe(true)
    await expect(page.locator("[data-grandstand-legend]")).toHaveCount(1)
    await expect(
      page.locator("main").getByRole("heading", { level: 3 })
    ).toHaveCount(6)

    const img = figure.locator('img[data-locator-art="inline"]')
    await expect(img).toHaveAttribute("alt", SEATING_ALT)
    await expect(img).toHaveAttribute("loading", "eager")
    await expect(img).not.toHaveAttribute("fetchpriority", "high")
    await expect(
      figure.getByText("Hill marker is approximate, not an entrance.")
    ).toBeVisible()
    await expect(
      figure.getByRole("listitem").filter({ hasText: "Main" })
    ).toBeVisible()
    await expectCredits(figure)
    await expect(
      figure.getByRole("link", { name: "Made with Natural Earth" })
    ).toHaveCount(0)

    await expectCurrentSrc(img, "yas-marina-seating-375.svg")
    const width = await img.evaluate(
      element => element.getBoundingClientRect().width
    )
    expect(Math.abs(width - 343)).toBeLessThan(2)
    const after = await figure.boundingBox()
    expect(Math.abs((before?.height ?? 0) - (after?.height ?? 0))).toBeLessThan(
      1
    )

    const cls = await page.evaluate(
      () => (window as Window & { __cls?: number }).__cls ?? 0
    )
    expect(cls).toBeLessThan(0.01)

    const html = await page.content()
    expect(html).not.toContain("M02")
    expect(html).not.toContain("M03")
    await expectNoHorizontalOverflow(page, "seating map at 375")

    await expectKeyboardDialog(
      page,
      "Expand seating map",
      "/images/maps/yas-marina-seating-desktop.svg"
    )

    await page.setViewportSize({ width: 1280, height: 900 })
    await figure.scrollIntoViewIfNeeded()
    await expectCurrentSrc(img, "yas-marina-seating-desktop.svg")
    const desktopWidth = await img.evaluate(
      element => element.getBoundingClientRect().width
    )
    expect(desktopWidth).toBeGreaterThan(1000)
    // Page container: 80rem less the 1.5rem desktop gutter on each side.
    expect(desktopWidth).toBeLessThanOrEqual(1232)
    await expectNoHorizontalOverflow(page, "seating map at desktop")
    await expectShortDialogStillScrolls(page, "Expand seating map")

    // On a desktop screen the circuit photograph opens the page and the table
    // starts within the first screen.
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(STANDS)
    const desktopTable = await table.boundingBox()
    expect(desktopTable).toBeTruthy()
    expect(desktopTable!.y).toBeLessThan(900)
    // The stand cards sit in two columns from the large breakpoint.
    const columns = await page
      .locator("[data-grandstand-slug]")
      .evaluateAll(nodes =>
        nodes.map(node => Math.round(node.getBoundingClientRect().x))
      )
    expect(columns).toHaveLength(6)
    expect(new Set(columns).size).toBe(2)
  })

  test("seating pins follow the grandstand cards at phone and desktop widths", async ({
    page
  }) => {
    async function expectPinsInsideMap(label: string) {
      const figure = page.locator('[data-locator="yas-marina-seating"]')
      await figure.scrollIntoViewIfNeeded()
      const img = figure.locator('img[data-locator-art="inline"]')
      const pin = figure.getByRole("button", {
        name: "1, Main, Start / finish"
      })
      await expect(pin).toBeVisible()
      const boxes = await Promise.all([img.boundingBox(), pin.boundingBox()])
      const imageBox = boxes[0]
      const pinBox = boxes[1]
      expect(imageBox, label).toBeTruthy()
      expect(pinBox, label).toBeTruthy()
      expect(pinBox!.x).toBeGreaterThanOrEqual(imageBox!.x - 1)
      expect(pinBox!.y).toBeGreaterThanOrEqual(imageBox!.y - 1)
      expect(pinBox!.x + pinBox!.width).toBeLessThanOrEqual(
        imageBox!.x + imageBox!.width + 1
      )
      expect(pinBox!.y + pinBox!.height).toBeLessThanOrEqual(
        imageBox!.y + imageBox!.height + 1
      )
    }

    await page.setViewportSize({ width: 390, height: 844 })
    const response = await page.goto(STANDS)
    expect(response?.ok()).toBeTruthy()
    await expectPinsInsideMap("390")
    await expectNoHorizontalOverflow(page, "seating map at 390")

    const mainPin = page.getByRole("button", {
      name: "1, Main, Start / finish"
    })
    const westPin = page.getByRole("button", { name: "2, West, Turns 6–7" })
    const mainCard = page.locator("#grandstand-main")
    const westCard = page.locator("#grandstand-west")

    await expect
      .poll(async () => {
        await mainPin.focus()
        await page.keyboard.press("ArrowDown")
        return westPin.evaluate(node => node === document.activeElement)
      })
      .toBe(true)
    await expect(westPin).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(westCard).toBeFocused()
    await expect(westCard).toHaveAttribute("data-active", "true")
    await expect(westPin).toHaveAttribute("data-active", "true")
    const highlight = await westCard.evaluate(element => {
      const overlay = getComputedStyle(element, "::after")
      return {
        content: overlay.content,
        shadow: overlay.boxShadow,
        zIndex: overlay.zIndex
      }
    })
    expect(highlight.content).not.toBe("none")
    expect(highlight.shadow).not.toBe("none")
    expect(Number(highlight.zIndex)).toBeGreaterThan(0)

    await mainCard.hover()
    await expect(mainCard).toHaveAttribute("data-active", "true")
    await expect(mainPin).toHaveAttribute("data-active", "true")
    await expect(westPin).toHaveAttribute("data-active", "false")

    await page.setViewportSize({ width: 1440, height: 900 })
    await expectPinsInsideMap("1440")
    await expectNoHorizontalOverflow(page, "seating map at 1440")
    await mainPin.click()
    await expect(mainCard).toBeFocused()
    await expect(mainCard).toHaveAttribute("data-active", "true")
  })
})

// RACE-07: a race page must not start Mapbox until the visitor opens a map.
// GLOBAL-03: #e10600 is for primary buttons and #3b82f6 is not a site colour.
// Both come from the 2026-12-25 design audit.

const MAPBOX_HOST = /(^|\.)mapbox\.(com|cn)$/i
const RACE_PATH = `/races/${E2E_RACE_SLUG}`

/** Every request to a Mapbox host the page makes, collected as they happen. */
function trackMapboxRequests(page: Page): string[] {
  const urls: string[] = []
  page.on("request", request => {
    try {
      if (MAPBOX_HOST.test(new URL(request.url()).hostname)) {
        urls.push(request.url())
      }
    } catch {
      // A URL that does not parse is not a Mapbox request.
    }
  })
  return urls
}

/** True once a Mapbox GL stylesheet is on the page, which only its chunk adds. */
function hasMapboxStyles(page: Page): Promise<boolean> {
  return page.evaluate(() =>
    [...document.styleSheets].some(sheet => {
      try {
        return [...sheet.cssRules].some(rule =>
          rule.cssText.includes(".mapboxgl-")
        )
      } catch {
        return false
      }
    })
  )
}

async function openRacePage(page: Page) {
  const response = await page.goto(RACE_PATH, { waitUntil: "load" })
  expect(response?.ok()).toBeTruthy()
  await expect(page.locator("h1").first()).toBeVisible()
}

/**
 * Opens the flight search by clicking its summary until the disclosure reads
 * open.
 *
 * Just after the page has loaded, React can still be replacing the lazily
 * loaded travel section while the main thread is busy for a few dozen
 * milliseconds. A press and a release that straddle that moment reach
 * different elements, so no click reaches the summary and the disclosure
 * stays closed. A second click opens it. A click that did open it is not
 * repeated, and a disclosure that opens but never mounts the map still
 * fails the "mounted" expectation that follows.
 */
async function openFlightSearch(page: Page) {
  const flightSearch = page.locator('details[data-more="flight-search"]')
  await expect(async () => {
    await flightSearch.locator("summary").click()
    await expect(flightSearch).toHaveAttribute("open", /.*/, {
      timeout: 2000
    })
  }).toPass()
}

test.describe("race page map loads on demand", () => {
  test("makes no Mapbox request, script or stylesheet before a map is opened", async ({
    page
  }) => {
    const mapboxRequests = trackMapboxRequests(page)
    await openRacePage(page)

    // The travel map is on the page, waiting inside its closed disclosure.
    const flightSearch = page.locator('details[data-more="flight-search"]')
    await expect(flightSearch).toHaveCount(1)
    await expect(flightSearch).not.toHaveAttribute("open", /.*/)
    const holder = page.locator("[data-travel-map]")
    await expect(holder).toHaveCount(1)
    await expect(holder).toHaveAttribute("data-travel-map", "idle")

    // Give anything scheduled after hydration time to fire.
    await page.waitForTimeout(2000)

    expect(mapboxRequests, "requests to mapbox.com").toEqual([])
    expect(await hasMapboxStyles(page)).toBe(false)
    await expect(page.locator(".mapboxgl-map, .mapboxgl-canvas")).toHaveCount(0)
    await expect(holder).toHaveAttribute("data-travel-map", "idle")
  })

  test("opening the airport map shows the static locator and still no Mapbox", async ({
    page
  }) => {
    const mapboxRequests = trackMapboxRequests(page)
    await openRacePage(page)

    const disclosure = page.locator('details[data-more$="-airport-map"]')
    await expect(disclosure).toHaveCount(1)
    await disclosure.locator("summary").click()
    await expect(disclosure).toHaveAttribute("open", /.*/)
    await expect(disclosure.locator(".airport-locator")).toBeVisible()
    await expect(
      disclosure.getByRole("img", { name: /^Airports for / })
    ).toBeVisible()

    await page.waitForTimeout(1000)
    expect(mapboxRequests, "requests to mapbox.com").toEqual([])
    expect(await hasMapboxStyles(page)).toBe(false)
  })

  test("opening the flight search mounts the travel map once, cleanly", async ({
    page
  }) => {
    const mapboxRequests = trackMapboxRequests(page)
    await openRacePage(page)

    const flightSearch = page.locator('details[data-more="flight-search"]')
    const holder = page.locator("[data-travel-map]")
    await expect(holder).toHaveAttribute("data-travel-map", "idle")

    await openFlightSearch(page)
    await expect(flightSearch).toHaveAttribute("open", /.*/)

    // The map chunk, with its stylesheet, is requested only now.
    await expect(holder).toHaveAttribute("data-travel-map", "mounted")
    await expect.poll(() => hasMapboxStyles(page)).toBe(true)
    await expect(page.locator("[data-travel-map]")).toHaveCount(1)

    // CI has a placeholder token, so no tiles or events are requested; with a
    // real token, telemetry stays off. The console guard fails the test on
    // any page or console error from the mount.
    await page.waitForTimeout(1000)
    expect(
      mapboxRequests.filter(url => /events\.mapbox\./i.test(url)),
      "telemetry requests"
    ).toEqual([])

    // Closing and reopening does not mount a second map.
    await flightSearch.locator("summary").click()
    await flightSearch.locator("summary").click()
    await expect(page.locator("[data-travel-map]")).toHaveCount(1)
  })

  test("leaves no default blue or emoji marker in the page", async ({
    page
  }) => {
    await openRacePage(page)
    await openFlightSearch(page)
    await expect(page.locator("[data-travel-map]")).toHaveAttribute(
      "data-travel-map",
      "mounted"
    )
    const html = await page.content()
    expect(html).not.toMatch(/3b82f6/i)
    expect(html).not.toContain("✈️")
    expect(html).not.toContain("🏁")
  })
})

type Offender = { tag: string; text: string; property: string; value: string }

/**
 * Elements that paint the Tailwind blue or a series red outside a button.
 * #e10600 and the MotoGP red #cc0000 belong to `bg-cta` buttons only.
 */
async function findOffColourPaint(page: Page): Promise<Offender[]> {
  return page.evaluate(() => {
    const colours = new Map([
      ["rgb(225, 6, 0)", "#e10600"],
      ["rgb(204, 0, 0)", "#cc0000"],
      ["rgb(59, 130, 246)", "#3b82f6"]
    ])
    const found: Offender[] = []
    for (const el of document.querySelectorAll("body *")) {
      // A primary button keeps its red.
      if (el.closest(".bg-cta")) continue
      const style = getComputedStyle(el)
      const paints: [string, string][] = [
        ["background-color", style.backgroundColor],
        ["color", style.color],
        ["fill", style.fill],
        ["stroke", style.stroke]
      ]
      for (const side of ["top", "right", "bottom", "left"]) {
        const width = parseFloat(style.getPropertyValue(`border-${side}-width`))
        if (width > 0) {
          paints.push([
            `border-${side}-color`,
            style.getPropertyValue(`border-${side}-color`)
          ])
        }
      }
      for (const [property, value] of paints) {
        if (colours.has(value)) {
          found.push({
            tag: el.tagName.toLowerCase(),
            text: (el.textContent ?? "").trim().slice(0, 40),
            property,
            value: colours.get(value)!
          })
        }
      }
    }
    return found
  })
}

test.describe("red stays on primary buttons", () => {
  for (const path of ["/series/f1", "/guides", "/about"]) {
    test(`${path} has no series-red badge, stripe or dot and no default blue`, async ({
      page
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 })
      const response = await page.goto(path, { waitUntil: "load" })
      expect(response?.ok()).toBeTruthy()
      await expect(page.locator("h1").first()).toBeVisible()

      expect(await findOffColourPaint(page)).toEqual([])
      const html = await page.content()
      expect(html).not.toMatch(/background-color:\s*#?(e10600|cc0000|3b82f6)/i)
    })
  }
})
