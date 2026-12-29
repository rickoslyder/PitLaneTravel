"use server"

import { db } from "@/db/db"
import { sanitizeCircuitLocations } from "@/lib/circuit-location-sanitize"
import {
  InsertCircuit,
  SelectCircuit,
  circuitsTable,
  InsertCircuitDetails,
  SelectCircuitDetails,
  circuitDetailsTable,
  InsertAirport,
  SelectAirport,
  airportsTable,
  InsertLocalAttraction,
  SelectLocalAttraction,
  localAttractionsTable,
  transportInfoTable,
  circuitLocationsTable,
  SelectCircuitLocation,
  racesTable,
  seriesTable
} from "@/db/schema"
import { ActionState } from "@/types"
import { eq, and, desc, gte, ne } from "drizzle-orm"
import {
  FIRST_HUB_SEASON,
  hubCircuitsFromRows,
  type HubCircuit
} from "@/lib/circuit-hubs"
import { allowsEmptyCircuitStore } from "@/lib/disposable-ci-database"
import { getCircuitLocationsAction } from "./circuit-locations-actions"
import { requireAdmin, AuthError } from "@/lib/auth"
import {
  cachedPublicRead,
  PUBLIC_CACHE_TAGS,
  revalidatePublicPaths,
  revalidatePublicTags
} from "@/lib/public-cache"
import {
  loaderFailure,
  loaderFailureInBuild,
  requireLoaded
} from "@/lib/data-loader-error"

function revalidateCircuitCaches() {
  revalidatePublicTags(
    PUBLIC_CACHE_TAGS.circuits,
    PUBLIC_CACHE_TAGS.hubCircuits,
    PUBLIC_CACHE_TAGS.races,
    PUBLIC_CACHE_TAGS.grandstands,
    PUBLIC_CACHE_TAGS.seriesCalendar,
    PUBLIC_CACHE_TAGS.sitemap
  )
  revalidatePublicPaths("/sitemap.xml")
}

const loadCachedCircuit = cachedPublicRead(
  async (id: string) => {
    const [circuit] = await db
      .select()
      .from(circuitsTable)
      .where(eq(circuitsTable.id, id))
    return circuit ?? null
  },
  ["public", "circuit-by-id"],
  { tags: [PUBLIC_CACHE_TAGS.circuits] }
)

const loadCachedCircuits = cachedPublicRead(
  async () => {
    return db
      .select()
      .from(circuitsTable)
      .orderBy(desc(circuitsTable.name))
  },
  ["public", "circuits"],
  // The home page lists a guide only for a stored circuit, so an empty list is
  // a failed read, not an answer. It is never cached or shared in the build.
  // The one exception is the disposable, unseeded CI database (see
  // lib/disposable-ci-database.ts), where an empty table is the expected state.
  {
    tags: [PUBLIC_CACHE_TAGS.circuits],
    rejectEmpty: !allowsEmptyCircuitStore()
  }
)

const loadCachedHubCircuits = cachedPublicRead(
  async () => {
    const rows = await db
      .selectDistinct({
        circuit: circuitsTable,
        season: racesTable.season,
        status: racesTable.status,
        series: {
          slug: seriesTable.slug,
          name: seriesTable.name,
          sortOrder: seriesTable.sortOrder
        }
      })
      .from(racesTable)
      .innerJoin(circuitsTable, eq(racesTable.circuitId, circuitsTable.id))
      .innerJoin(seriesTable, eq(racesTable.seriesId, seriesTable.id))
      .where(
        and(
          ne(racesTable.status, "cancelled"),
          gte(racesTable.season, FIRST_HUB_SEASON)
        )
      )

    return hubCircuitsFromRows(rows)
  },
  ["public", "hub-circuits"],
  // Every circuit page, the circuits index and the sitemap hang off this list,
  // so an empty list is a failed read, not an answer: never cached or shared.
  // The disposable, unseeded CI database is the one exception (see
  // lib/disposable-ci-database.ts).
  {
    tags: [
      PUBLIC_CACHE_TAGS.hubCircuits,
      PUBLIC_CACHE_TAGS.circuits,
      PUBLIC_CACHE_TAGS.races,
      PUBLIC_CACHE_TAGS.series
    ],
    rejectEmpty: !allowsEmptyCircuitStore()
  }
)

const loadCachedCircuitDetails = cachedPublicRead(
  async (circuitId: string) => {
    const [details] = await db
      .select()
      .from(circuitDetailsTable)
      .where(eq(circuitDetailsTable.circuitId, circuitId))
      .limit(1)
    return details ?? null
  },
  ["public", "circuit-details"],
  { tags: [PUBLIC_CACHE_TAGS.circuits] }
)

