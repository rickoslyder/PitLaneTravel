import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"

const credit = {
  author: "Morio",
  licence: "CC BY-SA 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Pascal_Wehrlein_2024_Tokyo_Qualify-Duel.jpg"
}

describe("RacePhotoCredit", () => {
  it("shows the pill in full and keeps the licence links in the details", () => {
    const html = renderToStaticMarkup(
      createElement(RacePhotoCredit, { credit })
    )
    expect(html).toContain("data-race-photo-credit")
    expect(html).toContain('data-state="closed"')
    expect(html).toContain("race-photo-credit-pill")
    expect(html).toContain("min-w-0")
    expect(html).not.toMatch(
      /truncate|line-clamp|text-ellipsis|overflow-hidden/
    )
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain("Show photograph credit")
    expect(html).toContain("Photo: Morio, CC BY-SA 4.0")
    expect(html).toContain("https://creativecommons.org/licenses/by-sa/4.0")
    expect(html).toContain("Wikimedia Commons")
    expect(html).toContain("hidden")
    expect(html).toContain("flex-col-reverse")
    expect(html).toContain("max-w-[min(100%,12rem)]")
    expect(html).toContain("md:max-w-full")
    expect(html.indexOf("race-photo-credit-pill")).toBeLessThan(
      html.indexOf("race-photo-credit-details")
    )
    expect(html.indexOf("race-photo-credit-pill")).toBeLessThan(
      html.indexOf("https://creativecommons.org/licenses/by-sa/4.0")
    )
    expect(html).not.toMatch(/bg-\[#1c1916\] px-2 py-1 text-xs/)
    expect(html).not.toMatch(/\/cursor\/|handoff|series_wrong_circuit/)
  })

  it("puts the details panel after the pill in the DOM and caps the pill width below md", () => {
    const html = renderToStaticMarkup(
      createElement(RacePhotoCredit, { credit })
    )
    const pill = html.indexOf("race-photo-credit-pill")
    const details = html.indexOf("race-photo-credit-details")
    const licence = html.indexOf(
      "https://creativecommons.org/licenses/by-sa/4.0"
    )
    const commons = html.indexOf(credit.commonsUrl)
    expect(pill).toBeGreaterThan(-1)
    expect(details).toBeGreaterThan(pill)
    expect(licence).toBeGreaterThan(details)
    expect(commons).toBeGreaterThan(licence)
    expect(html).toContain("flex-col-reverse")
    expect(html).toContain("max-w-[min(100%,12rem)]")
    expect(html).toContain("md:max-w-full")
  })

  it("notes the crop for Creative Commons BY licences in the details only", () => {
    const html = renderToStaticMarkup(
      createElement(RacePhotoCredit, { credit })
    )
    expect(html).toContain(
      '<span class="min-w-0">Photo: Morio, CC BY-SA 4.0</span>'
    )
    expect(html).toContain("CC BY-SA 4.0</a> (cropped), via")
    expect(html).toContain(
      "Show photograph credit. Photo: Morio, CC BY-SA 4.0 (cropped), via Wikimedia Commons"
    )
    const publicDomain = renderToStaticMarkup(
      createElement(RacePhotoCredit, {
        credit: {
          ...credit,
          licence: "public domain",
          licenceUrl: "https://creativecommons.org/publicdomain/mark/1.0/"
        }
      })
    )
    expect(publicDomain).not.toContain("cropped")
  })

  it("names the photo site instead of Wikimedia Commons when the file is elsewhere", () => {
    const html = renderToStaticMarkup(
      createElement(RacePhotoCredit, {
        credit: {
          author: "Irfan Rahat",
          licence: "Pexels License",
          licenceUrl: "https://www.pexels.com/license/",
          commonsUrl: "https://www.pexels.com/photo/12692700/",
          sourceName: "Pexels"
        }
      })
    )
    expect(html).toContain(
      '<span class="min-w-0">Photo: Irfan Rahat / Pexels</span>'
    )
    expect(html).toContain(
      'href="https://www.pexels.com/photo/12692700/" class="underline underline-offset-2" rel="noopener noreferrer" target="_blank">Irfan Rahat / Pexels</a>'
    )
    expect(html).toContain(
      'href="https://www.pexels.com/license/" class="underline underline-offset-2" rel="license noopener noreferrer" target="_blank">Pexels License</a>'
    )
    expect(html).toContain(
      "Show photograph credit. Photo: Irfan Rahat / Pexels, Pexels License"
    )
    expect(html).not.toContain("Wikimedia Commons")
    expect(html).not.toContain("cropped")
  })

  it("renders Flickr credits comma-style and links author and Flickr to the photo page", () => {
    const photoPage = "https://www.flickr.com/photos/box_repsol/38505982610/"
    const html = renderToStaticMarkup(
      createElement(RacePhotoCredit, {
        credit: {
          author: "Box Repsol",
          licence: "CC BY 2.0",
          licenceUrl: "https://creativecommons.org/licenses/by/2.0",
          commonsUrl: photoPage,
          sourceName: "Flickr"
        }
      })
    )
    expect(html).toContain(
      '<span class="min-w-0">Photo: Box Repsol, CC BY 2.0</span>'
    )
    expect(html).toContain(
      `href="${photoPage}" class="underline underline-offset-2" rel="noopener noreferrer" target="_blank">Box Repsol</a>, <a href="https://creativecommons.org/licenses/by/2.0" class="underline underline-offset-2" rel="license noopener noreferrer" target="_blank">CC BY 2.0</a>, via <a href="${photoPage}" class="underline underline-offset-2" rel="noopener noreferrer" target="_blank">Flickr</a>`
    )
    expect(html).toContain(
      "Show photograph credit. Photo: Box Repsol, CC BY 2.0, via Flickr"
    )
    expect(html).not.toContain("Box Repsol / Flickr")
    expect(html).not.toContain("Wikimedia Commons")
    expect(html).not.toContain("cropped")
  })

  it("keeps the credit in the accessibility tree when it is visually hidden", () => {
    const html = renderToStaticMarkup(
      createElement(RacePhotoCredit, { credit, visuallyHidden: true })
    )
    expect(html).toContain("sr-only")
    expect(html).toContain("Morio")
    expect(html).toContain("https://creativecommons.org/licenses/by-sa/4.0")
    expect(html).toContain("Wikimedia Commons")
    expect(html).not.toContain("race-photo-credit-pill")
  })

  it("sets the credit type to the shared 11px attribution size", () => {
    const css = readFileSync(
      path.join(process.cwd(), "styles/race-photo-credit.css"),
      "utf8"
    )
    expect(css).toMatch(/font-size:\s*11px/)
    expect(css).not.toMatch(/font-size:\s*1[2-9]px/)
    const globals = readFileSync(
      path.join(process.cwd(), "app/globals.css"),
      "utf8"
    )
    expect(globals).toMatch(/\.attribution\s*\{[^}]*font-size:\s*11px/)
    expect(css).toMatch(/flex-direction:\s*column-reverse/)
    expect(css).toMatch(/max-width:\s*min\(\s*100%\s*,\s*12rem\s*\)/)
  })

  it("credits a locator map as OpenStreetMap map data, never as a photograph", () => {
    const html = renderToStaticMarkup(
      createElement(RacePhotoCredit, {
        credit: {
          kind: "map",
          author: "OpenStreetMap contributors",
          licence: "ODbL",
          licenceUrl: "https://opendatacommons.org/licenses/odbl/",
          commonsUrl: "https://www.openstreetmap.org/copyright",
          sourceName: "OpenStreetMap"
        }
      })
    )
    expect(html).toContain(
      '<span class="min-w-0">© OpenStreetMap contributors, ODbL</span>'
    )
    expect(html).toContain(
      "Show map credit. Map data © OpenStreetMap contributors, ODbL"
    )
    expect(html).toContain(
      'href="https://www.openstreetmap.org/copyright" class="underline underline-offset-2" rel="noopener noreferrer" target="_blank">OpenStreetMap contributors</a>'
    )
    expect(html).toContain(
      'href="https://opendatacommons.org/licenses/odbl/" class="underline underline-offset-2" rel="license noopener noreferrer" target="_blank">ODbL</a>'
    )
    expect(html).not.toContain("Photo:")
    expect(html).not.toContain("photograph")
    expect(html).not.toContain("Wikimedia Commons")
    expect(html).not.toContain("cropped")
  })

  it("lets the credit wrap instead of clipping it", () => {
    const css = readFileSync(
      path.join(process.cwd(), "styles/race-photo-credit.css"),
      "utf8"
    ).replace(/\/\*[\s\S]*?\*\//g, "")
    const pillRules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(([, selector]) => selector.includes(".race-photo-credit-pill"))
      .map(([, , body]) => body)
      .join("\n")
    expect(pillRules).toMatch(/white-space:\s*normal/)
    expect(pillRules).toMatch(/overflow-wrap:\s*anywhere/)
    expect(pillRules).toMatch(/word-break:\s*break-word/)
    expect(css).not.toMatch(
      /white-space:\s*nowrap|text-overflow|line-clamp|overflow:\s*hidden|[\s;{]height:/
    )
  })
})
