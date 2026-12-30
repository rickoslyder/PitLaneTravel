import { expect, test, type Locator, type Page } from "@playwright/test"

/** Public pages that show credited photographs without any seeded photo. */
const ROUTES = [
  "/",
  "/series",
  "/series/f1",
  "/circuits",
  "/series/nascar",
  "/about",
  "/transport",
  "/guides/24-hours-of-le-mans-2027-first-timer-guide"
]

const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844, touch: true },
  { name: "desktop", width: 1440, height: 900, touch: false }
] as const

const center = (target: Locator) =>
  target.evaluate(node =>
    node.scrollIntoView({ block: "center", inline: "center" })
  )

/** The panel is wholly on screen and its text reads against its background. */
async function expectReadablePanel(page: Page, panel: Locator) {
  await expect(panel).toBeVisible()
  const box = (await panel.boundingBox())!
  const viewport = page.viewportSize()!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height)
  const contrast = await panel.evaluate(node => {
    const canvas = document.createElement("canvas").getContext("2d")!
    const luminance = (color: string) => {
      canvas.clearRect(0, 0, 1, 1)
      canvas.fillStyle = color
      canvas.fillRect(0, 0, 1, 1)
      const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data]
        .slice(0, 3)
        .map(value => {
          const channel = value / 255
          return channel <= 0.03928
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4
        })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const style = getComputedStyle(node)
    const link = node.querySelector("a")
    const background = luminance(style.backgroundColor)
    return [style.color, link ? getComputedStyle(link).color : style.color].map(
      color => {
        const [high, low] = [luminance(color), background].sort((a, b) => b - a)
        return (high + 0.05) / (low + 0.05)
      }
    )
  })
  for (const ratio of contrast) expect(ratio).toBeGreaterThanOrEqual(4.5)
}

for (const viewport of VIEWPORTS) {
  for (const theme of ["light", "dark"] as const) {
    test.describe(`photo credit button, ${viewport.name} ${theme}`, () => {
      test.use({
        viewport: { width: viewport.width, height: viewport.height },
        hasTouch: viewport.touch,
        isMobile: viewport.touch,
        colorScheme: theme
      })

      for (const route of ROUTES) {
        test(route, async ({ page }) => {
          await page.addInitScript(value => {
            window.localStorage.setItem("theme", value)
          }, theme)
          const response = await page.goto(route)
          expect(response?.ok()).toBeTruthy()
          // The first-visit bar has its own layout checks in accessibility. It
          // is drawn by the client, so it also shows the page has hydrated.
          // Network idle is not used: some pages never reach it on CI.
          const bar = page.locator("[data-analytics-consent-bar]")
          await expect(bar).toBeVisible()
          await page
            .getByRole("button", { name: "Reject non-essential" })
            .click()
          await expect(bar).toBeHidden()

          // A button or a credit link inside a link is invalid and unusable.
          await expect(
            page.locator(
              "a [data-photo-attribution], button [data-photo-attribution], a a"
            )
          ).toHaveCount(0)

          // A map's credit is written on the page, never behind the button.
          await expect(
            page.locator(
              "[data-photo-attribution] [data-track-map-credit], [data-photo-attribution] [data-map-credit]"
            )
          ).toHaveCount(0)

          const buttons = page.locator(
            "[data-photo-attribution] > button:visible"
          )
          await expect(buttons.first()).toBeVisible()
          const count = await buttons.count()
          expect(count).toBeGreaterThan(0)

          // Each button is a 44px target that nothing else covers.
          for (let index = 0; index < count; index += 1) {
            const button = buttons.nth(index)
            await center(button)
            const covered = await button.evaluate(node => {
              const box = node.getBoundingClientRect()
              const x = box.left + box.width / 2
              const y = box.top + box.height / 2
              // Cards in a sideways strip may start off screen.
              if (x < 0 || x > window.innerWidth) return null
              const hit = document.elementFromPoint(x, y)
              return node.contains(hit) ? null : (hit?.outerHTML ?? "nothing")
            })
            expect(covered, `button ${index}`).toBeNull()
            const box = (await button.boundingBox())!
            expect(box.width).toBeGreaterThanOrEqual(44)
            expect(box.height).toBeGreaterThanOrEqual(44)
          }

          const button = buttons.first()
          const panel = page.locator(
            `[id="${await button.getAttribute("aria-controls")}"]`
          )
          const url = page.url()
          await center(button)
          await expect(panel).toBeHidden()

          const press = () => (viewport.touch ? button.tap() : button.click())
          await press()
          await expect(button).toHaveAttribute("aria-expanded", "true")
          await expectReadablePanel(page, panel)
          await expect(panel.locator("a").first()).toHaveAttribute(
            "href",
            /^https?:/
          )
          expect(page.url()).toBe(url)

          // The same button closes it again.
          await press()
          await expect(panel).toBeHidden()

          await press()
          await page.keyboard.press("Escape")
          await expect(panel).toBeHidden()

          await press()
          await expect(panel).toBeVisible()
          if (viewport.touch) await page.touchscreen.tap(2, 80)
          else await page.mouse.click(2, 80)
          await expect(panel).toBeHidden()

          if (!viewport.touch) {
            await button.hover()
            await expectReadablePanel(page, panel)
            await page.mouse.move(2, 80)
            await expect(panel).toBeHidden()

            // Keyboard: focus opens it, Tab reaches the links, Escape returns.
            await button.evaluate(node => (node as HTMLElement).blur())
            await page.keyboard.press("Shift+Tab")
            await page.keyboard.press("Tab")
            await button.focus()
            await expect(panel).toBeVisible()
            await page.keyboard.press("Tab")
            await expect(panel.locator("a").first()).toBeFocused()
            await page.keyboard.press("Escape")
            await expect(panel).toBeHidden()
            await expect(button).toBeFocused()
          }
        })
      }
    })
  }
}
