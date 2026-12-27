import type { Source } from "@/lib/companion/provenance"

/**
 * Sources behind the packing lists, climate profiles, circuit notes and race
 * calendar. Each page was read on December 24, 2026.
 */

/** Day every record in the packing layer was read against its sources. */
export const PACKING_VERIFIED_AT = "2026-12-24"

/** Climate normals change slowly: read them again in a year. */
export const CLIMATE_REVIEW_BY = "2027-12-31"

/** Bag rules are republished for each edition: read them again in a quarter. */
export const BAG_POLICY_REVIEW_BY = "2027-03-31"

/** The base list and its sources hold until the cited pages change. */
export const UNIVERSAL_LIST_REVIEW_BY = "2027-06-30"

// ---------------------------------------------------------------------------
// Climate normals
// ---------------------------------------------------------------------------

export const NOAA_GHCND_DATASET: Source = {
  url: "https://www.ncei.noaa.gov/products/land-based-station/global-historical-climatology-network-daily",
  publisher: "NOAA National Centers for Environmental Information (NCEI)",
  licence:
    "NOAA NCEI open data (GHCN-Daily). Cite Menne et al. (2012), doi:10.7289/V5D21VHZ."
}

/** The daily record of one GHCN-Daily station, the file the normals were computed from. */
export function ghcnStationSource(stationId: string): Source {
  return {
    url: `https://www.ncei.noaa.gov/data/global-historical-climatology-network-daily/access/${stationId}.csv`,
    publisher: "NOAA National Centers for Environmental Information (NCEI)",
    licence:
      "NOAA NCEI open data (GHCN-Daily). Cite Menne et al. (2012), doi:10.7289/V5D21VHZ.",
    fetched_at: PACKING_VERIFIED_AT
  }
}

export const NASA_POWER_DAILY_POINT: Source = {
  url: "https://power.larc.nasa.gov/api/temporal/daily/point",
  publisher:
    "NASA Prediction Of Worldwide Energy Resources (POWER) Project, Langley Research Center",
  licence:
    "NASA POWER data (MERRA-2), daily API v2.10.6, accessed December 24, 2026. Free to use with the POWER reference given at power.larc.nasa.gov/docs/referencing.",
  fetched_at: PACKING_VERIFIED_AT
}

// ---------------------------------------------------------------------------
// Race calendar
// ---------------------------------------------------------------------------

export const F1_CALENDAR_2027: Source = {
  url: "https://www.formula1.com/en/racing/2027",
  publisher: "Formula 1",
  licence: "© Formula 1. Facts cited with attribution."
}

export const FIAWEC_CALENDAR_2027: Source = {
  url: "https://www.fiawec.com/en/news/fia-wec-reveals-nine-round-2027-calendar-as-series-expands/13598",
  publisher: "FIA World Endurance Championship",
  licence: "© FIA WEC. Facts cited with attribution."
}

export const MOTOGP_CALENDAR_2027: Source = {
  url: "https://www.motogp.com/en/calendar/2027",
  publisher: "MotoGP (Dorna Sports)",
  licence: "© Dorna Sports. Facts cited with attribution."
}

export const MOTOGP_CALENDAR_ANNOUNCEMENT_2027: Source = {
  url: "https://www.motogp.com/en/news/2026/06/20/2027-motogp-calendar-revealed/1092589",
  publisher: "MotoGP (Dorna Sports)",
  licence: "© Dorna Sports. Facts cited with attribution."
}

export const FORMULA_E_CALENDAR_2027: Source = {
  url: "https://www.fiaformulae.com/en/calendar",
  publisher: "ABB FIA Formula E World Championship",
  licence: "© Formula E. Facts cited with attribution."
}

export const INDYCAR_SCHEDULE_2027: Source = {
  url: "https://www.indycar.com/Schedule",
  publisher: "INDYCAR",
  licence: "© INDYCAR. Facts cited with attribution."
}

export const NASCAR_SCHEDULE_2027: Source = {
  url: "https://cf.nascar.com/cacher/2027/race_list_basic.json",
  publisher: "NASCAR",
  licence: "© NASCAR. Facts cited with attribution."
}

