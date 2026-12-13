import { describe, expect, it } from "vitest"
import circuitData from "@/data/travel-hub-maps/locator-circuits.json"
import {
  EUROPE_MAP,
  WORLD_CLUSTER_PX,
  WORLD_MAP,
  clusterPins,
  pinsForCircuits
} from "@/lib/travel-hub-maps"

describe("clusterPins", () => {
  it("leaves pins that are far enough apart on their own", () => {
    const clusters = clusterPins(
      [
        { x: 0, y: 0 },
        { x: 30, y: 0 }
      ],
      24
    )
    expect(clusters.map(cluster => cluster.members.length)).toEqual([1, 1])
  })

  it("groups close pins at their mean position", () => {
    const [cluster, ...rest] = clusterPins(
      [
        { x: 0, y: 0 },
        { x: 10, y: 4 }
      ],
      24
    )
    expect(rest).toEqual([])
    expect(cluster).toMatchObject({ x: 5, y: 2 })
    expect(cluster!.members).toHaveLength(2)
  })

  it("merges again when a new centre lands near a third pin", () => {
    const clusters = clusterPins(
      [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 28, y: 0 }
      ],
      24
    )
    expect(clusters).toHaveLength(1)
    expect(clusters[0]!.members).toHaveLength(3)
  })

  it("returns nothing for no pins", () => {
    expect(clusterPins([], 24)).toEqual([])
  })

  it("groups the coincident Bugatti and Sarthe pins into one Europe cluster", () => {
    const pins = pinsForCircuits(EUROPE_MAP, [
      {
        slug: "bugatti-circuit",
        latitude: 47.9333333,
        longitude: 0.2333333
      },
      {
        slug: "circuit-de-la-sarthe",
        latitude: 47.9333333,
        longitude: 0.2333333
      }
    ])
    expect(pins).toHaveLength(2)
    expect([pins[0]!.x, pins[0]!.y]).toEqual([pins[1]!.x, pins[1]!.y])

    const minDist = (WORLD_CLUSTER_PX * EUROPE_MAP.w) / 320
    const clusters = clusterPins(pins, minDist)
    expect(clusters).toHaveLength(1)
    expect(clusters[0]!.members.map(member => member.slug).sort()).toEqual([
      "bugatti-circuit",
      "circuit-de-la-sarthe"
    ])
  })

  it.each([320, 343, 800, 900])(
    "keeps every circuit reachable and markers apart on a %i px world map",
    width => {
      const pins = pinsForCircuits(
        WORLD_MAP,
        circuitData.map(circuit => ({
          slug: circuit.name,
          latitude: circuit.latitude,
          longitude: circuit.longitude
        }))
      )
      const minDist = (WORLD_CLUSTER_PX * WORLD_MAP.w) / width
      const clusters = clusterPins(pins, minDist)
      expect(
        clusters.flatMap(cluster => cluster.members.map(pin => pin.slug)).sort()
      ).toEqual(pins.map(pin => pin.slug).sort())
      clusters.forEach((cluster, index) => {
        for (const other of clusters.slice(index + 1)) {
          expect(
            Math.hypot(other.x - cluster.x, other.y - cluster.y)
          ).toBeGreaterThanOrEqual(minDist)
        }
      })
      const tempelhof = clusters.find(cluster =>
        cluster.members.some(
          pin => pin.slug === "Tempelhof Airport Street Circuit"
        )
      )!
      expect(tempelhof.members.map(pin => pin.slug)).toContain("Sachsenring")
    }
  )
})