const loadCachedCircuitAirports = cachedPublicRead(
  async (circuitId: string) => {
    const airports = await db
      .select()
      .from(circuitLocationsTable)
      .where(
        and(
          eq(circuitLocationsTable.circuitId, circuitId),
          eq(circuitLocationsTable.type, "airport")
        )
      )
    return sanitizeCircuitLocations(airports)
  },
  ["public", "circuit-airports"],
  { tags: [PUBLIC_CACHE_TAGS.circuitTravel, PUBLIC_CACHE_TAGS.circuits] }
)

const loadCachedCircuitAttractions = cachedPublicRead(
  async (circuitId: string) => {
    return db
      .select()
      .from(localAttractionsTable)
      .where(eq(localAttractionsTable.circuitId, circuitId))
  },
  ["public", "circuit-attractions"],
  { tags: [PUBLIC_CACHE_TAGS.attractions, PUBLIC_CACHE_TAGS.circuits] }
)

const loadCachedCircuitTransport = cachedPublicRead(
  async (circuitId: string) => {
    return db
      .select()
      .from(transportInfoTable)
      .where(eq(transportInfoTable.circuitId, circuitId))
  },
  ["public", "circuit-transport-for-details"],
  { tags: [PUBLIC_CACHE_TAGS.transport, PUBLIC_CACHE_TAGS.circuits] }
)

// Circuit Actions
export async function createCircuitAction(
  data: InsertCircuit
): Promise<ActionState<SelectCircuit>> {
  try {
    await requireAdmin()
    const [newCircuit] = await db.insert(circuitsTable).values(data).returning()
    revalidateCircuitCaches()
    return {
      isSuccess: true,
      message: "Circuit created successfully",
      data: newCircuit
    }
  } catch (error) {
    console.error("Error creating circuit:", error)
    return { isSuccess: false, message: "Failed to create circuit" }
  }
}

export async function getCircuitAction(
  id: string
): Promise<ActionState<SelectCircuit>> {
  try {
    const circuit = await loadCachedCircuit(id)

    if (!circuit) {
      return { isSuccess: false, message: "Circuit not found" }
    }

    return {
      isSuccess: true,
      message: "Circuit retrieved successfully",
      data: circuit
    }
  } catch (error) {
    console.error("Error getting circuit:", error)
    return loaderFailureInBuild(
      "getCircuitAction",
      error,
      "Failed to get circuit"
    )
  }
}

export async function getCircuitsAction(): Promise<ActionState<SelectCircuit[]>> {
  try {
    const circuits = await loadCachedCircuits()

    return {
      isSuccess: true,
      message: "Circuits retrieved successfully",
      data: circuits
    }
  } catch (error) {
    console.error("Error getting circuits:", error)
    return loaderFailureInBuild(
      "getCircuitsAction",
      error,
      "Failed to get circuits"
    )
  }
}

/** Circuits that have a public hub page, in name order. Public read. */
export async function getHubCircuitsAction(): Promise<
  ActionState<HubCircuit[]>
> {
  try {
    const data = await loadCachedHubCircuits()

    return {
      isSuccess: true,
      message: "Hub circuits retrieved successfully",
      data
    }
  } catch (error) {
    console.error("Error getting hub circuits:", error)
    throw loaderFailure("getHubCircuitsAction", error)
  }
}

export async function updateCircuitAction(
  id: string,
  data: Partial<InsertCircuit>
): Promise<ActionState<SelectCircuit>> {
  try {
    await requireAdmin()
    const [updatedCircuit] = await db
      .update(circuitsTable)
      .set(data)
      .where(eq(circuitsTable.id, id))
      .returning()

    if (!updatedCircuit) {
      return { isSuccess: false, message: "Circuit not found" }
    }

    revalidateCircuitCaches()
    return {
      isSuccess: true,
      message: "Circuit updated successfully",
      data: updatedCircuit
    }
  } catch (error) {
    console.error("Error updating circuit:", error)
    return { isSuccess: false, message: "Failed to update circuit" }
  }
}

// Circuit Details Actions
export async function createCircuitDetailsAction(
  data: InsertCircuitDetails
): Promise<ActionState<SelectCircuitDetails>> {
  try {
    await requireAdmin()
    const [newDetails] = await db
      .insert(circuitDetailsTable)
      .values(data)
      .returning()
    revalidateCircuitCaches()
    return {
      isSuccess: true,
      message: "Circuit details created successfully",
      data: newDetails
    }
  } catch (error) {
    console.error("Error creating circuit details:", error)
    return { isSuccess: false, message: "Failed to create circuit details" }
  }
}