// ---------------------------------------------------------------------------
// Universal base list
// ---------------------------------------------------------------------------

export const FCDO_FOREIGN_TRAVEL_ADVICE: Source = {
  url: "https://www.gov.uk/foreign-travel-advice",
  publisher: "Foreign, Commonwealth & Development Office (UK)",
  licence: "Open Government Licence v3.0"
}

export const FCDO_TRAVEL_INSURANCE: Source = {
  url: "https://www.gov.uk/guidance/foreign-travel-insurance",
  publisher: "Foreign, Commonwealth & Development Office (UK)",
  licence: "Open Government Licence v3.0"
}

export const NHS_SUN_SAFETY: Source = {
  url: "https://www.nhs.uk/live-well/seasonal-health/sunscreen-and-sun-safety/",
  publisher: "National Health Service (NHS England)",
  licence: "Open Government Licence v3.0"
}

export const NHS_HEARING_LOSS: Source = {
  url: "https://www.nhs.uk/conditions/hearing-loss/",
  publisher: "National Health Service (NHS England)",
  licence: "Open Government Licence v3.0"
}

// ---------------------------------------------------------------------------
// Official circuit and promoter pages (bag policies and venue notes)
// ---------------------------------------------------------------------------

export const OFFICIAL_BAHRAIN_INTERNATIONAL_CIRCUIT: Source = {
  url: "https://www.bahraingp.com/blog/events/terms-and-conditions-f1-2027/",
  publisher: "Bahrain International Circuit",
  licence: "© Bahrain International Circuit. Facts cited with attribution."
}

export const OFFICIAL_SUZUKA_INTERNATIONAL_RACING_COURSE: Source = {
  url: "https://www.suzukacircuit.jp/eng/f1/ticket/readme.html",
  publisher: "Suzuka Circuit",
  licence: "© Suzuka Circuit. Facts cited with attribution."
}

export const OFFICIAL_SUZUKA_INTERNATIONAL_RACING_COURSE_2: Source = {
  url: "https://www.suzukacircuit.jp/eng/f1/guide/style/",
  publisher: "Suzuka Circuit",
  licence: "© Suzuka Circuit. Facts cited with attribution."
}

export const OFFICIAL_SUZUKA_INTERNATIONAL_RACING_COURSE_3: Source = {
  url: "https://www.formula1.com/en/latest/article/helpful-information-when-visiting-the-suzuka-circuit-for-the-japanese-grand.4Q6DbFNUZHbda1E9OHNPGW",
  publisher: "Formula 1",
  licence: "© Formula 1. Facts cited with attribution."
}

export const OFFICIAL_SHANGHAI_INTERNATIONAL_CIRCUIT: Source = {
  url: "https://www.formula1.com/en/latest/article/helpful-information-when-visiting-the-shanghai-international-circuit-for-the-chinese-grand-prix.5fZ7hgCOeEJQzeEwIj68sK",
  publisher: "Formula 1",
  licence: "© Formula 1. Facts cited with attribution."
}

export const OFFICIAL_ALBERT_PARK_CIRCUIT: Source = {
  url: "https://resources.agpc.pulselive.com/agpc/document/2026/09/28/3d365bbc-e87a-4f1b-a188-23eabcea06d5/GP27-Attendance-Conditions-28.09.2026-.pdf",
  publisher: "Australian Grand Prix Corporation",
  licence: "© Australian Grand Prix Corporation. Facts cited with attribution."
}

export const OFFICIAL_ALBERT_PARK_CIRCUIT_2: Source = {
  url: "https://www.formula1.com/en/latest/article/helpful-information-when-visiting-albert-park-grand-prix-circuit-for-the.5qi4coWrcmVz97WLIotHAW",
  publisher: "Formula 1",
  licence: "© Formula 1. Facts cited with attribution."
}

export const OFFICIAL_SILVERSTONE_CIRCUIT: Source = {
  url: "https://www.silverstone.co.uk/news/what-can-you-take-silverstone-2026-formula-1-british-grand-prix",
  publisher: "Silverstone Circuit",
  licence: "© Silverstone Circuit. Facts cited with attribution."
}

