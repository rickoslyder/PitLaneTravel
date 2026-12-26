import type { PlugType } from "@/lib/companion/schemas"
import {
  IEC_WORLD_PLUGS,
  INMETRO_NBR_14136,
  THAI_TISI_TIS_166_NOTICE,
  THAI_TIS_166_2549_TEXT,
  US_ITA_ELECTRIC_CURRENT_ABROAD
} from "@/data/companion/sources"

/**
 * All fifteen plug types, A to O. A to G were verified for the Belgium
 * reference country. D and H to N are checked for where they are used against
 * the U.S. Commerce Department's Electric Current Abroad tables, and O against
 * the Thai Industrial Standards Institute notice for TIS 166-2549. Pin and
 * blade dimensions that no source here publishes stay null, so the SVG
 * generator leaves them parametric rather than guess.
 *
 * Records for D and H to N describe pin count, pin shape and earthing only.
 * They carry a shorter review window than A to G because the IEC pages that
 * define the lettering could not be read when they were written.
 */
const verified_at = "2026-12-24"
const review_by = "2027-12-24"
const sources = [IEC_WORLD_PLUGS]
const shortReviewBy = "2027-03-24"
const usageSources = [US_ITA_ELECTRIC_CURRENT_ABROAD]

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
  },
  {
    letter: "D",
    geometry: {
      pins: [
        { role: "line_neutral", count: 2, shape: "round", ...none },
        { role: "earth", count: 1, shape: "round", ...none }
      ],
      pin_centre_distance_mm: null,
      earth: "plug_pin"
    },
    rated_current_a: null,
    typical_mains: null,
    common_origins: {
      country_codes: ["IN", "NP", "NA", "PK"],
      note: "Three round pins in a triangle."
    },
    sources: usageSources,
    verified_at,
    review_by: shortReviewBy
  },
  {
    letter: "H",
    geometry: {
      pins: [
        { role: "line_neutral", count: 2, shape: "flat_blade", ...none },
        { role: "earth", count: 1, shape: "flat_blade", ...none }
      ],
      pin_centre_distance_mm: null,
      earth: "plug_blade"
    },
    rated_current_a: null,
    typical_mains: null,
    common_origins: {
      country_codes: ["IL"],
      note: "Three flat pins in a Y layout, used in Israel."
    },
    sources: usageSources,
    verified_at,
    review_by: shortReviewBy
  },
  {
    letter: "I",
    geometry: {
      pins: [
        { role: "line_neutral", count: 2, shape: "flat_blade", ...none },
        { role: "earth", count: 1, shape: "flat_blade", ...none }
      ],
      pin_centre_distance_mm: null,
      earth: "plug_blade"
    },
    rated_current_a: null,
    typical_mains: null,
    common_origins: {
      country_codes: ["AR", "AU", "CN", "NZ"],
      note: "Two flat blades set at an angle in a V, plus a flat earth blade."
    },
    sources: usageSources,
    verified_at,
    review_by: shortReviewBy
  },
  {
    letter: "J",
    geometry: {
      pins: [
        { role: "line_neutral", count: 2, shape: "round", ...none },
        { role: "earth", count: 1, shape: "round", ...none }
      ],
      pin_centre_distance_mm: null,
      earth: "plug_pin"
    },
    rated_current_a: null,
    typical_mains: null,
    common_origins: {
      country_codes: ["CH", "LI"],
      note: "Three round pins with the earth pin off centre. Type C plugs fit Type J sockets."
    },
    sources: usageSources,
    verified_at,
    review_by: shortReviewBy
  },
  {
    letter: "K",
    geometry: {
      pins: [
        { role: "line_neutral", count: 2, shape: "round", ...none },
        { role: "earth", count: 1, shape: "round", ...none }
      ],
      pin_centre_distance_mm: null,
      earth: "plug_pin"
    },
    rated_current_a: null,
    typical_mains: null,
    common_origins: {
      country_codes: ["DK", "GL", "FO"],
      note: "Two round pins plus an earth pin on the plug. Type C plugs fit Type K sockets."
    },
    sources: usageSources,
    verified_at,
    review_by: shortReviewBy
  },
  {
    letter: "L",
    geometry: {
      pins: [
        { role: "line_neutral", count: 2, shape: "round", ...none },
        { role: "earth", count: 1, shape: "round", ...none }
      ],
      pin_centre_distance_mm: null,
      earth: "plug_pin"
    },
    rated_current_a: null,
    typical_mains: null,
    common_origins: {
      country_codes: ["IT", "CL", "SM"],
      note: "Three round pins in a row. Italy uses a smaller and a larger version."
    },
    sources: usageSources,
    verified_at,
    review_by: shortReviewBy
  },
  {
    letter: "M",
    geometry: {
      pins: [
        { role: "line_neutral", count: 2, shape: "round", ...none },
        { role: "earth", count: 1, shape: "round", ...none }
      ],
      pin_centre_distance_mm: null,
      earth: "plug_pin"
    },
    rated_current_a: null,
    typical_mains: null,
    common_origins: {
      country_codes: ["ZA", "IN", "NP", "LK"],
      note: "Three large round pins in a triangle, a bigger version of Type D."
    },
    sources: usageSources,
    verified_at,
    review_by: shortReviewBy
  },
  {
    letter: "N",
    geometry: {
      pins: [
        { role: "line_neutral", count: 2, shape: "round", ...none },
        { role: "earth", count: 1, shape: "round", ...none }
      ],
      pin_centre_distance_mm: null,
      earth: "plug_pin"
    },
    rated_current_a: null,
    typical_mains: null,
    common_origins: {
      country_codes: ["BR", "ZA"],
      note: "Brazil's NBR 14136 plug: three round pins, in smaller and larger ratings. Type C plugs fit Type N sockets."
    },
    sources: [INMETRO_NBR_14136, ...usageSources],
    verified_at,
    review_by: shortReviewBy
  },
  {
    letter: "O",
    geometry: {
      pins: [
        { role: "line_neutral", count: 2, shape: "round", ...none },
        { role: "earth", count: 1, shape: "round", ...none }
      ],
      pin_centre_distance_mm: null,
      earth: "plug_pin"
    },
    rated_current_a: 16,
    typical_mains: null,
    common_origins: {
      country_codes: ["TH"],
      note: "Thailand's three-pin plug under TIS 166-2549, which covers plugs up to 250 V and 16 A."
    },
    sources: [THAI_TISI_TIS_166_NOTICE, THAI_TIS_166_2549_TEXT],
    verified_at,
    review_by: "2027-12-24"
  }
]
