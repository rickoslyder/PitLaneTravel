import { readdirSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { CIRCUIT_PHOTOS, type CircuitPhoto } from "@/data/circuit-photos"

const moduleSlugs = readdirSync(path.join(__dirname, "circuit-photos"))
  .filter(name => name.endsWith(".ts") && name !== "types.ts")
  .map(name => name.slice(0, -".ts".length))

describe("circuit photo modules", () => {
  it("spreads every circuit module into the barrel, each in one block", () => {
    const blocks = CIRCUIT_PHOTOS.map(photo => photo.circuitSlug).filter(
      (slug, index, all) => slug !== all[index - 1]
    )
    expect([...blocks].sort()).toEqual([...moduleSlugs].sort())
  })

  it.each(moduleSlugs)("serves %s's records unchanged", async slug => {
    const records: readonly CircuitPhoto[] = (
      await import(`./circuit-photos/${slug}.ts`)
    ).default
    const served = CIRCUIT_PHOTOS.filter(photo => photo.circuitSlug === slug)
    expect(records.length).toBeGreaterThan(0)
    expect(served).toHaveLength(records.length)
    records.forEach((record, index) => expect(served[index]).toBe(record))
  })

  it("files each circuit slot once", () => {
    const keys = CIRCUIT_PHOTOS.map(p => `${p.circuitSlug}/${p.slot}`)
    expect(new Set(keys).size).toBe(keys.length)
  })
})
