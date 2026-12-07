import { existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  CIRCUIT_TYPE_LABELS,
  INDYCAR_CIRCUIT_TYPES,
  circuitTypeForName,
  circuitTypeForSlug
} from "@/data/indycar-circuit-types"

describe("IndyCar circuit types", () => {
  it("sorts the Indianapolis layouts by circuit page", () => {
    expect(circuitTypeForSlug("indianapolis-motor-speedway")).toBe("oval")
    expect(circuitTypeForSlug("indianapolis-motor-speedway-road-course")).toBe(
      "road"
    )
  })

  it("covers the ovals, road courses and street circuits on the calendar", () => {
    for (const slug of [
      "kansas-speedway",
      "world-wide-technology-raceway-gateway",
      "phoenix-raceway",
      "milwaukee-mile"
    ]) {
      expect(circuitTypeForSlug(slug), slug).toBe("oval")
    }
    for (const slug of [
      "barber-motorsports-park",
      "mid-ohio-sports-car-course",
      "road-america",
      "weathertech-raceway-laguna-seca",
      "circuit-de-barcelona-catalunya",
      "portland-international-raceway",
      "autodromo-oscar-y-juan-galvez"
    ]) {
      expect(circuitTypeForSlug(slug), slug).toBe("road")
    }
    for (const slug of [
      "streets-of-long-beach",
      "streets-of-st-petersburg",
      "streets-of-detroit",
      "streets-of-arlington",
      "streets-of-markham",
      "streets-of-washington-temporary-circuit-around-the-national-mall",
      "excel-london-circuit",
      "sanya-street-circuit-haitang-bay-circuit",
      "tempelhof-airport-street-circuit",
      "tokyo-street-circuit"
    ]) {
      expect(circuitTypeForSlug(slug), slug).toBe("street")
    }
  })

  it("resolves a stored circuit name through the same slug", () => {
    expect(circuitTypeForName("Streets of Long Beach")).toBe("street")
    expect(circuitTypeForName(" Circuit de Barcelona-Catalunya ")).toBe("road")
    expect(circuitTypeForName("Indianapolis Motor Speedway")).toBe("oval")
  })

  it("returns null, never an error, for an unknown or empty circuit", () => {
    expect(circuitTypeForSlug("fixture-raceway")).toBeNull()
    expect(circuitTypeForSlug("")).toBeNull()
    expect(circuitTypeForSlug(null)).toBeNull()
    expect(circuitTypeForSlug("constructor")).toBeNull()
    expect(circuitTypeForName(undefined)).toBeNull()
    expect(circuitTypeForName("  ")).toBeNull()
  })

  it("keeps every typed slug on a published circuit page and labels each type", () => {
    for (const slug of Object.keys(INDYCAR_CIRCUIT_TYPES)) {
      expect(
        existsSync(
          path.join(process.cwd(), "content/circuit-hubs", `${slug}.json`)
        ),
        slug
      ).toBe(true)
    }
    expect(CIRCUIT_TYPE_LABELS).toEqual({
      oval: "Oval",
      road: "Road course",
      street: "Street circuit"
    })
  })
})
