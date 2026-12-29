/**
 * Size and coverage of the world land outline, without the outline itself.
 *
 * A component that draws the outline from its static file needs these numbers
 * to place it and nothing else. Reading them here keeps the 69 KB path out of
 * the page and out of the browser bundle. `lib/world-outline-files.test.ts`
 * holds them equal to `data/travel-hub-maps/world.json`.
 */
export const WORLD_MAP_FRAME: {
  w: number
  h: number
  bbox: [number, number, number, number]
} = {
  w: 1000,
  h: 393,
  bbox: [-130, 160, -48, 66]
}

/** Land in outline units, no stroke scaling. For the regional location map. */
export const WORLD_LAND_HREF = "/maps/world-land.svg#land"
/** Land in outline units, strokes fixed in screen pixels. */
export const WORLD_OUTLINE_LAND_HREF = "/maps/world-outline.svg#land"
/** Country borders in degrees (longitude, minus latitude), same strokes. */
export const WORLD_OUTLINE_BORDERS_HREF = "/maps/world-outline.svg#borders"
