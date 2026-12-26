import { readFileSync, readdirSync, statSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

/**
 * Scoped dead-export check for the companion layer (Botstack A8).
 *
 * A repo-wide `knip` run would flag many exports that predate this layer and
 * would add a dependency, so this check stays inside the companion files: every
 * runtime export in `lib/companion` and `data/companion` must be named in at
 * least one other source file or test in the repo.
 */

const root = process.cwd()
const SEARCH_ROOTS = [
  "lib",
  "data",
  "app",
  "actions",
  "components",
  "scripts",
  "tests"
]
const OWN_DIRS = [path.join("lib", "companion"), path.join("data", "companion")]

function walk(dir: string, found: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) walk(full, found)
    else if (/\.(ts|tsx)$/.test(name)) found.push(full)
  }
  return found
}

const EXPORT_PATTERN =
  /^export\s+(?:async\s+)?(?:const|function|class|enum)\s+([A-Za-z_$][\w$]*)/gm

describe("companion layer exports", () => {
  const allFiles = SEARCH_ROOTS.flatMap(dir => walk(path.join(root, dir)))
  const sources = new Map(
    allFiles.map(file => [file, readFileSync(file, "utf8")])
  )
  const ownFiles = OWN_DIRS.flatMap(dir => walk(path.join(root, dir))).filter(
    file => !/\.test\.ts$/.test(file)
  )

  it("has files to check", () => {
    expect(ownFiles.length).toBeGreaterThan(10)
  })

  it("has no export that nothing else names", () => {
    const orphans: string[] = []
    for (const file of ownFiles) {
      const text = sources.get(file) ?? readFileSync(file, "utf8")
      for (const match of text.matchAll(EXPORT_PATTERN)) {
        const name = match[1]
        const word = new RegExp(`\\b${name.replace(/\$/g, "\\$")}\\b`)
        const used = [...sources].some(
          ([other, otherText]) => other !== file && word.test(otherText)
        )
        if (!used) orphans.push(`${path.relative(root, file)}: ${name}`)
      }
    }
    expect(orphans).toEqual([])
  })
})
