"use server"

import { db } from "@/db/db"
import { circuitsTable, transportInfoTable, SelectCircuit } from "@/db/schema"
import { ActionState } from "@/types"
import { InsertTransportInfo, SelectTransportInfo } from "@/db/schema"
import { asc, desc, eq } from "drizzle-orm"
import { requireAdmin, AuthError } from "@/lib/auth"
import { rowsForParent } from "@/lib/build-query-cache"
import {
  cachedPublicRead,
  PUBLIC_CACHE_TAGS,
  revalidatePublicPaths,
  revalidatePublicTags
} from "@/lib/public-cache"
import { loaderFailureInBuild } from "@/lib/data-loader-error"

function revalidateTransportCaches() {
  revalidatePublicTags(
    PUBLIC_CACHE_TAGS.transport,
    PUBLIC_CACHE_TAGS.circuitTravel,
    PUBLIC_CACHE_TAGS.circuits,
    PUBLIC_CACHE_TAGS.sitemap
  )
  revalidatePublicPaths("/sitemap.xml")
}

export interface CircuitWithTransport extends SelectCircuit {
  transport: SelectTransportInfo[]
}

const loadCachedCircuitsWithTransport = cachedPublicRead(
  async (): Promise<CircuitWithTransport[]> => {
    const rows = await db
      .select({ circuit: circuitsTable, transport: transportInfoTable })
      .from(transportInfoTable)
      .innerJoin(
        circuitsTable,
        eq(transportInfoTable.circuitId, circuitsTable.id)
      )
      .orderBy(asc(circuitsTable.name))

    const byCircuit = new Map<string, CircuitWithTransport>()
    for (const { circuit, transport } of rows) {
      const existing = byCircuit.get(circuit.id)
      if (existing) existing.transport.push(transport)
      else byCircuit.set(circuit.id, { ...circuit, transport: [transport] })
    }

    return Array.from(byCircuit.values())
  },
  ["public", "circuits-with-transport"],
  { tags: [PUBLIC_CACHE_TAGS.transport, PUBLIC_CACHE_TAGS.circuits] }
)

const loadCachedTransportInfo = cachedPublicRead(
  async () => {
    return db
      .select()
      .from(transportInfoTable)
      .orderBy(desc(transportInfoTable.createdAt))
  },
  ["public", "transport-info-all"],
  { tags: [PUBLIC_CACHE_TAGS.transport] }
)

const loadCachedTransportInfoByCircuit = cachedPublicRead(
  async (circuitId: string) => {
    const select = () => db.select().from(transportInfoTable)
    return rowsForParent<SelectTransportInfo>({
      key: "transport-info:all",
      parentId: circuitId,
      parentIdOf: row => row.circuitId,
      loadAll: () => select(),
      loadOne: () =>
        select().where(eq(transportInfoTable.circuitId, circuitId))
    })
  },
  ["public", "transport-info-by-circuit"],
  { tags: [PUBLIC_CACHE_TAGS.transport] }
)

/** Circuits that have transport info documented, for the public transport guide. */
export async function getCircuitsWithTransportAction(): Promise<
  ActionState<CircuitWithTransport[]>
> {
  try {
    const data = await loadCachedCircuitsWithTransport()

    return {
      isSuccess: true,
      message: "Circuits with transport retrieved successfully",
      data
    }
  } catch (error) {
    console.error("Error getting circuits with transport:", error)
    return loaderFailureInBuild(
      "getCircuitsWithTransportAction",
      error,
      "Failed to get circuits with transport"
    )
  }
}

export async function getTransportInfoAction(): Promise<ActionState<SelectTransportInfo[]>> {
  try {
    const transportInfo = await loadCachedTransportInfo()

    return {
      isSuccess: true,
      message: "Transport info retrieved successfully",
      data: transportInfo
    }
  } catch (error) {
    console.error("Error getting transport info:", error)
    return loaderFailureInBuild(
      "getTransportInfoAction",
      error,
      "Failed to get transport info"
    )
  }
}

export async function getTransportInfoByCircuitAction(
  circuitId: string
): Promise<ActionState<SelectTransportInfo[]>> {
  try {
    const transportInfo = await loadCachedTransportInfoByCircuit(circuitId)

    return {
      isSuccess: true,
      message: "Transport info retrieved successfully",
      data: transportInfo
    }
  } catch (error) {
    console.error("Error getting transport info:", error)
    // The admin transport page renders its own error from the envelope; the
    // public circuit page unwraps it with requireLoaded.
    return loaderFailureInBuild(
      "getTransportInfoByCircuitAction",
      error,
      "Failed to get transport info"
    )
  }
}

export async function createTransportInfoAction(
  data: InsertTransportInfo
): Promise<ActionState<SelectTransportInfo>> {
  try {
    await requireAdmin()
    const [newTransportInfo] = await db
      .insert(transportInfoTable)
      .values(data)
      .returning()

    revalidateTransportCaches()
    return {
      isSuccess: true,
      message: "Transport info created successfully",
      data: newTransportInfo
    }
  } catch (error) {
    console.error("Error creating transport info:", error)
    return { isSuccess: false, message: "Failed to create transport info" }
  }
}

export async function updateTransportInfoAction(
  id: string,
  data: Partial<Omit<SelectTransportInfo, "id" | "created_at" | "updated_at">>
): Promise<ActionState<SelectTransportInfo>> {
  try {
    await requireAdmin()
    const [updatedTransportInfo] = await db
      .update(transportInfoTable)
      .set(data)
      .where(eq(transportInfoTable.id, id))
      .returning()

    revalidateTransportCaches()
    return {
      isSuccess: true,
      message: "Transport info updated successfully",
      data: updatedTransportInfo
    }
  } catch (error) {
    console.error("Error updating transport info:", error)
    return { isSuccess: false, message: "Failed to update transport info" }
  }
}

export async function deleteTransportInfoAction(
  id: string
): Promise<ActionState<void>> {
  try {
    await requireAdmin()
    await db.delete(transportInfoTable).where(eq(transportInfoTable.id, id))

    revalidateTransportCaches()
    return {
      isSuccess: true,
      message: "Transport info deleted successfully",
      data: undefined
    }
  } catch (error) {
    console.error("Error deleting transport info:", error)
    return { isSuccess: false, message: "Failed to delete transport info" }
  }
} 