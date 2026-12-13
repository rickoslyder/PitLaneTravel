import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
  FAN_REPORT_LABEL,
  FanReportBlock
} from "@/components/fan-reports/fan-report-block"

function read(relativePath: string): string {
  return readFileSync(path.join(process.cwd(), relativePath), "utf8")
}

describe("FanReportBlock", () => {
  it("always shows the Fan reports label and the not-official note", () => {
    const html = renderToStaticMarkup(
      createElement(FanReportBlock, null, createElement("p", null, "Tip"))
    )
    expect(FAN_REPORT_LABEL).toBe("Fan reports")
    expect(html).toContain("Fan reports</span>")
    expect(html).toContain("Not official guidance</span>")
    expect(html).toContain("It isn&#x27;t official guidance.")
    expect(html).toContain("border-dashed")
    expect(html).toContain("<p>Tip</p>")
    expect(html).not.toContain("sr-only")
  })

  it("supports a section with its own heading and a compact variant", () => {
    const section = renderToStaticMarkup(
      createElement(
        FanReportBlock,
        { as: "section", labelledBy: "x" },
        createElement("h2", { id: "x" }, "Fans say")
      )
    )
    expect(section).toMatch(/^<section[^>]*aria-labelledby="x"/)
    const compact = renderToStaticMarkup(
      createElement(FanReportBlock, { compact: true, note: null }, "Line")
    )
    expect(compact).toContain("Fan reports</span>")
    expect(compact).not.toContain("For times, prices and rules")
  })

  it("is used wherever fan tips or fan reports render", () => {
    for (const file of [
      "components/races/fan-tips/fan-tips-section.tsx",
      "components/circuits/circuit-hub-view.tsx",
      "components/grandstands/circuit-fans-say.tsx",
      "components/guides/race-hub-subpage-view.tsx",
      "components/guides/guide-fan-reports.tsx"
    ]) {
      expect(read(file), file).toContain("<FanReportBlock")
    }
  })
})

describe("FanReportBlock order", () => {
  it("puts the heading under the pills and the standard line under the heading", () => {
    const html = renderToStaticMarkup(
      createElement(FanReportBlock, {
        heading: createElement("h2", null, "What fans say")
      })
    )
    const pills = html.indexOf("Fan reports</span>")
    const heading = html.indexOf("<h2>What fans say</h2>")
    const line = html.indexOf("What fans told other fans")
    expect(pills).toBeGreaterThan(-1)
    expect(heading).toBeGreaterThan(pills)
    expect(line).toBeGreaterThan(heading)
  })
})