export const OFFICIAL_SILVERSTONE_CIRCUIT_2: Source = {
  url: "https://www.silverstone.co.uk/events/british-grand-prix-motogp/getting-here",
  publisher: "Silverstone Circuit",
  licence: "© Silverstone Circuit. Facts cited with attribution."
}

export const OFFICIAL_BRANDS_HATCH: Source = {
  url: "https://www.brandshatch.co.uk/about/security",
  publisher: "Brands Hatch (Motorsport Vision)",
  licence: "© Brands Hatch (Motorsport Vision). Facts cited with attribution."
}

export const OFFICIAL_BRANDS_HATCH_2: Source = {
  url: "https://www.brandshatch.co.uk/about/faqs",
  publisher: "Brands Hatch (Motorsport Vision)",
  licence: "© Brands Hatch (Motorsport Vision). Facts cited with attribution."
}

export const OFFICIAL_CIRCUIT_ZANDVOORT: Source = {
  url: "https://circuit-zandvoort.b-cdn.net/production/Circuit-Zandvoort-Houserules-v3.3.pdf",
  publisher: "Circuit Zandvoort",
  licence: "© Circuit Zandvoort. Facts cited with attribution."
}

export const OFFICIAL_CIRCUIT_DE_LA_SARTHE: Source = {
  url: "https://assets.lemans.org/explorer/pdf/entreprises/reglements-interieur/rules-and-regulations-of-the-le-mans-circuits.pdf",
  publisher: "Automobile Club de l'Ouest",
  licence: "© Automobile Club de l'Ouest. Facts cited with attribution."
}

export const OFFICIAL_CIRCUIT_DE_LA_SARTHE_2: Source = {
  url: "https://www.24h-lemans.com/en/news/92nd-24-hours-of-le-mans-how-to-get-to-the-circuit-58609",
  publisher: "24 Hours of Le Mans (ACO)",
  licence: "© 24 Hours of Le Mans (ACO). Facts cited with attribution."
}

export const OFFICIAL_AUTODROMO_ENZO_E_DINO_FERRARI: Source = {
  url: "https://www.autodromoimola.it/wp-content/uploads/2025/03/Regolamento_Generale_Autodromo.pdf",
  publisher: "Formula Imola S.p.A. (Autodromo Enzo e Dino Ferrari)",
  licence:
    "© Formula Imola S.p.A. (Autodromo Enzo e Dino Ferrari). Facts cited with attribution."
}

export const OFFICIAL_CIRCUIT_DE_BARCELONA_CATALUNYA: Source = {
  url: "https://www.circuitcat.com/en/how-to-get-to/",
  publisher: "Circuit de Barcelona-Catalunya",
  licence: "© Circuit de Barcelona-Catalunya. Facts cited with attribution."
}

export const OFFICIAL_CIRCUIT_DE_BARCELONA_CATALUNYA_2: Source = {
  url: "https://www.circuitcat.com/wp-content/uploads/2025/02/FAQS_F125_ENG.pdf",
  publisher: "Circuit de Barcelona-Catalunya",
  licence: "© Circuit de Barcelona-Catalunya. Facts cited with attribution."
}

export const OFFICIAL_CIRCUITO_DE_JEREZ_ANGEL_NIETO: Source = {
  url: "https://circuitodejerez.com/motogp-2027/",
  publisher: "Circuito de Jerez – Ángel Nieto",
  licence: "© Circuito de Jerez – Ángel Nieto. Facts cited with attribution."
}

export const OFFICIAL_AUTODROMO_INTERNAZIONALE_DEL_MUGELLO: Source = {
  url: "https://mugellocircuit.com/en/news-records/261-motogp-what-is-important-to-know",
  publisher: "Mugello Circuit",
  licence: "© Mugello Circuit. Facts cited with attribution."
}

export const OFFICIAL_AUTODROMO_INTERNAZIONALE_DEL_MUGELLO_2: Source = {
  url: "https://mugellocircuit.com/en/76-faq",
  publisher: "Mugello Circuit",
  licence: "© Mugello Circuit. Facts cited with attribution."
}

