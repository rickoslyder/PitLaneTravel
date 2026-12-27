import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

/**
 * A guide says what is not published in one way: "Not listed yet" or "Not
 * announced yet", with the date it was checked. It never says TBC, "to be
 * confirmed" or "coming soon".
 */
const OFF_SCRIPT = [/\bTBC\b/i, /\bTBD\b/i, /to be confirmed/i, /coming soon/i]

const ROOTS = ["content/guides", "content/race-hub-subpages", "data/guides"]
const FILES = [
  ...ROOTS.flatMap(root =>
    readdirSync(path.join(process.cwd(), root))
      .filter(name => /\.(mdx?|ts)$/.test(name) && !/\.test\.ts$/.test(name))
      .map(name => path.join(root, name))
  ),
  "components/guides/guide-figures.tsx",
  "lib/guides.ts"
]

describe("house wording for what is not published yet", () => {
  it("reads every guide, sub-page and guide data file", () => {
    expect(FILES.length).toBeGreaterThan(30)
  })

  it.each(FILES)("%s never says TBC, to be confirmed or coming soon", file => {
    const source = readFileSync(path.join(process.cwd(), file), "utf8")
    for (const pattern of OFF_SCRIPT) {
      expect(source, `${file}: ${pattern}`).not.toMatch(pattern)
    }
  })

  it.each([
    [
      "content/guides/abu-dhabi-grand-prix-travel-guide.mdx",
      "December 15, 2026"
    ],
    ["content/guides/f1-which-day-to-go.mdx", "December 20, 2026"],
    [
      "content/guides/6-hours-of-spa-2027-tickets-planner.mdx",
      "December 15, 2026"
    ]
  ])("%s dates the facts that were once marked TBC", (file, checked) => {
    const source = readFileSync(path.join(process.cwd(), file), "utf8")
    expect(source).toContain(checked)
  })

  it("writes an unknown with the date it was checked", () => {
    const spa = readFileSync(
      path.join(
        process.cwd(),
        "content/guides/6-hours-of-spa-2027-tickets-planner.mdx"
      ),
      "utf8"
    )
    expect(
      spa.match(/Not announced yet \(checked December 15, 2026\)/g)?.length
    ).toBeGreaterThanOrEqual(2)
  })
})
