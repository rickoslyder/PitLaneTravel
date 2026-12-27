import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"

const credit = {
  author: "Morio",
  licence: "CC BY-SA 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Pascal_Wehrlein_2024_Tokyo_Qualify-Duel.jpg"
}

describe("RacePhotoCredit", () => {
  const render = (props: Parameters<typeof RacePhotoCredit>[0]) =>
    renderToStaticMarkup(createElement(RacePhotoCredit, props))

  it("shows only an info button, with the linked credit closed behind it", () => {
    const html = render({ credit })
    expect(html).toContain("data-race-photo-credit")
    expect(html).toContain('data-state="closed"')
    expect(html).toContain('aria-label="Photo credit"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('popover="manual"')
    expect(html).not.toContain("data-open")
    // Nothing but the icon is written on the photograph.
    const button = /<button[^>]*>(.*?)<\/button>/.exec(html)![1]
    expect(button.replace(/<[^>]+>/g, "")).toBe("")
    const panel = html.indexOf("photo-attribution-panel")
    expect(panel).toBeGreaterThan(html.indexOf("</button>"))
    expect(html.indexOf(credit.licenceUrl)).toBeGreaterThan(panel)
    expect(html.indexOf(credit.commonsUrl)).toBeGreaterThan(panel)
    expect(html).not.toMatch(/\/cursor\/|handoff|series_wrong_circuit/)
  })

  it("notes the crop for Creative Commons BY licences only", () => {
    expect(render({ credit })).toContain("CC BY-SA 4.0</a> (cropped), via")
    expect(
      render({
        credit: {
          ...credit,
          licence: "public domain",
          licenceUrl: "https://creativecommons.org/publicdomain/mark/1.0/"
        }
      })
    ).not.toContain("cropped")
  })

  it("names the photo site instead of Wikimedia Commons when the file is elsewhere", () => {
    const html = render({
      credit: {
        author: "Irfan Rahat",
        licence: "Pexels License",
        licenceUrl: "https://www.pexels.com/license/",
        commonsUrl: "https://www.pexels.com/photo/12692700/",
        sourceName: "Pexels"
      }
    })
    expect(html).toContain(
      'href="https://www.pexels.com/photo/12692700/" class="underline underline-offset-2" rel="noopener noreferrer" target="_blank">Irfan Rahat / Pexels</a>'
    )
    expect(html).toContain(
      'href="https://www.pexels.com/license/" class="underline underline-offset-2" rel="license noopener noreferrer" target="_blank">Pexels License</a>'
    )
    expect(html).not.toContain("Wikimedia Commons")
    expect(html).not.toContain("cropped")
  })

  it("renders Flickr credits comma-style and links author and Flickr to the photo page", () => {
    const photoPage = "https://www.flickr.com/photos/box_repsol/38505982610/"
    const html = render({
      credit: {
        author: "Box Repsol",
        licence: "CC BY 2.0",
        licenceUrl: "https://creativecommons.org/licenses/by/2.0",
        commonsUrl: photoPage,
        sourceName: "Flickr"
      }
    })
    expect(html).toContain(
      `href="${photoPage}" class="underline underline-offset-2" rel="noopener noreferrer" target="_blank">Box Repsol</a>, <a href="https://creativecommons.org/licenses/by/2.0" class="underline underline-offset-2" rel="license noopener noreferrer" target="_blank">CC BY 2.0</a>, via <a href="${photoPage}" class="underline underline-offset-2" rel="noopener noreferrer" target="_blank">Flickr</a>`
    )
    expect(html).not.toContain("Box Repsol / Flickr")
    expect(html).not.toContain("Wikimedia Commons")
  })

  it("keeps the credit in the accessibility tree when it is visually hidden", () => {
    const html = renderToStaticMarkup(
      createElement(RacePhotoCredit, { credit, visuallyHidden: true })
    )
    expect(html).toContain("sr-only")
    expect(html).toContain("Morio")
    expect(html).toContain("https://creativecommons.org/licenses/by-sa/4.0")
    expect(html).toContain("Wikimedia Commons")
    expect(html).not.toContain("photo-attribution-button")
  })

  it("credits a locator map as OpenStreetMap map data, never as a photograph", () => {
    const html = render({
      credit: {
        kind: "map",
        author: "OpenStreetMap contributors",
        licence: "ODbL",
        licenceUrl: "https://opendatacommons.org/licenses/odbl/",
        commonsUrl: "https://www.openstreetmap.org/copyright",
        sourceName: "OpenStreetMap"
      }
    })
    // Written out on the map, with no button to open it.
    expect(html).toContain('class="race-map-credit"')
    expect(html).not.toMatch(/<button|popover|hidden|sr-only/)
    expect(html).toContain("Map data ©")
    expect(html).toContain('href="https://opendatacommons.org/licenses/odbl/"')
    expect(html).not.toContain("Photo:")
    expect(html).not.toContain("Wikimedia Commons")
    expect(html).not.toContain("cropped")
  })
})
