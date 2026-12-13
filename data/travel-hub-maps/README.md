# Travel hub and airport locator maps

All map geometry here comes from Natural Earth, which releases it into the
public domain. Credit shown on the site: "Map: Natural Earth (public domain)".

See https://www.naturalearthdata.com/about/terms-of-use/

## Hub maps (50m)

The world and Europe land outlines in `world.json` and `europe.json` are
simplified from Natural Earth 50m land.

`cities.json` is a small list of city labels drawn on a race page locator when
they fall inside its view.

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
from Natural Earth 110m admin 0 countries).
