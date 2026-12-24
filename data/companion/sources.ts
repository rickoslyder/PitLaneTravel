import type { Source } from "@/lib/companion/provenance"

/**
 * Official sources reused across companion records. Each one was read on the
 * `verified_at` day of the records that cite it.
 */

export const IEC_WORLD_PLUGS: Source = {
  url: "https://www.iec.ch/world-plugs",
  publisher: "International Electrotechnical Commission (IEC)",
  licence: "© IEC. Facts cited with attribution; page text not reproduced."
}

export const ECB_EURO_AREA: Source = {
  url: "https://www.ecb.europa.eu/euro/intro/html/map.en.html",
  publisher: "European Central Bank",
  licence:
    "© European Central Bank. Reuse permitted with the source acknowledged."
}

export const IANA_TZDB_ZONE1970: Source = {
  url: "https://data.iana.org/time-zones/tzdb/zone1970.tab",
  publisher: "Internet Assigned Numbers Authority (IANA)",
  licence: "Public domain (tz database)"
}

export const BELGIUM_112: Source = {
  url: "https://112.be/en",
  publisher: "Federal Public Service Home Affairs, Belgium (112.be)",
  licence: "© FPS Home Affairs. Facts cited with attribution."
}

export const FCDO_BELGIUM_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/belgium/getting-help",
  publisher: "Foreign, Commonwealth & Development Office (UK)",
  licence: "Open Government Licence v3.0"
}

export const FCDO_BELGIUM_SAFETY: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/belgium/safety-and-security",
  publisher: "Foreign, Commonwealth & Development Office (UK)",
  licence: "Open Government Licence v3.0"
}

export const SPA_GP_HOME: Source = {
  url: "https://www.spagrandprix.com/en",
  publisher: "Spa Grand Prix (Belgian Grand Prix organiser)",
  licence: "© Spa Grand Prix. Facts cited with attribution."
}

export const SPA_GP_FAQS: Source = {
  url: "https://www.spagrandprix.com/en/faqs",
  publisher: "Spa Grand Prix (Belgian Grand Prix organiser)",
  licence: "© Spa Grand Prix. Facts cited with attribution."
}

export const KMI_STAVELOT_CLIMATE: Source = {
  url: "https://www.meteo.be/resources/climatology/climateCity/pdf/climate_INS63073_9120_nl.pdf",
  publisher: "Royal Meteorological Institute of Belgium (KMI/IRM)",
  licence:
    "© KMI/IRM. Source must be credited; the data may not be used to provide meteorological or climatological services."
}
