interface RankedStand {
  id: string
  name: string
  slug: string
  viewRating: number | null
}

export function compareGrandstandsByView(
  a: RankedStand,
  b: RankedStand
): number {
  return (
    (b.viewRating ?? 0) - (a.viewRating ?? 0) ||
    a.name.localeCompare(b.name, "en") ||
    a.slug.localeCompare(b.slug, "en") ||
    a.id.localeCompare(b.id, "en")
  )
}
