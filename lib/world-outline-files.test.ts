import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import worldMap from "@/data/travel-hub-maps/world.json"
import { WORLD_MAP_FRAME } from "@/lib/world-map-frame"
import { worldOutlineFiles } from "@/scripts/generate-world-outline"

/**
 * Race pages draw the world outline from static files instead of carrying it
 * in the page. These hold the files equal to the data they are copied from.
 */
const read = (file: string) =>
  readFileSync(path.join(process.cwd(), file), "utf8")

describe("static world outline files", () => {
  it("match the committed outline data", () => {
    for (const [file, text] of Object.entries(worldOutlineFiles())) {
      // Compared as a boolean: a diff of 200 KB of path data helps nobody.
      expect(read(file) === text, `${file} is out of date`).toBe(true)
    }
  })

  it("carry the ids and stroke rules the maps refer to", () => {
    const land = read("public/maps/world-land.svg")
    expect(land.match(/<path id="land"/g)).toHaveLength(1)
    expect(land).not.toContain("vector-effect")

    const outline = read("public/maps/world-outline.svg")
    expect(outline.match(/<path id="land"/g)).toHaveLength(1)
    expect(outline.match(/<path id="borders" fill="none"/g)).toHaveLength(1)
    expect(outline.match(/vector-effect="non-scaling-stroke"/g)).toHaveLength(2)
  })

  it("share their frame with the outline data", () => {
    expect(WORLD_MAP_FRAME).toEqual({
      w: worldMap.w,
      h: worldMap.h,
      bbox: worldMap.bbox
    })
  })

  it("stay out of the race page components", () => {
    const source = read("components/travel/airport-locator-map.tsx")
    expect(source).not.toMatch(/borders\.json|travel-hub-maps"/)
    expect(read("components/indycar/indycar-getting-there.tsx")).toContain(
      "landFromFile"
    )
  })
})
