/**
 * Parse the free-text voltage and frequency strings used by `world_plugs`
 * (non-breaking spaces, lists, ranges) into numbers, keeping the raw text.
 */

export type ParsedVoltage = {
  /** The input exactly as received. */
  raw: string
  /** Every distinct nominal voltage mentioned, ascending. Ranges add both ends. */
  nominal_v: number[]
  min_v: number
  max_v: number
}

export type ParsedFrequency = {
  raw: string
  /** Distinct frequencies, ascending. Only 50 and 60 Hz are accepted. */
  hz: number[]
}

const SPACE_LIKE = /[\u00a0\u2007\u202f\u2009]/g

export function cleanElectricityText(value: string): string {
  return value.replace(SPACE_LIKE, " ").replace(/\s+/g, " ").trim()
}

const VOLTAGE_TOKEN = /(\d{2,3})(?:\s*(?:-|–|—|to)\s*(\d{2,3}))?/gi

export function parseVoltage(raw: string): ParsedVoltage | null {
  const text = cleanElectricityText(raw)
  if (!/\d/.test(text)) return null
  const found = new Set<number>()
  for (const match of text.matchAll(VOLTAGE_TOKEN)) {
    for (const part of [match[1], match[2]]) {
      if (part === undefined) continue
      const volts = Number(part)
      if (volts < 90 || volts > 480) return null
      found.add(volts)
    }
  }
  if (found.size === 0) return null
  const nominal = [...found].sort((a, b) => a - b)
  return {
    raw,
    nominal_v: nominal,
    min_v: nominal[0],
    max_v: nominal[nominal.length - 1]
  }
}

export function parseFrequency(raw: string): ParsedFrequency | null {
  const text = cleanElectricityText(raw)
  const found = new Set<number>()
  for (const match of text.matchAll(/(\d{2,3})/g)) {
    const hz = Number(match[1])
    if (hz !== 50 && hz !== 60) return null
    found.add(hz)
  }
  if (found.size === 0) return null
  return { raw, hz: [...found].sort((a, b) => a - b) }
}
