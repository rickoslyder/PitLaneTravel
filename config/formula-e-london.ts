/**
 * Evergreen Formula E London venue note.
 * The 2026 London E-Prix stays at ExCeL. This copy is for series pages, circuit
 * guides, and other venue text that is not a single 2026 race row.
 */
export const FORMULA_E_LONDON_VENUE_NOTE =
  "Formula E London moves to Brands Hatch for Season 13 (29-30 May 2027, provisional)."

export function isEvergreenFormulaELondonVenue(
  value: string | null | undefined
): boolean {
  if (!value) return false
  return /excel|brands hatch/i.test(value)
}

/** Append the venue note unless this series copy already states the move. */
export function withFormulaELondonVenueNote(
  slug: string | null | undefined,
  description: string | null | undefined
): string {
  const base = description?.trim() ?? ""
  if (slug !== "formula-e" || /brands hatch/i.test(base)) return base
  return base
    ? `${base} ${FORMULA_E_LONDON_VENUE_NOTE}`
    : FORMULA_E_LONDON_VENUE_NOTE
}

const GREAT_BRITAIN_E_PRIX_2027_SLUG = /^london-e-prix-2027-race-[12]-/

/**
 * The 2027 Brands Hatch round is listed by Formula E as the Great Britain
 * E-Prix. Keep the older London name once in the page copy so people who
 * search for it still land on the right page.
 */
export const GREAT_BRITAIN_E_PRIX_ALSO_BILLED =
  "Formula E lists this round as the Great Britain E-Prix at Brands Hatch in Kent. It is also billed as the London E-Prix."

export function withGreatBritainEPrixAlias(
  slug: string | null | undefined,
  description: string | null | undefined
): string {
  const base = description?.trim() ?? ""
  if (!slug || !GREAT_BRITAIN_E_PRIX_2027_SLUG.test(slug)) return base
  if (/london e-prix/i.test(base)) return base
  return base
    ? `${base}\n\n${GREAT_BRITAIN_E_PRIX_ALSO_BILLED}`
    : GREAT_BRITAIN_E_PRIX_ALSO_BILLED
}
