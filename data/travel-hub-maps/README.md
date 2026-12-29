# Travel hub and airport locator maps

All map geometry here comes from Natural Earth, which releases it into the
public domain. Credit shown on the site: "Map: Natural Earth (public domain)".

See https://www.naturalearthdata.com/about/terms-of-use/

## Hub maps (50m)

The world and Europe land outlines in `world.json` and `europe.json` are
simplified from Natural Earth 50m land.

`cities.json` is a small list of city labels drawn on a race page locator when
they fall inside its view.

## United States outline (50m)

`usa.json` is the outline of the lower 48 states (Natural Earth 50m admin 1,
`ne_50m_admin_1_states_provinces`, public domain), projected and simplified for
the NASCAR venue map. Venue pins are placed at the centre of the venue's ZIP
code area (US Census Bureau Gazetteer, ZIP code tabulation areas) or, for two
venues without their own ZIP code area, at the centre of the city. The pins
mark where in the country a venue is and nothing finer.

Regenerate with `npx tsx scripts/generate-usa-map.ts <directory>`, where the
directory holds the Natural Earth download outside the repository.

## Airport locator basemaps (10m)

Each race page locator draws a static basemap from
`public/maps/locators/<circuit-slug>.svg` under its live pins and labels. The
files are generated from Natural Earth 10m land (`ne_10m_land`), 10m lakes
(`ne_10m_lakes`, so large lakes read as water) and 10m admin 0 boundary lines
(`ne_10m_admin_0_boundary_lines_land`), clipped to the area each locator can
show and simplified to about 0.2 km. `locator-basemaps.json` records the
projection origin and coverage of each file.

`locator-circuits.json` is a snapshot of circuit coordinates and stored
airport rows as the public race pages served them on November 29, 2026. The
generator and the label tests read it.

Two points in it were corrected on December 24, 2026: Streets of Arlington and
Streets of Markham had been stored 5.7 km and 25.5 km from their venues, so
their basemaps were generated around the wrong place. The calendar seed
carries the same corrected points, `lib/circuit-seed-points.test.ts` holds
every stored copy on the venue, and migration `0015` moves the two database
rows. Apply it with the change, because the locator draws the circuit pin
from the database row relative to the basemap's origin.

Every other point the calendar seed gives was then read against its circuit's
own OpenStreetMap feature (December 24, 2026). One more was off: the Bugatti
Circuit shared the 24-hour Circuit de la Sarthe's point, 2.4 km from its own
track. It now sits at the centre of its track's mapped bounds, its basemap is
regenerated around that point, and migration `0016` moves the row. The other
40 points sit on their venues; the Sanya street circuit is not mapped in
OpenStreetMap, so its point is held where it is. `lib/circuit-seed-points.test.ts`
holds a venue reference for every circuit the seed places and fails on a point
that leaves it. Read new features with Nominatim's `search`, `reverse` and
`lookup` (`lookup` with `polygon_geojson=1` returns a way's line).

To regenerate, download the three GeoJSON files from version 5.1.2 of
https://github.com/nvkelso/natural-earth-vector into a directory outside the
repository, then run:

```bash
npx tsx scripts/generate-locator-basemaps.ts <that directory>
```

The output is committed, so builds and CI need no network access. The raw
downloads are not committed. Run it again after adding a circuit, changing a
circuit's coordinates or airports, or changing the locator layout;
`lib/locator-labels.test.ts` fails when a crop is not covered.

A circuit without a basemap, or whose live airports reach beyond one, falls
back to the 50m world outline with the borders in `borders.json` (simplified
from Natural Earth 110m admin 0 countries). Race pages reference both from
`public/maps/world-land.svg` and `public/maps/world-outline.svg` instead of
carrying the outline in the page. After changing `world.json` or
`borders.json`, write those files again:

```bash
npx tsx scripts/generate-world-outline.ts
```

`lib/world-outline-files.test.ts` fails when they no longer match.
