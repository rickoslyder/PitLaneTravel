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

/**
 * Inline head script: attach deferred /races stylesheets to the document
 * as raw DOM nodes during parse. A React <link rel="stylesheet"> in the
 * head was duplicated during hydration (two media=print copies) and
 * showed up as a text/HTML mismatch.
 */
export function racesInsertDeferredStylesheetsScript(hrefs: string[]): string {
  const safe = hrefs.filter(
    href =>
      href.startsWith("/_next/static/css/") &&
      !href.includes('"') &&
      !href.includes("<") &&
      !href.includes(">")
  )
  return `(function(){var hrefs=${JSON.stringify(safe)};for(var i=0;i<hrefs.length;i++){var href=hrefs[i];if(document.querySelector('link[data-races-defer][href="'+href+'"]'))continue;var l=document.createElement("link");l.rel="stylesheet";l.href=href;l.media="print";l.setAttribute("data-races-defer","");document.head.appendChild(l)}})();`
}
function armDeferredStylesheet(link: HTMLLinkElement): void {
  if (link.getAttribute("data-races-defer") === null) return
  if (link.getAttribute("data-races-armed") === "1") return
  link.setAttribute("data-races-armed", "1")
  const enable = () => {
    link.media = "all"
  }
  link.addEventListener("load", () => {
    setTimeout(enable, 0)
  })
  if (link.sheet) setTimeout(enable, 0)
}

/**
 * Promote deferred /races stylesheets after hydration. The links are
 * rendered with media=print in the document head so the first paint
 * stays unblocked; flipping media before React hydrates them was a
 * text/HTML mismatch.
 *
 * Also attaches any missing hrefs, which covers client navigation
 * onto /races from a page that did not emit these links.
 */
export function promoteRacesDeferredStylesheets(
  doc: Document = document
): void {
  const head = doc.head
  const pending = new Set(racesDeferredStylesheetHrefs())
  for (const node of head.querySelectorAll("link[data-races-defer]")) {
    const link = node as HTMLLinkElement
    const href = link.getAttribute("href")
    if (href) pending.delete(href)
    armDeferredStylesheet(link)
  }
  for (const href of pending) {
    const link = doc.createElement("link")
    link.rel = "stylesheet"
    link.href = href
    link.media = "print"
    link.setAttribute("data-races-defer", "")
    head.appendChild(link)
    armDeferredStylesheet(link)
  }
}
