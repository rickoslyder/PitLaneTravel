import { readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const ADMIN_DIR = __dirname

function routeFiles(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) return routeFiles(full)
    return /^(page|layout|route|template)\.(ts|tsx)$/.test(name) ? [full] : []
  })
}

describe("/admin is never prerendered", () => {
  const layout = readFileSync(path.join(ADMIN_DIR, "layout.tsx"), "utf8")

  it("marks the whole admin tree dynamic from its layout", () => {
    expect(layout).toMatch(/^export const dynamic = "force-dynamic"$/m)
  })

  it('keeps the layout out of "use server", which cannot carry segment config', () => {
    expect(layout).not.toMatch(/^\s*["']use server["']/m)
  })

  it("has no admin route that opts back into static rendering", () => {
    const files = routeFiles(ADMIN_DIR)
    expect(files.length).toBeGreaterThan(15)
    for (const file of files) {
      const source = readFileSync(file, "utf8")
      const name = path.relative(ADMIN_DIR, file)
      expect(source, name).not.toMatch(
        /export\s+(async\s+)?function\s+generateStaticParams/
      )
      expect(source, name).not.toMatch(/export\s+const\s+generateStaticParams/)
      expect(source, name).not.toMatch(
        /dynamic\s*=\s*["'](force-static|error)["']/
      )
      expect(source, name).not.toMatch(/export\s+const\s+revalidate\s*=/)
    }
  })
})
