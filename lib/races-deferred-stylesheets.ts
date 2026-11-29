import { loadRacesStylesheetManifest } from "@/lib/races-stylesheet-manifest"

/**
 * Tailwind sheet only. The Inter sheet stays out of /races: its swap display
 * moves the calendar after first paint. The latin face is inlined instead.
 */
export function racesDeferredStylesheetHrefs(): string[] {
  const manifest = loadRacesStylesheetManifest()
  return manifest.hrefs.filter(href => href !== manifest.fontHref)
}

/**
 * Markup for a <noscript> stylesheet fallback. The href must already be a
 * public Next CSS path (no quotes or angle brackets). The string is used as
 * noscript inner HTML so the client tree matches the browser parser, which
 * keeps noscript children as a text node when JavaScript is on.
 */
export function racesDeferredStylesheetNoscriptHtml(href: string): string {
  if (
    !href.startsWith("/_next/static/css/") ||
    href.includes('"') ||
    href.includes("<") ||
    href.includes(">")
  ) {
    return ""
  }
  return `<link rel="stylesheet" href="${href}">`
}
