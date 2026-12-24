/**
 * Plug letters and the deterministic adapter guidance derived from them.
 * Guidance is computed from plug letters, voltage and frequency, never
 * hand-written, so stored guidance cannot drift from the plug data.
 */

export const PLUG_LETTERS = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O"
] as const

export type PlugLetter = (typeof PLUG_LETTERS)[number]

export const ADAPTER_ORIGINS = ["UK", "US", "EU"] as const
export type AdapterOrigin = (typeof ADAPTER_ORIGINS)[number]

/** What a typical traveller from each origin carries. */
export const ORIGIN_PROFILES: Record<
  AdapterOrigin,
  {
    plugs: readonly PlugLetter[]
    nominalVoltage: number
    frequencyHz: number
  }
> = {
  UK: { plugs: ["G"], nominalVoltage: 230, frequencyHz: 50 },
  US: { plugs: ["A", "B"], nominalVoltage: 120, frequencyHz: 60 },
  EU: { plugs: ["C", "E", "F"], nominalVoltage: 230, frequencyHz: 50 }
}

/**
 * Sockets that accept each plug, beyond the same letter. Deliberately
 * conservative: the IEC states Type C plugs fit E, F, J, K and N sockets.
 * Anything not listed is treated as not fitting, which errs towards telling
 * the traveller to bring an adapter.
 */
const EXTRA_SOCKET_FIT: Partial<Record<PlugLetter, readonly PlugLetter[]>> = {
  C: ["E", "F", "J", "K", "N"]
}

export type AdapterGuidance = {
  adapter_needed: boolean
  /** Plug letters to look for on an adapter. Empty when none is needed. */
  adapter_plug_types: PlugLetter[]
  voltage: "same" | "check_device_rating"
  frequency: "same" | "check_device_rating"
}

export type AdapterGuidanceByOrigin = Record<AdapterOrigin, AdapterGuidance>

export type DestinationElectricity = {
  plugTypes: readonly PlugLetter[]
  nominalVoltages: readonly number[]
  frequenciesHz: readonly number[]
}

const VOLTAGE_TOLERANCE = 0.1

export function plugFitsSocket(plug: PlugLetter, socket: PlugLetter): boolean {
  return plug === socket || (EXTRA_SOCKET_FIT[plug]?.includes(socket) ?? false)
}

export function deriveAdapterGuidance(
  destination: DestinationElectricity
): AdapterGuidanceByOrigin {
  const result = {} as AdapterGuidanceByOrigin
  for (const origin of ADAPTER_ORIGINS) {
    const profile = ORIGIN_PROFILES[origin]
    const fits = profile.plugs.some(plug =>
      destination.plugTypes.some(socket => plugFitsSocket(plug, socket))
    )
    const sameVoltage = destination.nominalVoltages.some(
      volts =>
        Math.abs(volts - profile.nominalVoltage) / profile.nominalVoltage <=
        VOLTAGE_TOLERANCE
    )
    const sameFrequency = destination.frequenciesHz.includes(
      profile.frequencyHz
    )
    result[origin] = {
      adapter_needed: !fits,
      adapter_plug_types: fits ? [] : [...destination.plugTypes],
      voltage: sameVoltage ? "same" : "check_device_rating",
      frequency: sameFrequency ? "same" : "check_device_rating"
    }
  }
  return result
}
