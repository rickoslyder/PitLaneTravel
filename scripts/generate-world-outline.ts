/**
 * Writes the static world outline files that race pages reference with <use>:
 *
 *   public/maps/world-land.svg     land for the regional location map
 *   public/maps/world-outline.svg  land and borders for an airport locator
 *                                  whose circuit has no basemap file
 *
 * Both are the committed outlines in data/travel-hub-maps, copied as they are.
 * Run after either data file changes; no download is needed:
 *
 *   npx tsx scripts/generate-world-outline.ts
 *
 * lib/world-outline-files.test.ts fails when a file no longer matches its data.
 */
import { writeFileSync } from "node:fs"
import path from "node:path"
import borderData from "../data/travel-hub-maps/borders.json"
import worldMap from "../data/travel-hub-maps/world.json"

const CREDIT = "<!-- Made with Natural Earth (public domain) -->"
const FIXED_STROKE = 'vector-effect="non-scaling-stroke"'

/** Rings as path data in degrees, y pointing down like the rest of the map. */
function borderPath(rings: readonly (readonly number[][])[]): string {
  return rings
    .map(ring =>
      ring
        .map(
          ([longitude, latitude], index) =>
            `${index ? "L" : "M"}${longitude} ${0 - latitude!}`
        )
        .join("")
    )
    .join("")
}

export function worldOutlineFiles(): Record<string, string> {
  const open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${worldMap.w} ${worldMap.h}">${CREDIT}`
  return {
    "public/maps/world-land.svg": `${open}<path id="land" d="${worldMap.d}"/></svg>\n`,
    "public/maps/world-outline.svg":
      `${open}<path id="land" ${FIXED_STROKE} d="${worldMap.d}"/>` +
      `<path id="borders" fill="none" ${FIXED_STROKE} d="${borderPath(borderData.rings)}"/></svg>\n`
  }
}

if (process.argv[1]?.endsWith("generate-world-outline.ts")) {
  for (const [file, text] of Object.entries(worldOutlineFiles())) {
    writeFileSync(path.join(process.cwd(), file), text)
    console.log(`${file}: ${Buffer.byteLength(text)} bytes`)
  }
}
