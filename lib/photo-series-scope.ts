/**
 * Which championships a venue photograph may be shown for.
 *
 * "agnostic" is a picture of the place alone: no series' cars or bikes and no
 * branding that belongs to one championship. Anything that shows either, or
 * that could not be checked, lists the series it may appear on.
 */

export type PhotoSeriesSlug =
  | "f1"
  | "indycar"
  | "nascar"
  | "wec"
  | "motogp"
  | "formula-e"

export type PhotoSeriesScope =
  | "agnostic"
  | readonly [PhotoSeriesSlug, ...PhotoSeriesSlug[]]

export function photoAllowsSeries(
  scope: PhotoSeriesScope,
  seriesSlug: string | null | undefined
): boolean {
  if (scope === "agnostic") return true
  const slug = seriesSlug?.trim().toLowerCase()
  return scope.some(allowed => allowed === slug)
}
