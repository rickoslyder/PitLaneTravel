/**
 * Site-side facts about each venue of the 2027 Cup schedule: the short name
 * for chips, the circuit page slug, the IANA time zone and the map pin.
 *
 * Map pins are the centre of the venue's ZIP code area (US Census Bureau
 * Gazetteer, 2024 ZIP code tabulation areas), or the centre of the city where
 * the feed gives no ZIP code. They place a venue on a national map and are not
 * a way to find the gate. Source: https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html
 * Read on December 15, 2026.
 */
import type { NascarVenueLocation } from "@/lib/nascar/types"

export interface NascarVenueSeed {
  trackId: number
  shortName: string
  /** Circuit page slug (slugified circuit name). */
  circuitSlug: string
  timeZone: string
  location: Omit<NascarVenueLocation, "trackId">
}

export const NASCAR_VENUE_SEEDS: readonly NascarVenueSeed[] = [
  {
    trackId: 4,
    shortName: "Darlington",
    circuitSlug: "darlington-raceway",
    timeZone: "America/New_York",
    location: { latitude: 34.282781, longitude: -79.850173, basis: "zip" }
  },
  {
    trackId: 14,
    shortName: "Bristol",
    circuitSlug: "bristol-motor-speedway",
    timeZone: "America/New_York",
    location: { latitude: 36.549613, longitude: -82.09404, basis: "zip" }
  },
  {
    trackId: 22,
    shortName: "Martinsville",
    circuitSlug: "martinsville-speedway",
    timeZone: "America/New_York",
    location: { latitude: 36.72117, longitude: -79.846927, basis: "zip" }
  },
  {
    trackId: 26,
    shortName: "Richmond",
    circuitSlug: "richmond-raceway",
    timeZone: "America/New_York",
    location: { latitude: 37.582968, longitude: -77.418907, basis: "zip" }
  },
  {
    trackId: 39,
    shortName: "Chicagoland",
    circuitSlug: "chicagoland-speedway",
    timeZone: "America/Chicago",
    location: { latitude: 41.496599, longitude: -88.042341, basis: "zip" }
  },
  {
    trackId: 40,
    shortName: "Homestead-Miami",
    circuitSlug: "homestead-miami-speedway",
    timeZone: "America/New_York",
    location: { latitude: 25.422344, longitude: -80.399874, basis: "zip" }
  },
  {
    trackId: 41,
    shortName: "Kansas",
    circuitSlug: "kansas-speedway",
    timeZone: "America/Chicago",
    location: { latitude: 39.084029, longitude: -94.789887, basis: "zip" }
  },
  {
    trackId: 42,
    shortName: "Las Vegas",
    circuitSlug: "las-vegas-motor-speedway",
    timeZone: "America/Los_Angeles",
    location: { latitude: 36.253702, longitude: -115.042936, basis: "zip" }
  },
  {
    trackId: 43,
    shortName: "Texas",
    circuitSlug: "texas-motor-speedway",
    timeZone: "America/Chicago",
    location: { latitude: 32.966541, longitude: -97.303778, basis: "zip" }
  },
  {
    trackId: 45,
    shortName: "World Wide Technology Raceway",
    circuitSlug: "world-wide-technology-raceway-gateway",
    timeZone: "America/Chicago",
    location: { latitude: 38.681805, longitude: -90.142416, basis: "zip" }
  },
  {
    trackId: 52,
    shortName: "Nashville",
    circuitSlug: "nashville-superspeedway",
    timeZone: "America/Chicago",
    location: { latitude: 36.115439, longitude: -86.297637, basis: "zip" }
  },
  {
    trackId: 82,
    shortName: "Talladega",
    circuitSlug: "talladega-superspeedway",
    timeZone: "America/Chicago",
    location: { latitude: 33.363351, longitude: -86.110732, basis: "zip" }
  },
  {
    trackId: 84,
    shortName: "Phoenix",
    circuitSlug: "phoenix-raceway",
    timeZone: "America/Phoenix",
    location: { latitude: 33.419233, longitude: -112.326866, basis: "zip" }
  },
  {
    trackId: 99,
    shortName: "Sonoma",
    circuitSlug: "sonoma-raceway",
    timeZone: "America/Los_Angeles",
    location: { latitude: 38.255842, longitude: -122.460908, basis: "zip" }
  },
  {
    trackId: 103,
    shortName: "Dover",
    circuitSlug: "dover-motor-speedway",
    timeZone: "America/New_York",
    location: { latitude: 39.181542, longitude: -75.47352, basis: "zip" }
  },
  {
    trackId: 105,
    shortName: "Daytona",
    circuitSlug: "daytona-international-speedway",
    timeZone: "America/New_York",
    location: { latitude: 29.192391, longitude: -81.04676, basis: "zip" }
  },
  {
    trackId: 111,
    shortName: "Atlanta",
    circuitSlug: "echopark-speedway",
    timeZone: "America/New_York",
    location: { latitude: 33.400608, longitude: -84.307728, basis: "zip" }
  },
  {
    trackId: 123,
    shortName: "Indianapolis",
    circuitSlug: "indianapolis-motor-speedway",
    timeZone: "America/Indiana/Indianapolis",
    location: { latitude: 39.790968, longitude: -86.21526, basis: "zip" }
  },
  {
    trackId: 133,
    shortName: "Michigan",
    circuitSlug: "michigan-international-speedway",
    timeZone: "America/Detroit",
    location: { latitude: 42.090395, longitude: -84.2173, basis: "zip" }
  },
  {
    trackId: 138,
    shortName: "New Hampshire",
    circuitSlug: "new-hampshire-motor-speedway",
    timeZone: "America/New_York",
    location: { latitude: 43.333988, longitude: -71.446658, basis: "zip" }
  },
  {
    trackId: 157,
    shortName: "Watkins Glen",
    circuitSlug: "watkins-glen-international",
    timeZone: "America/New_York",
    location: { latitude: 42.377325, longitude: -76.945021, basis: "zip" }
  },
  {
    trackId: 162,
    shortName: "Charlotte",
    circuitSlug: "charlotte-motor-speedway",
    timeZone: "America/New_York",
    location: { latitude: 35.413317, longitude: -80.67547, basis: "zip" }
  },
  {
    trackId: 177,
    shortName: "North Wilkesboro",
    circuitSlug: "north-wilkesboro-speedway",
    timeZone: "America/New_York",
    location: { latitude: 36.215959, longitude: -81.148169, basis: "zip" }
  },
  {
    trackId: 198,
    shortName: "Pocono",
    circuitSlug: "pocono-raceway",
    timeZone: "America/New_York",
    location: { latitude: 41.072851, longitude: -75.441764, basis: "zip" }
  },
  {
    trackId: 206,
    shortName: "Iowa",
    circuitSlug: "iowa-speedway",
    timeZone: "America/Chicago",
    location: { latitude: 41.710803, longitude: -93.039775, basis: "zip" }
  },
  {
    trackId: 214,
    shortName: "COTA",
    circuitSlug: "circuit-of-the-americas",
    timeZone: "America/Chicago",
    location: { latitude: 30.298622, longitude: -97.754134, basis: "city" }
  },
  {
    trackId: 221,
    shortName: "San Diego",
    circuitSlug: "san-diego-street-course",
    timeZone: "America/Los_Angeles",
    location: { latitude: 32.814977, longitude: -117.135562, basis: "city" }
  }
]

/** Circuit pages that already exist on the site, by slug. */
export const NASCAR_EXISTING_CIRCUIT_PAGES: readonly string[] = [
  "circuit-of-the-americas",
  "indianapolis-motor-speedway",
  "kansas-speedway",
  "nashville-superspeedway",
  "phoenix-raceway",
  "world-wide-technology-raceway-gateway"
]
