import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"

const source = (file: string) =>
  readFileSync(path.join(process.cwd(), file), "utf8")

describe("travel hub credits", () => {
  it("names OurAirports as the airport location source", () => {
    expect(TRAVEL_HUB_UI.airportCredit).toBe(
      "Airports: OurAirports (public domain)"
    )
    expect(TRAVEL_HUB_UI.airportCreditHref).toBe(
      "https://ourairports.com/data/"
    )
  })

  it("shows the airport credit beside the map credit", () => {
    const component = source("components/travel/airport-locator-map.tsx")
    expect(component).toContain("TRAVEL_HUB_UI.mapCredit")
    expect(component).toContain("TRAVEL_HUB_UI.airportCredit")
    expect(component).toContain("TRAVEL_HUB_UI.airportCreditHref")
  })

  it("credits OurAirports on the image credits page", () => {
    const page = source("app/(marketing)/image-credits/page.tsx")
    expect(page).toContain("Airport locations:")
    expect(page).toContain("TRAVEL_HUB_UI.airportCreditHref")
    expect(page).toContain("OurAirports (public domain)")
  })
})
