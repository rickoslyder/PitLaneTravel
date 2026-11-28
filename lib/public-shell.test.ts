import { readFileSync, readdirSync, statSync, existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  accountNav,
  activePrimaryHref,
  legacyTravelTools,
  planTools,
  primaryNav
} from "@/lib/site-nav"
import { planToolTrail } from "@/lib/breadcrumbs"

const root = process.cwd()

function readSource(relativePath: string): string {
  return readFileSync(path.join(root, relativePath), "utf8")
}

function walk(dir: string): string[] {
  return readdirSync(path.join(root, dir)).flatMap(name => {
    const rel = path.join(dir, name)
    return statSync(path.join(root, rel)).isDirectory() ? walk(rel) : [rel]
  })
}

/** Every layout outside admin and the sign-in pages. */
const publicLayouts = walk("app").filter(
  file =>
    file.endsWith("layout.tsx") &&
    !file.startsWith(path.join("app", "admin")) &&
    !file.startsWith(path.join("app", "(auth)")) &&
    file !== path.join("app", "layout.tsx")
)

/** Top-level route segments whose layout must render the shell itself. */
const shellRoots = [
  "app/(marketing)/layout.tsx",
  "app/packages/layout.tsx",
  "app/series/layout.tsx",
  "app/circuits/layout.tsx",
  "app/races/layout.tsx",
  "app/plan/layout.tsx",
  "app/flights/layout.tsx",
  "app/hotels/layout.tsx",
  "app/transport/layout.tsx",
  "app/budget/layout.tsx",
  "app/trips/layout.tsx",
  "app/bookings/layout.tsx"
] as const

describe("one site shell", () => {
  it("renders the same header, main and footer from every top-level public layout", () => {
    for (const relativePath of shellRoots) {
      const source = readSource(relativePath)
      expect(
        source.includes("PublicShell") || source.includes("ToolLayout"),
        relativePath
      ).toBe(true)
    }
    expect(readSource("components/tool-layout.tsx")).toContain("<PublicShell")
    const shell = readSource("components/public-shell.tsx")
    expect(shell).toContain("overflow-x-clip")
    expect(shell).toContain("<Header")
    expect(shell).toContain("<SiteFooter")
    expect(shell).toContain('<main id="main-content"')
  })

  it("has no sidebar shell anywhere on public routes", () => {
    expect(existsSync(path.join(root, "components/sidebar"))).toBe(false)
    for (const relativePath of publicLayouts) {
      const source = readSource(relativePath)
      expect(source, relativePath).not.toContain("AppSidebar")
      expect(source, relativePath).not.toContain("SidebarProvider")
    }
    const publicSources = walk("app")
      .filter(file => /\.(ts|tsx)$/.test(file))
      .filter(file => !file.startsWith(path.join("app", "admin")))
      .filter(file => !/\.test\.tsx?$/.test(file))
    for (const file of publicSources) {
      expect(readSource(file), file).not.toContain("@/components/ui/sidebar")
    }
  })

  it("nests no second shell or <main> inside a route that already has one", () => {
    expect(readSource("app/races/compare/layout.tsx")).not.toContain(
      "PublicShell"
    )
    expect(readSource("app/races/[id]/layout.tsx")).not.toContain("PublicShell")
    expect(readSource("app/races/not-found.tsx")).not.toContain("PublicShell")
    expect(readSource("app/races/not-found.tsx")).not.toContain("<main")
    expect(readSource("app/circuits/grandstands/page.tsx")).not.toContain(
      "<main"
    )
    expect(
      readSource("app/circuits/[slug]/grandstands/page.tsx")
    ).not.toContain("<main")
    expect(readSource("app/not-found.tsx")).toContain("PublicShell")
  })

  it("uses the agreed top nav and keeps signed-in links in the account menu", () => {
    expect(primaryNav.map(item => item.label)).toEqual([
      "Races",
      "Circuits",
      "Guides",
      "Plan",
      "About"
    ])
    const header = readSource("components/header.tsx")
    expect(header).toContain("primaryNav")
    expect(header).toContain('label="My Trips"')
    expect(header).toContain('href="/budget"')
    expect(header).not.toContain('href="/saved"')
    expect(header).not.toContain('href="/recent"')
    expect(accountNav.map(item => item.href)).toEqual([
      "/trips",
      "/budget",
      "/bookings"
    ])
  })

  it("files every tool under Plan for the nav highlight and breadcrumb", () => {
    expect(planTools.map(t => t.label)).toEqual([
      "Compare races",
      "Ticket on-sale tracker"
    ])
    for (const tool of [...legacyTravelTools, ...accountNav]) {
      expect(activePrimaryHref(tool.href), tool.href).toBe("/plan")
      expect(planToolTrail(tool.href).map(c => c.name)).toEqual([
        "Home",
        "Plan",
        tool.label
      ])
    }
    expect(activePrimaryHref("/races/canadian-grand-prix-2027")).toBe("/races")
    expect(activePrimaryHref("/circuits/monza/grandstands")).toBe("/circuits")
    expect(activePrimaryHref("/guides/abu-dhabi")).toBe("/guides")
    expect(activePrimaryHref("/")).toBe(null)
  })
})
