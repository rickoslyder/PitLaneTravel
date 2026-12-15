/**
 * Where each venue of the 2027 Cup schedule is, for the circuit rows of the
 * seed file and for the race pages served from the data files.
 *
 * Each pair is the venue's coordinates as the English Wikipedia article for
 * the venue gives them through its coordinates API
 * (https://en.wikipedia.org/w/api.php?action=query&prop=coordinates&titles=...),
 * read on December 15, 2026, and checked to fall inside the United States. The
 * map pins in data/nascar/venues.ts are ZIP code centres for a national map;
 * these are the venue's own position and are used for the circuit row.
 */

export interface NascarVenueCoordinates {
  latitude: number
  longitude: number
  /** Wikipedia article the pair was read from. */
  sourceUrl: string
  /** Day the coordinates were read, `yyyy-MM-dd`. */
  checkedOn: string
}

export const NASCAR_VENUE_COORDINATES: Record<number, NascarVenueCoordinates> =
  {
    // Darlington Raceway
    4: {
      latitude: 34.29561944,
      longitude: -79.90596111,
      sourceUrl: "https://en.wikipedia.org/wiki/Darlington_Raceway",
      checkedOn: "2026-12-15"
    },
    // Bristol Motor Speedway
    14: {
      latitude: 36.5156,
      longitude: -82.2569,
      sourceUrl: "https://en.wikipedia.org/wiki/Bristol_Motor_Speedway",
      checkedOn: "2026-12-15"
    },
    // Martinsville Speedway
    22: {
      latitude: 36.63388889,
      longitude: -79.85111111,
      sourceUrl: "https://en.wikipedia.org/wiki/Martinsville_Speedway",
      checkedOn: "2026-12-15"
    },
    // Richmond Raceway
    26: {
      latitude: 37.59168889,
      longitude: -77.42091111,
      sourceUrl: "https://en.wikipedia.org/wiki/Richmond_Raceway",
      checkedOn: "2026-12-15"
    },
    // Chicagoland Speedway
    39: {
      latitude: 41.47472222,
      longitude: -88.05722222,
      sourceUrl: "https://en.wikipedia.org/wiki/Chicagoland_Speedway",
      checkedOn: "2026-12-15"
    },
    // Homestead-Miami Speedway
    40: {
      latitude: 25.45194444,
      longitude: -80.40861111,
      sourceUrl:
        "https://en.wikipedia.org/wiki/Homestead%E2%80%93Miami_Speedway",
      checkedOn: "2026-12-15"
    },
    // Kansas Speedway
    41: {
      latitude: 39.11578889,
      longitude: -94.83106111,
      sourceUrl: "https://en.wikipedia.org/wiki/Kansas_Speedway",
      checkedOn: "2026-12-15"
    },
    // Las Vegas Motor Speedway
    42: {
      latitude: 36.27134,
      longitude: -115.01112,
      sourceUrl: "https://en.wikipedia.org/wiki/Las_Vegas_Motor_Speedway",
      checkedOn: "2026-12-15"
    },
    // Texas Motor Speedway
    43: {
      latitude: 33.0375,
      longitude: -97.2847,
      sourceUrl: "https://en.wikipedia.org/wiki/Texas_Motor_Speedway",
      checkedOn: "2026-12-15"
    },
    // World Wide Technology Raceway
    45: {
      latitude: 38.6508,
      longitude: -90.13536944,
      sourceUrl: "https://en.wikipedia.org/wiki/Gateway_Motorsports_Park",
      checkedOn: "2026-12-15"
    },
    // Nashville Superspeedway
    52: {
      latitude: 36.04441944,
      longitude: -86.41261944,
      sourceUrl: "https://en.wikipedia.org/wiki/Nashville_Superspeedway",
      checkedOn: "2026-12-15"
    },
    // Talladega Superspeedway
    82: {
      latitude: 33.56611111,
      longitude: -86.07,
      sourceUrl: "https://en.wikipedia.org/wiki/Talladega_Superspeedway",
      checkedOn: "2026-12-15"
    },
    // Phoenix Raceway
    84: {
      latitude: 33.37475,
      longitude: -112.31115,
      sourceUrl: "https://en.wikipedia.org/wiki/Phoenix_Raceway",
      checkedOn: "2026-12-15"
    },
    // Sonoma Raceway
    99: {
      latitude: 38.16083333,
      longitude: -122.455,
      sourceUrl: "https://en.wikipedia.org/wiki/Sonoma_Raceway",
      checkedOn: "2026-12-15"
    },
    // Dover Motor Speedway
    103: {
      latitude: 39.19,
      longitude: -75.53,
      sourceUrl: "https://en.wikipedia.org/wiki/Dover_Motor_Speedway",
      checkedOn: "2026-12-15"
    },
    // Daytona International Speedway
    105: {
      latitude: 29.18555556,
      longitude: -81.06944444,
      sourceUrl: "https://en.wikipedia.org/wiki/Daytona_International_Speedway",
      checkedOn: "2026-12-15"
    },
    // EchoPark Speedway
    111: {
      latitude: 33.38349444,
      longitude: -84.31785556,
      sourceUrl: "https://en.wikipedia.org/wiki/Atlanta_Motor_Speedway",
      checkedOn: "2026-12-15"
    },
    // Indianapolis Motor Speedway
    123: {
      latitude: 39.79833333,
      longitude: -86.23277778,
      sourceUrl: "https://en.wikipedia.org/wiki/Indianapolis_Motor_Speedway",
      checkedOn: "2026-12-15"
    },
    // Michigan International Speedway
    133: {
      latitude: 42.06638889,
      longitude: -84.24138889,
      sourceUrl:
        "https://en.wikipedia.org/wiki/Michigan_International_Speedway",
      checkedOn: "2026-12-15"
    },
    // New Hampshire Motor Speedway
    138: {
      latitude: 43.36226111,
      longitude: -71.46125,
      sourceUrl: "https://en.wikipedia.org/wiki/New_Hampshire_Motor_Speedway",
      checkedOn: "2026-12-15"
    },
    // Watkins Glen International
    157: {
      latitude: 42.337,
      longitude: -76.927,
      sourceUrl: "https://en.wikipedia.org/wiki/Watkins_Glen_International",
      checkedOn: "2026-12-15"
    },
    // Charlotte Motor Speedway
    162: {
      latitude: 35.3525,
      longitude: -80.6825,
      sourceUrl: "https://en.wikipedia.org/wiki/Charlotte_Motor_Speedway",
      checkedOn: "2026-12-15"
    },
    // North Wilkesboro Speedway
    177: {
      latitude: 36.14222222,
      longitude: -81.0725,
      sourceUrl: "https://en.wikipedia.org/wiki/North_Wilkesboro_Speedway",
      checkedOn: "2026-12-15"
    },
    // Pocono Raceway
    198: {
      latitude: 41.0611,
      longitude: -75.5084,
      sourceUrl: "https://en.wikipedia.org/wiki/Pocono_Raceway",
      checkedOn: "2026-12-15"
    },
    // Iowa Speedway
    206: {
      latitude: 41.67777778,
      longitude: -93.01444444,
      sourceUrl: "https://en.wikipedia.org/wiki/Iowa_Speedway",
      checkedOn: "2026-12-15"
    },
    // Circuit of The Americas
    214: {
      latitude: 30.13277778,
      longitude: -97.64111111,
      sourceUrl: "https://en.wikipedia.org/wiki/Circuit_of_the_Americas",
      checkedOn: "2026-12-15"
    },
    // San Diego Street Course
    221: {
      latitude: 32.69916667,
      longitude: -117.21527778,
      sourceUrl: "https://en.wikipedia.org/wiki/Naval_Base_Coronado",
      checkedOn: "2026-12-15"
    }
  }
