import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const root = process.cwd()

describe("PLT-009 smoke locator and anonymous-boundary source contract", () => {
  it("uses exact accessible headings that exist in the tested routes", () => {
    const smoke = readFileSync(
      path.join(root, "tests/e2e/smoke.spec.ts"),
      "utf8"
    )
    const racesPage = readFileSync(
      path.join(root, "components/races/RacesPage.tsx"),
      "utf8"
    )
    const hero = readFileSync(
      path.join(root, "components/races/HeroSection.tsx"),
      "utf8"
    )
    const upcoming = readFileSync(
      path.join(root, "components/home/upcoming-races.tsx"),
      "utf8"
    )
    const grandstands = readFileSync(
      path.join(root, "app/circuits/grandstands/page.tsx"),
      "utf8"
    )
    const compare = readFileSync(
      path.join(root, "app/races/compare/page.tsx"),
      "utf8"
    )

    expect(hero).toMatch(/>\s*Motorsport Race Calendar\s*</)
    expect(racesPage).not.toMatch(/>Race Calendar</)
    expect(upcoming).toMatch(/title="Upcoming races"/)
    expect(grandstands).toMatch(/title="Grandstand Guides"/)
    expect(compare).toMatch(/title="Compare Race Weekends"/)

    expect(smoke).toMatch(
      /getByRole\(\s*["']heading["']\s*,\s*\{\s*name:\s*["']Motorsport Race Calendar["']\s*,\s*exact:\s*true/
    )
    expect(smoke).toMatch(
      /getByRole\(\s*["']heading["']\s*,\s*\{\s*name:\s*["']Upcoming races["']\s*,\s*exact:\s*true/
    )
    expect(smoke).toMatch(
      /getByRole\(\s*["']heading["']\s*,\s*\{\s*name:\s*["']Grandstand Guides["']\s*,\s*exact:\s*true/
    )
    expect(smoke).toMatch(
      /getByRole\(\s*["']heading["']\s*,\s*\{\s*name:\s*["']Compare Race Weekends["']\s*,\s*exact:\s*true/
    )
    expect(smoke).not.toMatch(
      /getByRole\(\s*["']heading["']\s*,\s*\{\s*name:\s*["']Race Calendar["']\s*\}/
    )
    expect(smoke).not.toMatch(/getByText\(\s*["']Race Calendar["']/)
  })

  it("asserts the anonymous /trips 307 without loading Clerk UI or mocking routes", () => {
    const smoke = readFileSync(
      path.join(root, "tests/e2e/smoke.spec.ts"),
      "utf8"
    )
    expect(smoke).toMatch(/maxRedirects\s*:\s*0/)
    expect(smoke).toMatch(/toBe\(307\)/)
    expect(smoke).toMatch(/redirect_url/)
    expect(smoke).toMatch(/Your Trips/)
    expect(smoke).not.toMatch(/page\.goto\(\s*["']\/trips["']/)
    expect(smoke).not.toMatch(/page\.route\(\s*["']\/trips/)
    expect(smoke).not.toMatch(/page\.route\(\s*["']\/login/)
    expect(smoke).not.toMatch(/userId\s*[:=]\s*["']user_/)
    expect(smoke).not.toMatch(/storageState:\s*\{[^}]*cookies:[^}]*__session/)
  })

  it("does not add a production auth bypass or unintended Playwright cases", () => {
    const middleware = readFileSync(path.join(root, "middleware.ts"), "utf8")
    const playwright = readFileSync(
      path.join(root, "playwright.config.ts"),
      "utf8"
    )
    const smoke = readFileSync(
      path.join(root, "tests/e2e/smoke.spec.ts"),
      "utf8"
    )

    expect(middleware).toMatch(/clerkMiddleware\s*\(/)
    expect(middleware).toMatch(/await auth\(\)/)
    expect(middleware).not.toMatch(/process\.env\.(NODE_ENV|VERCEL_ENV|CI)\b/)
    expect(middleware).not.toMatch(/PLAYWRIGHT/)
    expect(playwright).toMatch(
      /testMatch:\s*\[\s*["']smoke\.spec\.ts["']\s*,\s*["']catalogue-matrix\.spec\.ts["']\s*,\s*["']admin-coverage\.spec\.ts["']\s*,\s*["']public-coverage\.spec\.ts["']\s*,\s*["']analytics-consent\.spec\.ts["']\s*,\s*["']typed-analytics\.spec\.ts["']\s*,\s*["']fan-tips\.spec\.ts["']\s*,\s*["']race-hero-cta\.spec\.ts["']\s*,\s*["']accessibility\.spec\.ts["']\s*,\s*["']race-hub-subpages\.spec\.ts["']\s*,\s*["']content-hygiene\.spec\.ts["']\s*,\s*["']guide-maps\.spec\.ts["']\s*,\s*["']newsletter-acceptance\.spec\.ts["']\s*,\s*["']photo-attribution\.spec\.ts["']\s*\]/
    )
    expect(playwright).toMatch(/retries:\s*0/)
    expect(smoke.match(/test\(/g)?.length).toBe(20)
    expect(smoke).toMatch(/\/sitemap\.xml/)
    expect(smoke).toMatch(/tab=info/)
    expect(smoke).toMatch(/On this page/)
    expect(smoke).toMatch(/page\.goto\(\s*["']\/guides["']\s*\)/)
    expect(smoke).toMatch(
      /page\.goto\(\s*["']\/guides\/which-race-first-2027["']\s*\)/
    )
    expect(smoke).not.toMatch(/\.(only|skip|fixme|force)\(/)
  })

  it("emits race-detail analytics from a client effect without identity or item PII", () => {
    const source = readFileSync(
      path.join(root, "components/races/RaceDetailsPage.tsx"),
      "utf8"
    )

    expect(source).toMatch(/captureAnalyticsEvent\s*\(/)
    expect(source).toMatch(/event:\s*["']race viewed["']/)
    expect(source).not.toMatch(/sendGTMEvent\s*\(/)
    expect(source).not.toMatch(/view_item/)
    expect(source).not.toMatch(/x_fb_cd_content_ids/)
    expect(source).not.toMatch(/item_name:\s*race\.name/)
    expect(source).toMatch(
      /useEffect\(\s*\(\)\s*=>\s*\{[\s\S]*captureAnalyticsEvent\(\{\s*event:\s*["']race viewed["']\s*(?:,\s*\.\.\.raceAnalyticsContext\(race\)\s*)?\}\)/
    )
    expect(source).not.toMatch(/typeof\s+window/)
    expect(source).not.toMatch(
      /process\.env\.(NODE_ENV|VERCEL_ENV|CI|PLAYWRIGHT)\b/
    )

    const renderBody = source.replace(
      /useEffect\(\s*\(\)\s*=>\s*\{[\s\S]*?\}\s*,\s*\[[^\]]*\]\s*\)/g,
      ""
    )
    expect(renderBody).not.toMatch(/captureAnalyticsEvent\s*\(/)
    expect(renderBody).not.toMatch(/sendGTMEvent\s*\(/)
  })
})
