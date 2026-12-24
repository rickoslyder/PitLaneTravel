import type { Circuit } from "@/lib/companion/schemas"
import {
  IANA_TZDB_ZONE1970,
  KMI_STAVELOT_CLIMATE,
  SPA_GP_FAQS,
  SPA_GP_HOME
} from "@/data/companion/sources"

/**
 * Reference circuit: Circuit de Spa-Francorchamps (slug matches
 * content/circuit-hubs/circuit-de-spa-francorchamps.json).
 *
 * - Coordinates: the organiser's published event location.
 * - Climate: KMI/IRM municipal normals for Stavelot, 1991-2020. The circuit
 *   sits in Stavelot municipality; these are not readings taken at the track.
 * - Bag policy: the organiser's published rules for its F1 weekend. It
 *   publishes a prohibited and allowed items list and no bag size limit.
 */
const climateMonths: Circuit["climate"]["months"] = [
  {
    month: 1,
    mean_c: 1.3,
    mean_max_c: 3.9,
    mean_min_c: -1.4,
    precipitation_mm: 116.9,
    rain_days_1mm: 15.3,
    rain_days_10mm: 3.9
  },
  {
    month: 2,
    mean_c: 1.7,
    mean_max_c: 5.0,
    mean_min_c: -1.7,
    precipitation_mm: 98.0,
    rain_days_1mm: 13.5,
    rain_days_10mm: 3.3
  },
  {
    month: 3,
    mean_c: 4.6,
    mean_max_c: 8.9,
    mean_min_c: 0.3,
    precipitation_mm: 93.6,
    rain_days_1mm: 13.3,
    rain_days_10mm: 2.7
  },
  {
    month: 4,
    mean_c: 8.0,
    mean_max_c: 13.3,
    mean_min_c: 2.7,
    precipitation_mm: 67.6,
    rain_days_1mm: 10.3,
    rain_days_10mm: 2.0
  },
  {
    month: 5,
    mean_c: 11.8,
    mean_max_c: 17.0,
    mean_min_c: 6.5,
    precipitation_mm: 82.4,
    rain_days_1mm: 11.9,
    rain_days_10mm: 2.6
  },
  {
    month: 6,
    mean_c: 14.8,
    mean_max_c: 19.9,
    mean_min_c: 9.7,
    precipitation_mm: 88.6,
    rain_days_1mm: 11.7,
    rain_days_10mm: 2.8
  },
  {
    month: 7,
    mean_c: 16.8,
    mean_max_c: 21.9,
    mean_min_c: 11.7,
    precipitation_mm: 101.5,
    rain_days_1mm: 12.3,
    rain_days_10mm: 3.2
  },
  {
    month: 8,
    mean_c: 16.4,
    mean_max_c: 21.6,
    mean_min_c: 11.2,
    precipitation_mm: 104.7,
    rain_days_1mm: 12.0,
    rain_days_10mm: 3.4
  },
  {
    month: 9,
    mean_c: 13.0,
    mean_max_c: 17.8,
    mean_min_c: 8.1,
    precipitation_mm: 91.7,
    rain_days_1mm: 11.2,
    rain_days_10mm: 2.8
  },
  {
    month: 10,
    mean_c: 9.3,
    mean_max_c: 13.1,
    mean_min_c: 5.5,
    precipitation_mm: 90.6,
    rain_days_1mm: 12.5,
    rain_days_10mm: 2.9
  },
  {
    month: 11,
    mean_c: 5.0,
    mean_max_c: 7.9,
    mean_min_c: 2.3,
    precipitation_mm: 101.0,
    rain_days_1mm: 14.7,
    rain_days_10mm: 3.2
  },
  {
    month: 12,
    mean_c: 2.0,
    mean_max_c: 4.5,
    mean_min_c: -0.4,
    precipitation_mm: 133.6,
    rain_days_1mm: 17.1,
    rain_days_10mm: 4.3
  }
]

export const circuits: Circuit[] = [
  {
    slug: "circuit-de-spa-francorchamps",
    name: "Circuit de Spa-Francorchamps",
    country_code: "BE",
    coordinates: { lat: 50.437202, lng: 5.971 },
    time_zone: "Europe/Brussels",
    climate: {
      reference_period: "1991-2020",
      station: "Stavelot municipality (KMI/IRM municipal climate statistics)",
      months: climateMonths
    },
    connectivity: {
      free_wifi_on_site: false,
      notes: ["The organiser says there is no Wi-Fi on site."]
    },
    bag_policy: {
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
    },
    sources: [
      SPA_GP_HOME,
      SPA_GP_FAQS,
      KMI_STAVELOT_CLIMATE,
      IANA_TZDB_ZONE1970
    ],
    verified_at: "2026-12-24",
    review_by: "2027-05-01"
  }
]
