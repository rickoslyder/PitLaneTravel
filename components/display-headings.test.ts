import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
vi.mock("next/font/local", () => ({
  default: () => ({
    variable: "font-race-display-var",
    className: "",
    style: {}
  })
}))

import { DisplayHeadings } from "@/components/display-headings"

const read = (file: string) =>
  readFileSync(path.join(process.cwd(), file), "utf8")

describe("display headings", () => {
  it("wraps its children without adding a box or changing them", () => {
    const markup = renderToStaticMarkup(
      createElement(DisplayHeadings, null, createElement("h1", null, "Title"))
    )
    expect(markup).toContain("display-headings")
    expect(markup).toContain("contents")
    expect(markup).toContain("<h1>Title</h1>")
  })

  it("sets Archivo, 88% width and weight 700 on H1 and H2 only", () => {
    const css = read("styles/display-headings.css")
    const block = css.slice(css.lastIndexOf(".display-headings"))
    expect(block).toContain(":is(h1, h2)")
    expect(block).not.toMatch(/:is\([^)]*h3/)
    expect(block).toContain("var(--font-race-display)")
    expect(block).toContain("font-stretch: 88%;")
    expect(block).toContain("font-weight: 700;")
    // Same stack as .rg-h1 and .rg-h2 on the homepage and race guide.
    expect(read("styles/race-guide.css")).toContain(
      'var(--font-race-display), "Archivo Fallback", ui-sans-serif, system-ui,'
    )
    // Small and screen reader only H2s are left alone.
    for (const skipped of [".text-lg", ".text-base", ".sr-only", ".rg-h3"]) {
      expect(block).toContain(skipped)
    }
    // It sets no size, line height or letter spacing.
    expect(block).not.toMatch(/font-size|line-height|letter-spacing/)
  })

  it("covers the races list, race pages, circuit pages and guides", () => {
    for (const file of [
      "app/races/page.tsx",
      "app/circuits/[slug]/page.tsx",
      "app/(marketing)/guides/[slug]/page.tsx",
      "app/(marketing)/guides/[slug]/[subpage]/page.tsx"
    ]) {
      const source = read(file)
      expect(source, file).toContain(
        'import { DisplayHeadings } from "@/components/display-headings"'
      )
      expect(source, file).toContain("<DisplayHeadings>")
    }
    // Race pages already load the font variable in their layout.
    const race = read("app/races/[id]/page.tsx")
    expect(race).toContain('import "@/styles/display-headings.css"')
    expect(race).toContain('className="display-headings w-full"')
    expect(read("app/races/[id]/layout.tsx")).toContain(
      "raceDisplayFont.variable"
    )
  })

  it("leaves other templates on Inter", () => {
    for (const file of [
      "app/races/compare/page.tsx",
      "app/races/map/page.tsx",
      "app/circuits/page.tsx",
      "app/circuits/[slug]/grandstands/page.tsx",
      "app/races/layout.tsx",
      "app/circuits/layout.tsx"
    ]) {
      expect(read(file), file).not.toContain("display-headings")
      expect(read(file), file).not.toContain("DisplayHeadings")
    }
  })

  it("does not edit the race card or circuit hub components", () => {
    // Those files belong to a separate change; the heading face comes from CSS.
    for (const file of [
      "components/races/HeroSection.tsx",
      "components/circuits/circuit-hub-view.tsx",
      "components/circuits/circuit-hub-parts.tsx"
    ]) {
      expect(read(file), file).not.toContain("display-headings")
    }
  })
})
