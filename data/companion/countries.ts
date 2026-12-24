import { deriveAdapterGuidance } from "@/lib/companion/plug-guidance"
import type { Country } from "@/lib/companion/schemas"
import {
  BELGIUM_112,
  ECB_EURO_AREA,
  FCDO_BELGIUM_GETTING_HELP,
  IANA_TZDB_ZONE1970,
  IEC_WORLD_PLUGS
} from "@/data/companion/sources"

/**
 * Reference country: Belgium. Plug, voltage and frequency match the
 * `world_plugs` rows for BE (types C and E, 230 V, 50 Hz).
 * Languages, driving side and payment norms are left out until each has an
 * official source behind it.
 */
const belgiumPlugs = {
  plug_types: ["C", "E"],
  voltage: { raw: ["230 V"], nominal_v: [230], min_v: 230, max_v: 230 },
  frequency: { raw: ["50 Hz"], hz: [50] }
} as const satisfies Country["plugs"]

export const countries: Country[] = [
  {
    code: "BE",
    name: "Belgium",
    aliases: ["Belgique", "België", "Belgien"],
    plugs: {
      plug_types: [...belgiumPlugs.plug_types],
      voltage: {
        raw: [...belgiumPlugs.voltage.raw],
        nominal_v: [...belgiumPlugs.voltage.nominal_v],
        min_v: belgiumPlugs.voltage.min_v,
        max_v: belgiumPlugs.voltage.max_v
      },
      frequency: {
        raw: [...belgiumPlugs.frequency.raw],
        hz: [...belgiumPlugs.frequency.hz]
      }
    },
    adapter_guidance: deriveAdapterGuidance({
      plugTypes: belgiumPlugs.plug_types,
      nominalVoltages: belgiumPlugs.voltage.nominal_v,
      frequenciesHz: belgiumPlugs.frequency.hz
    }),
    currency: { code: "EUR", name: "Euro", symbol: "€" },
    time_zones: ["Europe/Brussels"],
    emergency: {
      general: "112",
      police: "101",
      ambulance: "112",
      fire: "112"
    },
    sources: [
      IEC_WORLD_PLUGS,
      ECB_EURO_AREA,
      IANA_TZDB_ZONE1970,
      BELGIUM_112,
      FCDO_BELGIUM_GETTING_HELP
    ],
    verified_at: "2026-12-24",
    review_by: "2027-12-24"
  }
]
