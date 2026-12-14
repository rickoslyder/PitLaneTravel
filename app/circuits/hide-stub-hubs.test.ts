import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const root = process.cwd()

describe("stub circuit hubs stay off lists and out of search", () => {
  const index = readFileSync(path.join(root, "app/circuits/page.tsx"), "utf8")
  const indexList = readFileSync(
    path.join(root, "app/circuits/_components/circuit-index-list.tsx"),
    "utf8"
  )
  const indexClient = readFileSync(
    path.join(root, "app/circuits/_components/circuit-index-client.tsx"),
    "utf8"
  )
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

  it("builds the circuits index statically with client-side series filtering", () => {
    expect(index).toMatch(/export const revalidate = 3600/)
    expect(index).not.toMatch(/searchParams/)
    expect(index).toMatch(/<Suspense/)
    expect(index).toMatch(/<CircuitIndexClient/)
    expect(index).toMatch(/<CircuitIndexList/)
    expect(indexClient).toMatch(/^["']use client["']/m)
    expect(indexClient).toMatch(/useSearchParams\s*\(/)
  })

  it("keeps series chips from every hub and shows a pending-guides empty state", () => {
    expect(index).toMatch(/seriesEntries:\s*circuitIndexEntries\(allHubs/)
    expect(indexList).toMatch(
      /circuitIndexView\(entries,\s*series,\s*seriesEntries\)/
    )
    expect(indexList).toMatch(/circuitIndexPendingGuidesCopy\(selected\)/)
    expect(indexList).toMatch(/pendingGuides\.calendarHref/)
  })
})
