/**
 * Extra names the calendar search accepts. Add one only where this repository
 * or the race's own page already uses it.
 */

import circuitAliases from "@/data/seeds/circuit-aliases.json"

/** By race slug. */
const RACE_ALIASES: ReadonlyArray<readonly [RegExp, readonly string[]]> = [
  // The Brands Hatch round is also billed as the London E-Prix.
  [/^london-e-prix-2027-race-[12]-/, ["London", "London E-Prix"]],
  [/-running-of-the-indianapolis-500-/, ["Indy 500"]]
]

/** Short names that are not in the circuit alias file. */
const CIRCUIT_SHORT_NAMES: Record<string, readonly string[]> = {
  "Circuit of The Americas": ["COTA"]
}

export function raceSearchAliases(race: {
  slug?: string | null
  circuitName?: string | null
}): string[] {
  const slug = race.slug ?? ""
  const circuit = race.circuitName ?? ""
  return [
    ...RACE_ALIASES.flatMap(([pattern, names]) =>
      pattern.test(slug) ? names : []
    ),
    ...Object.entries(circuitAliases.aliases)
      .filter(([, canonical]) => canonical === circuit)
      .map(([alias]) => alias),
    ...(CIRCUIT_SHORT_NAMES[circuit] ?? [])
  ]
}