export const OFFICIAL_CIRCUIT_GILLES_VILLENEUVE: Source = {
  url: "https://gpcanada.ca/en/event/frequently-asked-questions/",
  publisher: "Grand Prix du Canada (Circuit Gilles Villeneuve)",
  licence:
    "© Grand Prix du Canada (Circuit Gilles Villeneuve). Facts cited with attribution."
}

export const OFFICIAL_CIRCUIT_GILLES_VILLENEUVE_2: Source = {
  url: "https://gpcanada.ca/wp-content/uploads/2026/05/guide-du-visiteur-2026-en-1.pdf",
  publisher: "Grand Prix du Canada (Circuit Gilles Villeneuve)",
  licence:
    "© Grand Prix du Canada (Circuit Gilles Villeneuve). Facts cited with attribution."
}

export const OFFICIAL_CIRCUIT_OF_THE_AMERICAS: Source = {
  url: "https://circuitoftheamericas.com/venue-policies/",
  publisher: "Circuit of The Americas",
  licence: "© Circuit of The Americas. Facts cited with attribution."
}

export const OFFICIAL_CIRCUIT_OF_THE_AMERICAS_2: Source = {
  url: "https://circuitoftheamericas.com/event/f1/know-before-you-go/",
  publisher: "Circuit of The Americas",
  licence: "© Circuit of The Americas. Facts cited with attribution."
}

export const OFFICIAL_MIAMI_INTERNATIONAL_AUTODROME: Source = {
  url: "https://f1miamigp.com/policies/",
  publisher: "Formula 1 Miami Grand Prix",
  licence: "© Formula 1 Miami Grand Prix. Facts cited with attribution."
}

export const OFFICIAL_MIAMI_INTERNATIONAL_AUTODROME_2: Source = {
  url: "https://f1miamigp.com/the-circuit/faqs/",
  publisher: "Formula 1 Miami Grand Prix",
  licence: "© Formula 1 Miami Grand Prix. Facts cited with attribution."
}

export const OFFICIAL_STREETS_OF_ST_PETERSBURG: Source = {
  url: "https://gpstpete.com/plan-your-visit/a-z-info-guide",
  publisher: "Firestone Grand Prix of St. Petersburg",
  licence:
    "© Firestone Grand Prix of St. Petersburg. Facts cited with attribution."
}

export const OFFICIAL_STREETS_OF_LONG_BEACH: Source = {
  url: "https://gplb.com/policies",
  publisher: "Acura Grand Prix of Long Beach",
  licence: "© Acura Grand Prix of Long Beach. Facts cited with attribution."
}

export const OFFICIAL_STREETS_OF_LONG_BEACH_2: Source = {
  url: "https://gplb.com/directions",
  publisher: "Acura Grand Prix of Long Beach",
  licence: "© Acura Grand Prix of Long Beach. Facts cited with attribution."
}

export const OFFICIAL_STREETS_OF_ARLINGTON: Source = {
  url: "https://www.gparlington.com/plan-your-visit/gate-regulations",
  publisher: "INDYCAR Grand Prix of Arlington",
  licence: "© INDYCAR Grand Prix of Arlington. Facts cited with attribution."
}

export const OFFICIAL_STREETS_OF_ARLINGTON_2: Source = {
  url: "https://www.gparlington.com/plan-your-visit/atozguide",
  publisher: "INDYCAR Grand Prix of Arlington",
  licence: "© INDYCAR Grand Prix of Arlington. Facts cited with attribution."
}

export const OFFICIAL_STREETS_OF_DETROIT: Source = {
  url: "https://www.detroitgp.com/plan-your-visit/gate-restrictions",
  publisher: "Chevrolet Detroit Grand Prix",
  licence: "© Chevrolet Detroit Grand Prix. Facts cited with attribution."
}

export const OFFICIAL_ROAD_AMERICA: Source = {
  url: "https://www.roadamerica.com/faq",
  publisher: "Road America",
  licence: "© Road America. Facts cited with attribution."
}

