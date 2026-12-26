import { formatDistanceKm } from "@/lib/format-distance"
import type { Circuit } from "@/lib/companion/schemas"
import { circuitClimates } from "@/data/companion/circuit-climate"
import {
  IANA_TZDB_ZONE1970,
  SPA_GP_FAQS,
  SPA_GP_HOME
} from "@/data/companion/sources"

/**
 * Reference circuit: Circuit de Spa-Francorchamps (slug matches
 * content/circuit-hubs/circuit-de-spa-francorchamps.json).
 *
 * - Coordinates: the organiser's published event location.
 * - Climate: historical normals for 1991-2020 from the nearest NOAA GHCN-Daily
 *   station with complete records (see circuit-climate.ts). They are not
 *   readings taken at the track and never a forecast.
 * - Bag policy: the organiser's published rules for its F1 weekend. It
 *   publishes a prohibited and allowed items list and no bag size limit.
 */
const spaClimate = circuitClimates.find(
  climate => climate.circuit_slug === "circuit-de-spa-francorchamps"
)
if (!spaClimate) throw new Error("missing Spa-Francorchamps climate profile")

/** The organiser's published rules for its F1 weekend, also read by the packing layer. */
export const SPA_BAG_POLICY: Circuit["bag_policy"] = {
  event_scope: "Belgian Grand Prix weekend, as published by the organiser",
  size_limit: { status: "none_published" },
  prohibited_items: [
    "Alcohol",
    "Glass bottles or glass containers",
    "Opened plastic bottles",
    "Tents",
    "Firearms, bladed weapons or other dangerous objects",
    "Smoke flares and distress flares",
    "Glue",
    "Coloured powder",
    "Padlocks",
    "High-visibility vests (authorised staff only)",
    "Bicycles, scooters or motorcycles",
    "Drugs",
    "Flags large enough to block others' view",
    "Flags with poles",
    "Ladders",
    "Barbecues or any fire-making equipment",
    "Drones",
    "Confetti",
    "Parasols",
    "Electrical equipment that needs a generator",
    "Animals (guide dogs and assistance dogs excepted)",
    "Handcuffs",
    "Ropes",
    "PVC pipes",
    "Carabiners",
    "Other items that could be used for disruptive protest actions"
  ],
  allowed_items: [
    "Cameras (personal use only)",
    "Portable radio",
    "Food for personal consumption",
    "Small flags and small banners that do not block the view",
    "Pushchairs, walkers and wheelchairs",
    "Sealed plastic bottles",
    "Empty reusable water bottles"
  ]
}

export const circuits: Circuit[] = [
  {
    slug: "circuit-de-spa-francorchamps",
    name: "Circuit de Spa-Francorchamps",
    country_code: "BE",
    coordinates: { lat: 50.437202, lng: 5.971 },
    time_zone: "Europe/Brussels",
    climate: {
      reference_period: spaClimate.reference_period,
      station: `${spaClimate.station.name} (NOAA GHCN-Daily ${spaClimate.station.id}), ${formatDistanceKm(spaClimate.station.distance_km)} from the circuit`,
      months: spaClimate.months
    },
    connectivity: {
      free_wifi_on_site: false,
      notes: ["The organiser says there is no Wi-Fi on site."]
    },
    bag_policy: SPA_BAG_POLICY,
    sources: [
      SPA_GP_HOME,
      SPA_GP_FAQS,
      ...spaClimate.sources,
      IANA_TZDB_ZONE1970
    ],
    verified_at: "2026-12-24",
    review_by: "2027-05-01"
  }
]
