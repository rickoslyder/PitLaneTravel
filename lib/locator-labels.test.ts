import { describe, expect, it } from "vitest"
import { placeLocatorLabels } from "@/lib/locator-labels"
import {
  EUROPE_MAP,
  WORLD_MAP,
  europePinsOverlapOnWorld,
  projectOnMap,
  separatePins
} from "@/lib/travel-hub-maps"

function boxesOverlap(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number }
): boolean {
  return !(
    a.x + a.w <= b.x ||
    b.x + b.w <= a.x ||
    a.y + a.h <= b.y ||
    b.y + b.h <= a.y
  )
}

describe("placeLocatorLabels", () => {
  it("keeps the DRS distance label off the Sachsenring pin", () => {
    const sachsenring = { x: 100, y: 80, text: "Sachsenring" }
    const drs = { x: 118, y: 78, text: "DRS · 95 km · 59 mi" }
    const placed = placeLocatorLabels([sachsenring, drs], {
      fontSize: 10,
      pinR: 4,
      view: { x: 0, y: 0, w: 240, h: 150 }
    })
    expect(placed).toHaveLength(2)
    const width = (text: string) => Math.max(20, text.length * 10 * 0.62)
    const boxFor = (label: (typeof placed)[number]) => {
      const w = width(label.text)
      const x =
        label.anchor === "end"
          ? label.x - w
          : label.anchor === "middle"
            ? label.x - w / 2
            : label.x
      return { x, y: label.y - 10, w, h: 11.5 }
    }
    const drsBox = boxFor(placed[1]!)
    // The DRS box must not cover the Sachsenring pin.
    const closestX = Math.max(
      drsBox.x,
      Math.min(sachsenring.x, drsBox.x + drsBox.w)
    )
    const closestY = Math.max(
      drsBox.y,
      Math.min(sachsenring.y, drsBox.y + drsBox.h)
    )
    expect(
      Math.hypot(sachsenring.x - closestX, sachsenring.y - closestY)
    ).toBeGreaterThan(6)
    expect(boxesOverlap(boxFor(placed[0]!), drsBox)).toBe(false)
  })
})

describe("separatePins", () => {
  it("moves pins that start closer than 16 px apart", () => {
    const [left, right] = separatePins([
      { slug: "tempelhof", x: 100, y: 80 },
      { slug: "sachsenring", x: 105, y: 80 }
    ])
    expect(
      Math.hypot(right!.x - left!.x, right!.y - left!.y)
    ).toBeGreaterThanOrEqual(16)
  })
})

describe("europePinsOverlapOnWorld", () => {
  it("detects Tempelhof and Sachsenring on the world map", () => {
    const tempelhof = { longitude: 13.3889, latitude: 52.473 }
    const sachsenring = { longitude: 12.6889, latitude: 50.7917 }
    const onWorld = [tempelhof, sachsenring].map(point =>
      projectOnMap(WORLD_MAP, point.longitude, point.latitude)
    )
    expect(onWorld[0]).toBeTruthy()
    expect(onWorld[1]).toBeTruthy()
    expect(
      Math.hypot(onWorld[1]!.x - onWorld[0]!.x, onWorld[1]!.y - onWorld[0]!.y)
    ).toBeLessThan(16)
    expect(
      projectOnMap(EUROPE_MAP, sachsenring.longitude, sachsenring.latitude)
    ).toBeTruthy()
    expect(europePinsOverlapOnWorld([tempelhof, sachsenring])).toBe(true)
    expect(europePinsOverlapOnWorld([sachsenring])).toBe(false)
  })
})
