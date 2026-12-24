import type { PlugType } from "@/lib/companion/schemas"
import { IEC_WORLD_PLUGS } from "@/data/companion/sources"

/**
 * Reference plug types: the ones a UK, US or EU traveller meets in Belgium
 * (A, B, C, E, F, G). Dimensions the IEC pages do not publish stay null so the
 * SVG generator knows to leave them parametric rather than guess.
 */
const verified_at = "2026-12-24"
const review_by = "2027-12-24"
const sources = [IEC_WORLD_PLUGS]

const none = {
  diameter_mm_min: null,
  diameter_mm_max: null,
  width_mm: null,
  length_mm: null
} as const

export const plugTypes: PlugType[] = [
  {
    letter: "A",
    geometry: {
      pins: [{ role: "line_neutral", count: 2, shape: "flat_blade", ...none }],
      pin_centre_distance_mm: null,
      earth: "none"
    },
    rated_current_a: null,
    typical_mains: { voltage_v: [120], frequency_hz: [60] },
    common_origins: {
      country_codes: ["JP", "US"],
      note: "Two flat parallel pins. The US neutral pin is wider than the live pin."
    },
    sources,
    verified_at,
    review_by
  },
  {
    letter: "B",
    geometry: {
      pins: [
        { role: "line_neutral", count: 2, shape: "flat_blade", ...none },
        { role: "earth", count: 1, shape: "round", ...none }
      ],
      pin_centre_distance_mm: null,
      earth: "plug_pin"
    },
    rated_current_a: 15,
    typical_mains: { voltage_v: [120], frequency_hz: [60] },
    common_origins: {
      country_codes: ["US"],
      note: "Type A layout plus a round earth pin."
    },
    sources,
    verified_at,
    review_by
  },
  {
    letter: "C",
    geometry: {
      pins: [
        {
          role: "line_neutral",
          count: 2,
          shape: "round",
          diameter_mm_min: 4.0,
          diameter_mm_max: 4.8,
          width_mm: null,
          length_mm: null
        }
      ],
      pin_centre_distance_mm: 19,
      earth: "none"
    },
    rated_current_a: 2.5,
    typical_mains: { voltage_v: [230], frequency_hz: [50] },
    common_origins: {
      country_codes: ["BE"],
      note: "Used across Europe except the UK, Ireland, Cyprus and Malta. E, F, J, K and N sockets take Type C plugs."
    },
    sources,
    verified_at,
    review_by
  },
  {
    letter: "E",
    geometry: {
      pins: [
        {
          role: "line_neutral",
          count: 2,
          shape: "round",
          diameter_mm_min: 4.8,
          diameter_mm_max: 4.8,
          width_mm: null,
          length_mm: null
        }
      ],
      pin_centre_distance_mm: 19,
      earth: "socket_pin_hole"
    },
    rated_current_a: 16,
    typical_mains: { voltage_v: [230], frequency_hz: [50] },
    common_origins: {
      country_codes: ["BE", "FR", "SK"],
      note: "Two round pins plus a hole for the socket's earth pin."
    },
    sources,
    verified_at,
    review_by
  },
  {
    letter: "F",
    geometry: {
      pins: [
        {
          role: "line_neutral",
          count: 2,
          shape: "round",
          diameter_mm_min: 4.8,
          diameter_mm_max: 4.8,
          width_mm: null,
          length_mm: null
        }
      ],
      pin_centre_distance_mm: 19,
      earth: "side_clips"
    },
    rated_current_a: null,
    typical_mains: null,
    common_origins: {
      country_codes: [],
      note: "Like Type E, with earth clips on the sides in place of the socket's earth pin."
    },
    sources,
    verified_at,
    review_by
  },
  {
    letter: "G",
    geometry: {
      pins: [
        { role: "line", count: 1, shape: "rect_blade", ...none },
        { role: "neutral", count: 1, shape: "rect_blade", ...none },
        { role: "earth", count: 1, shape: "rect_blade", ...none }
      ],
      pin_centre_distance_mm: null,
      earth: "plug_blade"
    },
    rated_current_a: 13,
    typical_mains: { voltage_v: [230], frequency_hz: [50] },
    common_origins: {
      country_codes: ["CY", "GB", "HK", "IE", "MT", "MY", "SG"],
      note: "Three rectangular blades in a triangle. Plugs are fused at 3 A or 13 A, and sockets have shutters on the live and neutral contacts."
    },
    sources,
    verified_at,
    review_by
  }
]
