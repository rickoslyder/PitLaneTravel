import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const read = (file: string) =>
  readFileSync(path.join(process.cwd(), file), "utf8")

describe("brand text token", () => {
  it("is copper-700 on light and copper-300 on dark", () => {
    const globals = read("app/globals.css")
    const dark = globals.slice(globals.indexOf(".dark {"))
    expect(globals.slice(0, globals.indexOf(".dark {"))).toContain(
      "--brand-text: #8b5a2e"
    )
    expect(dark).toContain("--brand-text: #d9a273")
    expect(read("tailwind.config.ts")).toContain('text: "var(--brand-text)"')
  })

  it("is what copper text uses", () => {
    expect(read("components/fan-reports/fan-report-block.tsx")).toContain(
      "text-brand-text"
    )
    expect(read("components/races/where-to-sit.tsx")).toContain(
      "group-hover:text-brand-text"
    )
  })
})
