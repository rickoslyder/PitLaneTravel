export interface TransportInfoRow {
  id: string
  type?: string | null
  name?: string | null
  description?: string | null
  options?: string[] | null
}

export interface TransportInfoDetail {
  label: string
  text: string
}

export interface NormalizedTransportInfo {
  id: string
  mode: string
  label: string
  summary: string | null
  details: TransportInfoDetail[]
  options: string[]
}

const MODE_LABELS: Record<string, string> = {
  public: "Public transport",
  public_transport: "Public transport",
  parking: "Parking",
  taxi: "Taxi",
  shuttle: "Shuttle bus",
  train: "Train",
  rail: "Train",
  helicopter: "Helicopter",
  metro: "Metro",
  mrt: "MRT (metro)",
  rideshare: "Rideshare",
  bicycle: "Cycling",
  monorail: "Monorail",
  car: "Car",
  bus: "Bus",
  walking: "Walking",
  walk: "Walking",
  tram: "Tram",
  ferry: "Ferry",
  boat: "Boat",
  water_taxi: "Water taxi"
}

function sentenceCase(value: string): string {
  const spaced = value.replace(/[_-]+/g, " ").trim()
  if (!spaced) return ""
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

/** Human-readable label for a transport mode or raw key. Never contains "_". */
export function transportModeLabel(key: string | null | undefined): string {
  const normalized = (key ?? "").trim().toLowerCase()
  if (!normalized) return ""
  return MODE_LABELS[normalized] ?? sentenceCase(normalized)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

const isRawKey = (name: string, type: string): boolean =>
  (name === name.toLowerCase() && !/\s/.test(name)) || name === type

export function normalizeTransportInfo(
  row: TransportInfoRow
): NormalizedTransportInfo | null {
  const type = (row.type ?? "").trim()
  const name = (row.name ?? "").trim()
  const mode = (type || name).toLowerCase()

  let summary: string | null = null
  const details: TransportInfoDetail[] = []
  const parsedOptions: string[] = []

  const rawDescription = (row.description ?? "").trim()

  if (rawDescription.startsWith("{")) {
    try {
      const parsed: unknown = JSON.parse(rawDescription)
      if (isRecord(parsed)) {
        for (const [key, value] of Object.entries(parsed)) {
          if (key === "options") {
            if (Array.isArray(value)) {
              for (const item of value) {
                if (typeof item === "string" && item.trim())
                  parsedOptions.push(item.trim())
              }
            }
            continue
          }
          if (key === "description") {
            if (typeof value === "string" && value.trim()) summary = value.trim()
            continue
          }
          if (typeof value === "string" && value.trim()) {
            details.push({ label: transportModeLabel(key), text: value.trim() })
          }
        }
      }
    } catch {
      summary = null
    }
  } else if (rawDescription) {
    summary = rawDescription
  }

  const options: string[] = []
  for (const option of [...parsedOptions, ...(row.options ?? [])]) {
    if (typeof option !== "string") continue
    const trimmed = option.trim()
    if (!trimmed) continue
    if (!options.includes(trimmed)) options.push(trimmed)
  }

  if (!summary && details.length === 0 && options.length === 0) return null

  const label = isRawKey(name, type)
    ? transportModeLabel(name || type)
    : name

  return {
    id: row.id,
    mode,
    label: label || transportModeLabel(mode) || "Transport",
    summary,
    details,
    options
  }
}

export function normalizeTransportList(
  rows: TransportInfoRow[]
): NormalizedTransportInfo[] {
  return rows
    .map(normalizeTransportInfo)
    .filter((row): row is NormalizedTransportInfo => row !== null)
}
