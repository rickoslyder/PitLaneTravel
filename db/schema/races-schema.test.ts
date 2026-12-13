import { describe, expect, it } from "vitest"
import { getTableConfig } from "drizzle-orm/pg-core"
import { racesTable } from "./races-schema"

describe("races schema keys", () => {
  const config = getTableConfig(racesTable)

  it("makes the slug unique under the production constraint name", () => {
    const slug = config.columns.find(c => c.name === "slug")
    expect(slug?.isUnique).toBe(true)
    expect(slug?.uniqueName).toBe("races_slug_key")
    expect(slug?.notNull).toBe(false)
  })

  it("indexes circuit and date without making them unique", () => {
    const idx = config.indexes.find(
      i => i.config.name === "races_circuit_id_date_idx"
    )
    expect(idx).toBeDefined()
    expect(idx?.config.unique).toBe(false)
    expect(idx?.config.columns.map(c => (c as { name: string }).name)).toEqual([
      "circuit_id",
      "date"
    ])
  })

  it("no longer declares a unique rule on circuit and date", () => {
    const uniqueOnCircuitDate = config.indexes.some(
      i =>
        i.config.unique &&
        i.config.columns.map(c => (c as { name: string }).name).join(",") ===
          "circuit_id,date"
    )
    expect(uniqueOnCircuitDate).toBe(false)
    expect(config.uniqueConstraints).toHaveLength(0)
  })

  it("keeps the per-season round index", () => {
    const idx = config.indexes.find(
      i => i.config.name === "races_series_season_round_active_idx"
    )
    expect(idx?.config.unique).toBe(true)
  })
})