export const OFFICIAL_WORLD_WIDE_TECHNOLOGY_RACEWAY_GATEWAY: Source = {
  url: "https://wwtraceway.com/gatewaymsp-gate-guidelines/",
  publisher: "World Wide Technology Raceway",
  licence: "© World Wide Technology Raceway. Facts cited with attribution."
}

export const OFFICIAL_INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE: Source = {
  url: "https://www.indianapolismotorspeedway.com/events/grandprix/plan-ahead/gate-regulations",
  publisher: "Indianapolis Motor Speedway",
  licence: "© Indianapolis Motor Speedway. Facts cited with attribution."
}

export const OFFICIAL_INDIANAPOLIS_MOTOR_SPEEDWAY_2: Source = {
  url: "https://www.indianapolismotorspeedway.com/events/indy500/plan-ahead/gate-regulations",
  publisher: "Indianapolis Motor Speedway",
  licence: "© Indianapolis Motor Speedway. Facts cited with attribution."
}

export const OFFICIAL_CHARLOTTE_MOTOR_SPEEDWAY: Source = {
  url: "https://www.charlottemotorspeedway.com/documents/grandstand-gate-policy-graphic.pdf",
  publisher: "Charlotte Motor Speedway",
  licence: "© Charlotte Motor Speedway. Facts cited with attribution."
}

export const OFFICIAL_NASHVILLE_SUPERSPEEDWAY: Source = {
  url: "https://www.nashvillesuperspeedway.com/events/track-policies/",
  publisher: "Nashville Superspeedway",
  licence: "© Nashville Superspeedway. Facts cited with attribution."
}

export const OFFICIAL_NASHVILLE_SUPERSPEEDWAY_2: Source = {
  url: "https://www.nashvillesuperspeedway.com/events/policies/",
  publisher: "Nashville Superspeedway",
  licence: "© Nashville Superspeedway. Facts cited with attribution."
}

export const OFFICIAL_ECHOPARK_SPEEDWAY: Source = {
  url: "https://www.echoparkspeedway.com/events/policies/",
  publisher: "EchoPark Speedway",
  licence: "© EchoPark Speedway. Facts cited with attribution."
}

export const OFFICIAL_ECHOPARK_SPEEDWAY_2: Source = {
  url: "https://www.echoparkspeedway.com/fans/",
  publisher: "EchoPark Speedway",
  licence: "© EchoPark Speedway. Facts cited with attribution."
}

export const OFFICIAL_LAS_VEGAS_MOTOR_SPEEDWAY: Source = {
  url: "https://www.lvms.com/events/pennzoil-400/fan-info/",
  publisher: "Las Vegas Motor Speedway",
  licence: "© Las Vegas Motor Speedway. Facts cited with attribution."
}

export const OFFICIAL_BRISTOL_MOTOR_SPEEDWAY: Source = {
  url: "https://bristolmotorspeedway.com/events/policies",
  publisher: "Bristol Motor Speedway",
  licence: "© Bristol Motor Speedway. Facts cited with attribution."
}

export const OFFICIAL_TEXAS_MOTOR_SPEEDWAY: Source = {
  url: "https://www.texasmotorspeedway.com/events/policies",
  publisher: "Texas Motor Speedway",
  licence: "© Texas Motor Speedway. Facts cited with attribution."
}

export const OFFICIAL_TEXAS_MOTOR_SPEEDWAY_2: Source = {
  url: "https://texasmotorspeedway.com/fans",
  publisher: "Texas Motor Speedway",
  licence: "© Texas Motor Speedway. Facts cited with attribution."
}

export const OFFICIAL_DOVER_MOTOR_SPEEDWAY: Source = {
  url: "https://www.dovermotorspeedway.com/events/policies/",
  publisher: "Dover Motor Speedway",
  licence: "© Dover Motor Speedway. Facts cited with attribution."
}

export const OFFICIAL_POCONO_RACEWAY: Source = {
  url: "https://www.poconoraceway.com/?p=6134",
  publisher: "Pocono Raceway",
  licence: "© Pocono Raceway. Facts cited with attribution."
}
