import { circuitHubPath } from "@/lib/circuit-hubs"
import { grandstandPagePath } from "@/lib/circuit-race-links"
import { slugify } from "@/lib/series"

interface IndexCircuit {
  id: string
  name: string
  location: string
  country: string
}

export interface CircuitIndexEntry {
  slug: string
  name: string
  place: string
  hubPath: string | null
  grandstands: { count: number; path: string } | null
}

/** Every circuit with a hub or a grandstand guide, once, in name order. */
export function circuitIndexEntries(
  hubs: readonly IndexCircuit[],
  guided: ReadonlyArray<IndexCircuit & { grandstands: readonly unknown[] }>
): CircuitIndexEntry[] {
  const entries = new Map<string, CircuitIndexEntry>()
  const entryFor = (circuit: IndexCircuit) => {
    const slug = slugify(circuit.name)
    const existing = entries.get(slug)
    if (existing) return existing
    const entry: CircuitIndexEntry = {
      slug,
      name: circuit.name,
      place: [circuit.location, circuit.country].filter(Boolean).join(", "),
      hubPath: null,
      grandstands: null
    }
    entries.set(slug, entry)
    return entry
  }

  for (const circuit of hubs) {
    entryFor(circuit).hubPath = circuitHubPath(circuit.name)
  }
  for (const circuit of guided) {
    const path = grandstandPagePath(circuit.name)
    if (!path || circuit.grandstands.length === 0) continue
    entryFor(circuit).grandstands = {
      count: circuit.grandstands.length,
      path
    }
  }

  return [...entries.values()].sort((a, b) => a.name.localeCompare(b.name))
}