export async function getCircuitDetailsAction(
  circuitId: string
): Promise<ActionState<SelectCircuitDetails>> {
  try {
    const details = await loadCachedCircuitDetails(circuitId)

    if (!details) {
      return {
        isSuccess: false,
        message: "Circuit details not found"
      }
    }

    return {
      isSuccess: true,
      message: "Circuit details retrieved successfully",
      data: details
    }
  } catch (error) {
    console.error("Error getting circuit details:", error)
    return loaderFailureInBuild(
      "getCircuitDetailsAction",
      error,
      "Failed to get circuit details"
    )
  }
}

// Circuit Airport Actions
export async function createCircuitAirportAction(
  data: InsertAirport
): Promise<ActionState<SelectAirport>> {
  try {
    await requireAdmin()
    const [newAirport] = await db.insert(airportsTable).values(data).returning()
    revalidatePublicTags(
      PUBLIC_CACHE_TAGS.circuitTravel,
      PUBLIC_CACHE_TAGS.circuits,
      PUBLIC_CACHE_TAGS.races,
      PUBLIC_CACHE_TAGS.sitemap
    )
    revalidatePublicPaths("/sitemap.xml")
    return {
      isSuccess: true,
      message: "Circuit airport created successfully",
      data: newAirport
    }
  } catch (error) {
    console.error("Error creating circuit airport:", error)
    return { isSuccess: false, message: "Failed to create circuit airport" }
  }
}

export async function getCircuitAirportsAction(
  circuitId: string
): Promise<ActionState<SelectCircuitLocation[]>> {
  try {
    const airports = await loadCachedCircuitAirports(circuitId)

    return {
      isSuccess: true,
      message: "Circuit airports retrieved successfully",
      data: airports
    }
  } catch (error) {
    console.error("Error getting circuit airports:", error)
    return loaderFailureInBuild(
      "getCircuitAirportsAction",
      error,
      "Failed to get circuit airports"
    )
  }
}

// Circuit Attraction Actions
export async function createCircuitAttractionAction(
  data: InsertLocalAttraction
): Promise<ActionState<SelectLocalAttraction>> {
  try {
    await requireAdmin()
    const [newAttraction] = await db
      .insert(localAttractionsTable)
      .values(data)
      .returning()
    revalidatePublicTags(
      PUBLIC_CACHE_TAGS.attractions,
      PUBLIC_CACHE_TAGS.circuits
    )
    return {
      isSuccess: true,
      message: "Circuit attraction created successfully",
      data: newAttraction
    }
  } catch (error) {
    console.error("Error creating circuit attraction:", error)
    return { isSuccess: false, message: "Failed to create circuit attraction" }
  }
}

export async function getCircuitAttractionsAction(
  circuitId: string
): Promise<ActionState<SelectLocalAttraction[]>> {
  try {
    const attractions = await loadCachedCircuitAttractions(circuitId)

    return {
      isSuccess: true,
      message: "Circuit attractions retrieved successfully",
      data: attractions
    }
  } catch (error) {
    console.error("Error getting circuit attractions:", error)
    return loaderFailureInBuild(
      "getCircuitAttractionsAction",
      error,
      "Failed to get circuit attractions"
    )
  }
}

// Get Circuit with All Details
export async function getCircuitWithDetailsAction(
  id: string
): Promise<ActionState<SelectCircuit & {
  details?: SelectCircuitDetails
  airports?: SelectAirport[]
  local_attractions?: SelectLocalAttraction[]
  transport_info?: any[]
  locations?: SelectCircuitLocation[]
}>> {
  try {
    // The circuit is read directly rather than through getCircuitAction, so a
    // failed read is told apart from a circuit that does not exist.
    // Every read is keyed by the same id, so none waits for another.
    const [circuit, detailsRow, locationsResult, attractions, transportInfo] =
      await Promise.all([
        loadCachedCircuit(id),
        loadCachedCircuitDetails(id),
        getCircuitLocationsAction(id),
        loadCachedCircuitAttractions(id),
        loadCachedCircuitTransport(id)
      ])
    if (!circuit) {
      return { isSuccess: false, message: "Circuit not found" }
    }

    const locations = requireLoaded("getCircuitLocationsAction", locationsResult)

    // A circuit without a details row is normal; a failed read already threw.
    const details = detailsRow ?? undefined
    // The airports are rows of the location read above.
    const airports = locations
      .filter(location => location.type === "airport")
      .map(location => ({
        id: location.id,
        circuitId: location.circuitId,
        code: location.placeId || "",
        name: location.name,
        distance: location.distanceFromCircuit?.toString() || "0",
        transferTime: location.transferTime || "Unknown",
        latitude: location.latitude.toString(),
        longitude: location.longitude.toString(),
        createdAt: location.createdAt,
        updatedAt: location.updatedAt
      }))

    return {
      isSuccess: true,
      message: "Circuit with details retrieved successfully",
      data: {
        ...circuit,
        details,
        airports,
        locations,
        local_attractions: attractions,
        transport_info: transportInfo
      }
    }
  } catch (error) {
    console.error("Error getting circuit with details:", error)
    throw loaderFailure("getCircuitWithDetailsAction", error)
  }
}

