/** Absolute page links, so an assistant can hand them to a traveller. */
export const SITE_ORIGIN = "https://www.pitlanetravel.com"

export const siteUrl = (path: string): string => `${SITE_ORIGIN}${path}`
export const racePageUrl = (slug: string) => siteUrl(`/races/${slug}`)
export const circuitPageUrl = (slug: string) => siteUrl(`/circuits/${slug}`)
export const grandstandPageUrl = (slug: string) =>
  siteUrl(`/circuits/${slug}/grandstands`)
