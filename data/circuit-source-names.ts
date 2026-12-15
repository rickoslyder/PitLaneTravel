/**
 * Publisher and page names for official source links, so the Sources list on
 * a circuit page reads as names, not web addresses. Keyed by the exact URL.
 * A source with no entry gets a name worked out from its address.
 */
export const CIRCUIT_SOURCE_NAMES: Record<string, string> = {
  "https://www.nashvillesuperspeedway.com/fans/directions/":
    "Nashville Superspeedway: Directions",
  "https://www.musiccitygp.com/news-multimedia/news/2026/06/16/06-16-glt":
    "Music City Grand Prix: race-day shuttles announcement",
  "https://www.musiccitygp.com/plan-ahead/a-to-z":
    "Music City Grand Prix: A to Z event guide",
  "https://www.nashvillesuperspeedway.com/media/news/nashville-superspeedway-announces-2027-nascar-race-weekend-dates.html":
    "Nashville Superspeedway: 2027 NASCAR race weekend dates announcement",
  "https://www.nashvillesuperspeedway.com/events/cracker-barrel-400/tickets/":
    "Nashville Superspeedway: Cracker Barrel 400 tickets"
}

/** The site name from a web address: "nashvillesuperspeedway.com". */
function hostName(url: string): string {
  return /^https?:\/\/(?:www\.)?([^/?#]+)/i.exec(url)?.[1] ?? url
}

/** The last readable word run in the address path, as a short phrase. */
function pageName(url: string): string | null {
  const path = /^https?:\/\/[^/?#]+([^?#]*)/i.exec(url)?.[1] ?? ""
  const segments = path.split("/").filter(Boolean).reverse()
  for (const segment of segments) {
    let text: string
    try {
      text = decodeURIComponent(segment)
    } catch {
      continue
    }
    const words = text
      .replace(/\.(?:html?|php|aspx?)$/i, "")
      .split(/[-_+\s]+/)
      .filter(word => /^\p{L}{2,}$/u.test(word))
    if (words.length === 0 || words.join("").length < 4) continue
    const phrase = words.join(" ")
    return `${phrase.charAt(0).toLocaleUpperCase("en-US")}${phrase.slice(1)}`
  }
  return null
}

/** A readable name for an official source link, never the raw address. */
export function circuitSourceName(url: string): string {
  const known = CIRCUIT_SOURCE_NAMES[url]
  if (known) return known
  const host = hostName(url)
  const page = pageName(url)
  return page ? `${page} (${host})` : `Official website (${host})`
}
