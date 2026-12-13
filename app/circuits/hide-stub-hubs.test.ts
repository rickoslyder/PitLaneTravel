import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const root = process.cwd()

describe("stub circuit hubs stay off lists and out of search", () => {
  const index = readFileSync(path.join(root, "app/circuits/page.tsx"), "utf8")
  const hub = readFileSync(
    path.join(root, "app/circuits/[slug]/page.tsx"),
    "utf8"
  )
  const sitemap = readFileSync(path.join(root, "app/sitemap.ts"), "utf8")
  const visibility = readFileSync(
    path.join(root, "lib/circuit-hub-visibility.ts"),
    "utf8"
  )

  it("filters the circuits index and sitemap from travel data, not a slug list", () => {
    expect(index).toMatch(/listedHubCircuits\s*\(/)
    expect(index).toMatch(/getCircuitTravelAction\s*\(/)
    expect(sitemap).toMatch(/listedHubCircuits\s*\(/)
    expect(sitemap).toMatch(/getCircuitTravelAction\s*\(/)
    expect(visibility).toMatch(/isCircuitHubStub/)
    expect(visibility).not.toMatch(
      /autodromo-internacional-ayrton-senna|circuit-de-la-sarthe/
    )
    expect(index).not.toMatch(
      /autodromo-internacional-ayrton-senna|circuit-de-la-sarthe/
    )
  })

  it("builds hub pages statically and skips the full travel-table query", () => {
    expect(hub).toMatch(/export const revalidate = 3600/)
    expect(hub).toMatch(/export async function generateStaticParams/)
    expect(hub).toMatch(/listCircuitTravelContentSlugs/)
    expect(hub).not.toMatch(/getCircuitTravelAction/)
  })

  it("noindexes stub hubs in metadata and does not hide the page itself", () => {
    expect(hub).toMatch(/circuitHubRobots\s*\(/)
    expect(hub).toMatch(/robots \? \{ robots \}/)
    expect(hub).toMatch(/if \(!\w+\) return notFound\(\)/)
    expect(hub).not.toMatch(/robots: \{ index: false/)
  })

  it("keeps series chips from every hub and shows a pending-guides empty state", () => {
    const clientIndex = readFileSync(
      path.join(root, "components/circuits/circuits-index.tsx"),
      "utf8"
    )
    expect(index).toMatch(/seriesEntries:\s*circuitIndexEntries\(allHubs/)
    expect(clientIndex).toMatch(
      /circuitIndexView\(entries,\s*series\s*\?\?\s*undefined,\s*seriesEntries\)/
    )
    expect(clientIndex).toMatch(/circuitIndexPendingGuidesCopy\(selected\)/)
    expect(clientIndex).toMatch(/pendingGuides\.calendarHref/)
  })
})
