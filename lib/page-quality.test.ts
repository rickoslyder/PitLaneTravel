import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

import { loadPageScorecard } from "@/lib/page-quality"
import { latestDeltaKey, parsePageScorecard } from "@/lib/page-quality-schema"

const ROOT = process.cwd()
const DATA_PATH = path.join(ROOT, "data/generated/page-scorecard.json")
const PAGE_PATH = path.join(ROOT, "app/admin/page-quality/page.tsx")
const LAYOUT_PATH = path.join(ROOT, "app/admin/layout.tsx")
const SIDEBAR_PATH = path.join(ROOT, "app/admin/_components/admin-sidebar.tsx")
const LOADER_PATH = path.join(ROOT, "lib/page-quality.ts")

const read = (file: string) => readFileSync(file, "utf8")
const rawData = () => JSON.parse(read(DATA_PATH)) as Record<string, unknown>

describe("page scorecard loader", () => {
  it("parses the committed JSON into typed data", () => {
    const result = loadPageScorecard()
    expect(result.isSuccess).toBe(true)
    if (!result.isSuccess) return

    const { data } = result
    expect(data.pages.length).toBe(data.totals.rows)
    expect(data.totals.filled + data.totals.thin).toBe(data.totals.rows)
    expect(["FILLED", "IN_PROGRESS", "THIN"]).toContain(data.pages[0][4])
    expect(Number.isNaN(Date.parse(data.generated_at))).toBe(false)
    expect(latestDeltaKey(data.deltas)).toBe(
      Object.keys(data.deltas).sort().at(-1)
    )
  })

  it("fails clearly instead of throwing when required fields are missing", () => {
    const broken = rawData()
    delete broken.totals
    const result = loadPageScorecard(broken)
    expect(result.isSuccess).toBe(false)
    if (!result.isSuccess) expect(result.message).toMatch(/malformed at totals/)
  })

  it("fails clearly on wrong types and bad page rows", () => {
    const wrongType = rawData()
    wrongType.totals = {
      ...(wrongType.totals as object),
      filled: "many"
    }
    const typed = loadPageScorecard(wrongType)
    expect(typed.isSuccess).toBe(false)
    if (!typed.isSuccess) expect(typed.message).toMatch(/totals\.filled/)

    const badRow = rawData()
    badRow.pages = [["/x", "race", "race-upcoming", "P1", "DONE", [], 1, 1, []]]
    expect(loadPageScorecard(badRow).isSuccess).toBe(false)

    const shortRow = rawData()
    shortRow.pages = [["/x"]]
    expect(loadPageScorecard(shortRow).isSuccess).toBe(false)
  })

  it("handles non-object input and an invalid timestamp without throwing", () => {
    expect(parsePageScorecard(null).isSuccess).toBe(false)
    expect(parsePageScorecard("nope").isSuccess).toBe(false)
    expect(parsePageScorecard(undefined).isSuccess).toBe(false)
    const badDate = { ...rawData(), generated_at: "not a date" }
    expect(parsePageScorecard(badDate).isSuccess).toBe(false)
  })
})

describe("page quality admin gate", () => {
  it("lives under app/admin so the admin layout gate covers it", () => {
    expect(PAGE_PATH.startsWith(path.join(ROOT, "app/admin") + path.sep)).toBe(
      true
    )
    expect(existsSync(PAGE_PATH)).toBe(true)
  })

  it("is gated by the admin layout, which redirects non-admins", () => {
    const layout = read(LAYOUT_PATH)
    expect(layout).toMatch(/getAuthedUserId\(\)/)
    expect(layout).toMatch(/\.isAdmin/)
    expect(layout).toMatch(/redirect\("\/"\)/)
  })

  it("is protected by the /admin middleware matcher", () => {
    const middleware = read(path.join(ROOT, "middleware.ts"))
    expect(middleware).toMatch(/\/admin\(\.\*\)/)
  })

  it("loads data server-side only, with no db, api route, action or env access", () => {
    const loader = read(LOADER_PATH)
    const page = read(PAGE_PATH)
    expect(loader).toMatch(/^import "server-only"/)
    expect(page).not.toMatch(/"use client"/)
    for (const source of [loader, page]) {
      expect(source).not.toMatch(/process\.env/)
      expect(source).not.toMatch(/@\/db\//)
      expect(source).not.toMatch(/"use server"/)
    }
    expect(existsSync(path.join(ROOT, "app/api/admin/page-quality"))).toBe(
      false
    )
  })

  it("is linked in the sidebar next to Coverage", () => {
    const sidebar = read(SIDEBAR_PATH)
    expect(sidebar).toMatch(/title:\s*["']Page Quality["']/)
    expect(sidebar).toMatch(/href:\s*["']\/admin\/page-quality["']/)
    expect(sidebar.indexOf("/admin/page-quality")).toBeGreaterThan(
      sidebar.indexOf("/admin/coverage")
    )
    expect(sidebar.indexOf("/admin/page-quality")).toBeLessThan(
      sidebar.indexOf("/admin/championships")
    )
  })
})

describe("committed page scorecard data hygiene", () => {
  const FORBIDDEN: Array<[string, RegExp]> = [
    ["scout", /scout/i],
    ["grawk", /grawk/i],
    ["writer", /writer/i],
    ["grok", /grok/i],
    ["t3", /t3/i],
    ["claude", /claude/i],
    ["sonnet", /sonnet/i],
    ["studio", /studio/i],
    ["deepseek", /deepseek/i],
    ["glm", /glm/i],
    ["opencode", /opencode/i],
    ["/workspace", /\/workspace/i],
    ["/home/", /\/home\//i],
    ["audit id", /\bAD\d+\b/i],
    ["Engineering Lead", /engineering lead/i],
    ["Pit Lane Lead", /pit lane lead/i]
  ]

  it.each(FORBIDDEN)("contains no %s reference", (_name, pattern) => {
    expect(read(DATA_PATH)).not.toMatch(pattern)
  })
})

describe("page quality page render", () => {
  it("renders the headline, last-updated stamp and tracked-page table from the file", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server")
    const { createElement } = await import("react")
    const { default: PageQualityPage } = await import(
      "@/app/admin/page-quality/page"
    )
    const result = loadPageScorecard()
    if (!result.isSuccess) throw new Error(result.message)

    const html = renderToStaticMarkup(createElement(PageQualityPage))
    expect(html).toContain("Page Quality")
    expect(html).toContain("Last updated")
    expect(html).toContain(result.data.generated_at)
    expect(html).toContain(
      `${result.data.totals.filled} of ${result.data.totals.rows}`
    )
    expect(html).toContain("Next 10 pages to fill")
    expect(html).toContain(
      `Showing ${result.data.pages.length} of ${result.data.pages.length} pages`
    )
  })
})
