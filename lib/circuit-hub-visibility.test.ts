import { describe, expect, it } from "vitest"
import type { SelectCircuitLocation } from "@/db/schema"
import {
  circuitHubRobots,
  groupCircuitTravel,
  listedHubCircuits
} from "./circuit-hub-visibility"

const STAMP = new Date("2026-01-01T00:00:00.000Z")

function airport(circuitId: string, id: string): SelectCircuitLocation {
  return {
    id,
    circuitId,
    type: "airport",
    name: "Test Airport",
    description: null,
    address: null,
    placeId: null,
    latitude: "0",
    longitude: "0",
    distanceFromCircuit: "10.00",
    transferTime: "About 20 minutes",
    airportCode: "TST",
    timezone: null,
    createdAt: STAMP,
    updatedAt: STAMP
  }
}

describe("listedHubCircuits", () => {
  const filled = {
    id: "filled-id",
    name: "Example Circuit",
    series: [{ slug: "f1", name: "Formula 1", sortOrder: 0 }]
  }
  const stub = {
    id: "stub-id",
    name: "Example Circuit",
    series: [{ slug: "wec", name: "WEC", sortOrder: 4 }]
  }
  const curated = {
    id: "curated-id",
    name: "Brands Hatch",
    series: [{ slug: "f1", name: "Formula 1", sortOrder: 0 }]
  }

  it("hides stubs and keeps filled or curated hubs, without a slug list", () => {
    const travel = groupCircuitTravel(
      [airport("filled-id", "airport-1")],
      [
        {
          id: "t-1",
          circuitId: "stub-id",
          type: "parking",
          name: "parking",
          description: "Parking must be booked."
        }
      ]
    )
    expect(
      listedHubCircuits([filled, stub, curated], travel).map(hub => hub.id)
    ).toEqual(["filled-id", "curated-id"])
  })

  it("still lists a curated hub when travel data has no row for it", () => {
    const travel = groupCircuitTravel([], [])
    expect(
      listedHubCircuits([curated, stub], travel).map(hub => hub.id)
    ).toEqual(["curated-id"])
  })
})

describe("circuitHubRobots", () => {
  it("sets noindex, follow on stubs and leaves filled hubs unchanged", () => {
    expect(
      circuitHubRobots({ sections: [{ id: "key-facts" }, { id: "races" }] })
    ).toEqual({ index: false, follow: true })
    expect(
      circuitHubRobots({
        sections: [{ id: "key-facts" }, { id: "getting-there" }]
      })
    ).toBeUndefined()
  })
})
