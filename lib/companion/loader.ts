import { rawCompanionDataset } from "@/data/companion"
import {
  normalizeCountryCode,
  resolveCountryAliases
} from "@/lib/companion/country-normaliser"
import {
  CompanionFailure,
  type CompanionError,
  companionErrors
} from "@/lib/companion/errors"
import {
  type CompanionDataset,
  type Circuit,
  type Country,
  companionDatasetSchema
} from "@/lib/companion/schemas"

/** Validate a dataset with the `.strict()` schemas, or throw a tagged failure. */
export function parseCompanionDataset(input: unknown): CompanionDataset {
  const result = companionDatasetSchema.safeParse(input)
  if (!result.success) {
    const detail = result.error.issues
      .slice(0, 10)
      .map(issue => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ")
    throw new CompanionFailure(
      companionErrors.validation("companion dataset", detail)
    )
  }
  const dataset = result.data
  const circuitSlugs = new Set(dataset.circuits.map(c => c.slug))
  const countryCodes = new Set(dataset.countries.map(c => c.code))
  const problems: string[] = []
  for (const circuit of dataset.circuits) {
    if (!countryCodes.has(circuit.country_code)) {
      problems.push(
        `circuit ${circuit.slug} points at country ${circuit.country_code} with no record`
      )
    }
  }
  for (const list of dataset.packing_lists) {
    if (
      list.scope.type === "circuit_month" &&
      !circuitSlugs.has(list.scope.circuit_slug)
    ) {
      problems.push(`packing list ${list.id} points at unknown circuit`)
    }
  }
  for (const note of dataset.practicality_notes) {
    if (
      note.scope.type === "circuit" &&
      !circuitSlugs.has(note.scope.circuit_slug)
    ) {
      problems.push(`practicality note ${note.id} points at unknown circuit`)
    }
    if (
      note.scope.type === "country" &&
      !countryCodes.has(note.scope.country_code)
    ) {
      problems.push(`practicality note ${note.id} points at unknown country`)
    }
  }
  const unique = (label: string, keys: string[]) => {
    const seen = new Set<string>()
    for (const key of keys) {
      if (seen.has(key)) problems.push(`duplicate ${label} ${key}`)
      seen.add(key)
    }
  }
  unique(
    "country",
    dataset.countries.map(c => c.code)
  )
  unique(
    "circuit",
    dataset.circuits.map(c => c.slug)
  )
  unique(
    "plug type",
    dataset.plug_types.map(p => p.letter)
  )
  unique(
    "practicality note",
    dataset.practicality_notes.map(n => n.id)
  )
  unique(
    "packing list",
    dataset.packing_lists.map(l => l.id)
  )
  unique(
    "country plugs",
    dataset.country_plugs.map(c => c.code)
  )
  const plugLetters = new Set(dataset.plug_types.map(p => p.letter))
  const plugsByCode = new Map(dataset.country_plugs.map(c => [c.code, c]))
  for (const record of dataset.country_plugs) {
    for (const letter of record.plug_types) {
      if (!plugLetters.has(letter)) {
        problems.push(
          `country plugs ${record.code} uses Type ${letter} with no plug type record`
        )
      }
    }
  }
  for (const country of dataset.countries) {
    const plugs = plugsByCode.get(country.code)
    if (!plugs) {
      problems.push(`country ${country.code} has no country plugs record`)
    } else if (
      JSON.stringify(country.plugs) !==
      JSON.stringify({
        plug_types: plugs.plug_types,
        voltage: plugs.voltage,
        frequency: plugs.frequency
      })
    ) {
      problems.push(`country ${country.code} plugs differ from country plugs`)
    }
  }
  for (const country of dataset.countries) {
    const known = new Set(
      resolveCountryAliases(country.code).map(name => name.toLowerCase())
    )
    for (const label of [country.name, ...country.aliases]) {
      if (!known.has(label.toLowerCase())) {
        problems.push(`country ${country.code} lists unknown name ${label}`)
      }
    }
  }
  if (problems.length > 0) {
    throw new CompanionFailure(
      companionErrors.validation("companion dataset links", problems.join("; "))
    )
  }
  return dataset
}

let cached: CompanionDataset | undefined

/** The validated repo dataset. Throws on the first read if any record is invalid. */
export function getCompanionDataset(): CompanionDataset {
  cached ??= parseCompanionDataset(rawCompanionDataset)
  return cached
}

/**
 * Companion record for a country given its ISO-2 code or any known spelling
 * ("UK", "United States", "UAE", "Czechia"). Throws a tagged failure when the
 * name cannot be resolved or has no companion record yet.
 */
export function getCompanionCountry(codeOrName: string): Country {
  const code = normalizeCountryCode(codeOrName)
  if (!code) {
    throw new CompanionFailure(companionErrors.unresolvedCountry(codeOrName))
  }
  const country = getCompanionDataset().countries.find(c => c.code === code)
  if (!country) {
    throw new CompanionFailure(companionErrors.notFound("country", code))
  }
  return country
}

export function getCompanionCircuit(slug: string): Circuit {
  const circuit = getCompanionDataset().circuits.find(c => c.slug === slug)
  if (!circuit) {
    throw new CompanionFailure(companionErrors.notFound("circuit", slug))
  }
  return circuit
}

/** Non-throwing variants for callers that render a fallback. */
export function tryCompanion<T>(
  read: () => T
): { ok: true; value: T } | { ok: false; error: CompanionError } {
  try {
    return { ok: true, value: read() }
  } catch (error) {
    if (error instanceof CompanionFailure) {
      return { ok: false, error: error.companion }
    }
    throw error
  }
}
