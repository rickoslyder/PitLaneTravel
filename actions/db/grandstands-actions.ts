/*
<ai_context>
Server actions for grandstands (circuit seating-area guide). Public reads; admin writes.
</ai_context>
*/

"use server"

import { db } from "@/db/db"
import {
  InsertGrandstand,
  SelectGrandstand,
  grandstandsTable
} from "@/db/schema/grandstands-schema"
import { circuitsTable, SelectCircuit } from "@/db/schema"
import { ActionState } from "@/types"
import { asc, desc, eq, getTableColumns } from "drizzle-orm"
import { requireAdmin, AuthError } from "@/lib/auth"
import { rowsForParent } from "@/lib/build-query-cache"
import {
  cachedPublicRead,
  PUBLIC_CACHE_TAGS,
  revalidatePublicPaths,
  revalidatePublicTags
} from "@/lib/public-cache"
import { loaderFailure } from "@/lib/data-loader-error"
import { pgTextArray } from "@/lib/pg-text-array"
import {
  circuitsWithGrandstandsProblem,
  isCircuitsWithGrandstands,
  readConsistent
} from "@/lib/read-integrity"

/**
 * Every grandstand column, with the three text[] columns (pros, cons,
 * views_of) read as text and decoded here. See lib/pg-text-array.ts: decoding
 * them as arrays throws when the driver hands Drizzle an undefined value,
 * which has failed Vercel builds intermittently.
 */
const grandstandColumns = {
  ...getTableColumns(grandstandsTable),
  pros: pgTextArray(grandstandsTable.pros),
  cons: pgTextArray(grandstandsTable.cons),
  viewsOf: pgTextArray(grandstandsTable.viewsOf)
}

function revalidateGrandstandCaches() {
  revalidatePublicTags(PUBLIC_CACHE_TAGS.grandstands, PUBLIC_CACHE_TAGS.sitemap)
  revalidatePublicPaths("/sitemap.xml")
}

const loadCachedGrandstandsByCircuit = cachedPublicRead(
  async (circuitId: string) => {
    const select = () => db.select(grandstandColumns).from(grandstandsTable)
    return rowsForParent<SelectGrandstand>({
      key: "grandstands:all",
      parentId: circuitId,
      parentIdOf: row => row.circuitId,
      loadAll: () => select().orderBy(desc(grandstandsTable.viewRating)),
      loadOne: () =>
        select()
          .where(eq(grandstandsTable.circuitId, circuitId))
          .orderBy(desc(grandstandsTable.viewRating))
    })
  },
  ["public", "grandstands-by-circuit"],
  { tags: [PUBLIC_CACHE_TAGS.grandstands] }
)

/**
 * Circuits grouped with their stands. Two guards keep a wrong answer out of the
 * guide index and the sitemap (see lib/read-integrity.ts): the grouped result
 * is checked before it is cached, and a stored value is checked on the way
 * out. The key carries a version so a value stored by an earlier build under
 * the old key (the production build of ca21108b stored 72 circuits with one
 * empty stand each) is never read.
 */
const loadCachedCircuitsWithGrandstands = cachedPublicRead(
  (): Promise<CircuitWithGrandstands[]> =>
    readConsistent(
      "getCircuitsWithGrandstandsAction",
      async () => {
        const rows = await db
          .select({ circuit: circuitsTable, grandstand: grandstandColumns })
          .from(grandstandsTable)
          .innerJoin(
            circuitsTable,
            eq(grandstandsTable.circuitId, circuitsTable.id)
          )
          .orderBy(asc(circuitsTable.name))

        const byCircuit = new Map<string, CircuitWithGrandstands>()
        for (const { circuit, grandstand } of rows) {
          const existing = byCircuit.get(circuit.id)
          if (existing) {
            existing.grandstands.push(grandstand)
          } else {
            byCircuit.set(circuit.id, { ...circuit, grandstands: [grandstand] })
          }
        }

        return Array.from(byCircuit.values())
      },
      circuitsWithGrandstandsProblem
    ),
  ["public", "circuits-with-grandstands", "v2"],
  {
    tags: [PUBLIC_CACHE_TAGS.grandstands, PUBLIC_CACHE_TAGS.circuits],
    validate: isCircuitsWithGrandstands<CircuitWithGrandstands>
  }
)

export async function getGrandstandsByCircuitAction(
  circuitId: string
): Promise<ActionState<SelectGrandstand[]>> {
  try {
    const rows = await loadCachedGrandstandsByCircuit(circuitId)
    return {
      isSuccess: true,
      message: "Grandstands retrieved successfully",
      data: rows
    }
  } catch (error) {
    console.error("Error getting grandstands:", error)
    throw loaderFailure("getGrandstandsByCircuitAction", error)
  }
}

export interface CircuitWithGrandstands extends SelectCircuit {
  grandstands: SelectGrandstand[]
}

/** All circuits that have at least one grandstand documented, for the guide index. */
export async function getCircuitsWithGrandstandsAction(): Promise<
  ActionState<CircuitWithGrandstands[]>
> {
  try {
    const data = await loadCachedCircuitsWithGrandstands()

    return {
      isSuccess: true,
      message: "Circuits with grandstands retrieved successfully",
      data
    }
  } catch (error) {
    console.error("Error getting circuits with grandstands:", error)
    throw loaderFailure("getCircuitsWithGrandstandsAction", error)
  }
}

export async function createGrandstandAction(
  grandstand: InsertGrandstand
): Promise<ActionState<SelectGrandstand>> {
  try {
    await requireAdmin()
    const [row] = await db
      .insert(grandstandsTable)
      .values(grandstand)
      .returning()
    revalidateGrandstandCaches()
    return { isSuccess: true, message: "Grandstand created", data: row }
  } catch (error) {
    if (error instanceof AuthError) {
      return { isSuccess: false, message: error.message }
    }
    console.error("Error creating grandstand:", error)
    return { isSuccess: false, message: "Failed to create grandstand" }
  }
}

export async function updateGrandstandAction(
  id: string,
  data: Partial<InsertGrandstand>
): Promise<ActionState<SelectGrandstand>> {
  try {
    await requireAdmin()
    const [row] = await db
      .update(grandstandsTable)
      .set(data)
      .where(eq(grandstandsTable.id, id))
      .returning()
    if (!row) return { isSuccess: false, message: "Grandstand not found" }
    revalidateGrandstandCaches()
    return { isSuccess: true, message: "Grandstand updated", data: row }
  } catch (error) {
    if (error instanceof AuthError) {
      return { isSuccess: false, message: error.message }
    }
    console.error("Error updating grandstand:", error)
    return { isSuccess: false, message: "Failed to update grandstand" }
  }
}

export async function deleteGrandstandAction(
  id: string
): Promise<ActionState<void>> {
  try {
    await requireAdmin()
    await db.delete(grandstandsTable).where(eq(grandstandsTable.id, id))
    revalidateGrandstandCaches()
    return { isSuccess: true, message: "Grandstand deleted", data: undefined }
  } catch (error) {
    if (error instanceof AuthError) {
      return { isSuccess: false, message: error.message }
    }
    console.error("Error deleting grandstand:", error)
    return { isSuccess: false, message: "Failed to delete grandstand" }
  }
}
