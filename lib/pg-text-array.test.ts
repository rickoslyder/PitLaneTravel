import { describe, expect, it } from "vitest"
import { createRequire } from "node:module"
import { drizzle } from "drizzle-orm/postgres-js"
import { asc, eq, getTableColumns } from "drizzle-orm"
import { circuitsTable } from "@/db/schema/circuits-schema"
import { grandstandsTable } from "@/db/schema/grandstands-schema"
import { decodePgTextArray, pgTextArray } from "@/lib/pg-text-array"

/**
 * Reproduces the Vercel build failure in getCircuitsWithGrandstandsAction:
 *   TypeError: Cannot read properties of undefined (reading 'map')
 *     at PgArray.mapFromDriverValue
 * Drizzle's row mapper passes a driver value of undefined to the column
 * decoder, and the array decoder calls value.map().
 */
const mapResultRow = createRequire(import.meta.url)(
  "../node_modules/drizzle-orm/utils.js"
).mapResultRow as (fields: unknown, row: unknown[], joins: unknown) => unknown

const db = drizzle({ options: { parsers: {}, serializers: {} } } as never)

function fieldsOf(query: unknown) {
  const fields = (query as { config: { fields: Record<string, unknown> } })
    .config.fields
  const order: { path: string[]; field: unknown }[] = []
  const walk = (obj: Record<string, unknown>, prefix: string[]) => {
    for (const [name, field] of Object.entries(obj)) {
      const f = field as Record<symbol, unknown> & { decoder?: unknown }
      const isColumn =
        typeof (f as { mapFromDriverValue?: unknown }).mapFromDriverValue ===
        "function"
      if (isColumn || "decoder" in f) {
        order.push({ path: [...prefix, name], field })
      } else {
        walk(field as Record<string, unknown>, [...prefix, name])
      }
    }
  }
  walk(fields, [])
  return order
}

function joinedRow(pros: unknown): unknown[] {
  const circuit = [
    "c1",
    "Silverstone Circuit",
    "Silverstone",
    "United Kingdom",
    "52.07",
    "-1.01",
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    new Date(0),
    new Date(0)
  ]
  const grandstand = [
    "g1",
    "c1",
    "Club",
    "club",
    null,
    5,
    true,
    true,
    "premium",
    null,
    "GBP",
    null,
    pros,
    "{Premium pricing}",
    "{Club corner}",
    null,
    null,
    new Date(0),
    new Date(0)
  ]
  return [...circuit, ...grandstand]
}

type Mapped = {
  grandstand: { pros: string[] | null; cons: string[] | null; name: string }
}

describe("grandstand array columns and undefined driver values", () => {
  const joined = db
    .select({ circuit: circuitsTable, grandstand: grandstandsTable })
    .from(grandstandsTable)
    .innerJoin(circuitsTable, eq(grandstandsTable.circuitId, circuitsTable.id))
    .orderBy(asc(circuitsTable.name))

  it("reproduces the failure: selecting the array columns directly throws", () => {
    expect(() =>
      mapResultRow(fieldsOf(joined), joinedRow(undefined), undefined)
    ).toThrow("Cannot read properties of undefined (reading 'map')")
  })

  it("still maps normal arrays and SQL NULL when selected directly", () => {
    const row = mapResultRow(
      fieldsOf(joined),
      joinedRow("{Club,Podium}"),
      undefined
    ) as Mapped
    expect(row.grandstand.pros).toEqual(["Club", "Podium"])
    const nullRow = mapResultRow(
      fieldsOf(joined),
      joinedRow(null),
      undefined
    ) as Mapped
    expect(nullRow.grandstand.pros).toBeNull()
  })

  const fixedColumns = {
    ...getTableColumns(grandstandsTable),
    pros: pgTextArray(grandstandsTable.pros),
    cons: pgTextArray(grandstandsTable.cons),
    viewsOf: pgTextArray(grandstandsTable.viewsOf)
  }
  const fixed = db
    .select({ circuit: circuitsTable, grandstand: fixedColumns })
    .from(grandstandsTable)
    .innerJoin(circuitsTable, eq(grandstandsTable.circuitId, circuitsTable.id))
    .orderBy(asc(circuitsTable.name))

  it("reads the array columns as text in SQL", () => {
    const text = fixed.toSQL().sql
    expect(text).toContain('"grandstands"."pros"::text')
    expect(text).toContain('"grandstands"."cons"::text')
    expect(text).toContain('"grandstands"."views_of"::text')
  })

  it("does not throw when the driver value is undefined, and returns null", () => {
    const row = mapResultRow(
      fieldsOf(fixed),
      joinedRow(undefined),
      undefined
    ) as Mapped
    expect(row.grandstand.pros).toBeNull()
    expect(row.grandstand.name).toBe("Club")
  })

  it("decodes the text form the same way Drizzle decodes arrays", () => {
    const row = mapResultRow(
      fieldsOf(fixed),
      joinedRow(
        '{"Covered (a big plus in British weather)","Overtaking, podium"}'
      ),
      undefined
    ) as Mapped
    expect(row.grandstand.pros).toEqual([
      "Covered (a big plus in British weather)",
      "Overtaking, podium"
    ])
    expect(row.grandstand.cons).toEqual(["Premium pricing"])
    const nullRow = mapResultRow(
      fieldsOf(fixed),
      joinedRow(null),
      undefined
    ) as Mapped
    expect(nullRow.grandstand.pros).toBeNull()
  })
})

describe("decodePgTextArray", () => {
  it("handles empty arrays, quotes, escapes and NULL elements", () => {
    expect(decodePgTextArray("{a,NULL}")).toEqual(["a", "NULL"])
    expect(decodePgTextArray(null)).toBeNull()
    expect(decodePgTextArray(undefined)).toBeNull()
    expect(decodePgTextArray(["x"])).toEqual(["x"])
  })
})