export async function updateCircuitCoordinatesAction(
  circuitId: string,
  latitude: number,
  longitude: number
): Promise<ActionState<void>> {
  try {
    await requireAdmin()
    await db
      .update(circuitsTable)
      .set({
        latitude: latitude.toString(),
        longitude: longitude.toString()
      })
      .where(eq(circuitsTable.id, circuitId))

    revalidateCircuitCaches()
    return {
      isSuccess: true,
      message: "Circuit coordinates updated successfully",
      data: undefined
    }
  } catch (error) {
    console.error("Error updating circuit coordinates:", error)
    return { isSuccess: false, message: "Failed to update circuit coordinates" }
  }
}

// For Jeddah specifically
export async function fixJeddahCoordinatesAction(): Promise<ActionState<void>> {
  try {
    const [circuit] = await db
      .select()
      .from(circuitsTable)
      .where(eq(circuitsTable.name, "Jeddah Corniche Circuit"))
      .limit(1)

    if (!circuit) {
      return { isSuccess: false, message: "Jeddah circuit not found" }
    }

    // Correct coordinates for Jeddah Corniche Circuit
    await db
      .update(circuitsTable)
      .set({
        latitude: "21.6319",
        longitude: "39.1044"
      })
      .where(eq(circuitsTable.id, circuit.id))

    revalidateCircuitCaches()
    return {
      isSuccess: true,
      message: "Jeddah circuit coordinates fixed",
      data: undefined
    }
  } catch (error) {
    console.error("Error fixing Jeddah coordinates:", error)
    return { isSuccess: false, message: "Failed to fix Jeddah coordinates" }
  }
}

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY

export async function updateCircuitTimezoneAction(
  circuitId: string,
  timestamp: Date
): Promise<ActionState<void>> {
  try {
    await requireAdmin()
    // Get circuit details
    const [circuit] = await db
      .select({
        id: circuitsTable.id,
        latitude: circuitsTable.latitude,
        longitude: circuitsTable.longitude
      })
      .from(circuitsTable)
      .where(eq(circuitsTable.id, circuitId))
      .limit(1)

    if (!circuit) {
      return {
        isSuccess: false,
        message: "Circuit not found"
      }
    }

    // Get timezone from Google Maps API
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/timezone/json?location=${circuit.latitude},${circuit.longitude}&timestamp=${Math.floor(
        timestamp.getTime() / 1000
      )}&key=${GOOGLE_MAPS_API_KEY}`
    )

    if (!response.ok) {
      throw new Error("Failed to fetch timezone data")
    }

    const data = await response.json()

    if (data.status !== "OK") {
      throw new Error(`Google Maps API error: ${data.status}`)
    }

    // Update circuit with timezone info
    await db
      .update(circuitsTable)
      .set({
        timezoneId: data.timeZoneId,
        timezoneName: data.timeZoneName
      })
      .where(eq(circuitsTable.id, circuitId))

    revalidateCircuitCaches()
    return {
      isSuccess: true,
      message: "Circuit timezone updated successfully",
      data: undefined
    }
  } catch (error) {
    console.error("Error updating circuit timezone:", error)
    return {
      isSuccess: false,
      message: "Failed to update circuit timezone"
    }
  }
}

export async function updateAllCircuitTimezonesAction(): Promise<ActionState<void>> {
  try {
    await requireAdmin()
    // Get all circuits with their races
    const circuits = await db
      .select({
        circuit: circuitsTable,
        race: racesTable
      })
      .from(circuitsTable)
      .leftJoin(racesTable, eq(circuitsTable.id, racesTable.circuitId))

    // Group races by circuit
    const circuitMap = circuits.reduce((acc, row) => {
      if (!acc[row.circuit.id]) {
        acc[row.circuit.id] = {
          circuit: row.circuit,
          races: []
        }
      }
      if (row.race) {
        acc[row.circuit.id].races.push(row.race)
      }
      return acc
    }, {} as Record<string, { circuit: typeof circuitsTable.$inferSelect, races: typeof racesTable.$inferSelect[] }>)

    // Update each circuit
    for (const { circuit, races } of Object.values(circuitMap)) {
      // Use the first race date as reference, or current date if no races
      const referenceDate = races[0]?.date || new Date()
      await updateCircuitTimezoneAction(circuit.id, referenceDate)
    }

    revalidateCircuitCaches()
    return {
      isSuccess: true,
      message: "All circuit timezones updated successfully",
      data: undefined
    }
  } catch (error) {
    console.error("Error updating all circuit timezones:", error)
    return {
      isSuccess: false,
      message: "Failed to update all circuit timezones"
    }
  }
}
