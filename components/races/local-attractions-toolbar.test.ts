import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { LocalAttractionsToolbar } from "./local-attractions-toolbar"

const render = (canSync: boolean) =>
  renderToStaticMarkup(
    createElement(LocalAttractionsToolbar, {
      canSync,
      syncing: false,
      onSync: () => undefined,
      onToggleDebug: () => undefined
    })
  )

describe("LocalAttractionsToolbar", () => {
  it("leaves the sync button out for a visitor who is not a confirmed admin", () => {
    expect(render(false)).not.toContain("Sync with Google Places")
  })

  it("shows the sync button to an admin", () => {
    expect(render(true)).toContain("Sync with Google Places")
  })
})

describe("LocalAttractions sync visibility", () => {
  const source = readFileSync(
    path.join(__dirname, "LocalAttractions.tsx"),
    "utf8"
  )

  it("starts hidden and only the server's answer can show the button", () => {
    expect(source).toMatch(/const \[canSync, setCanSync\] = useState\(false\)/)
    expect(source).toContain("getIsCurrentUserAdminAction()")
    expect(source).toContain("canSync={canSync}")
  })

  it("renders the sync button only through the toolbar", () => {
    expect(source).not.toContain("Sync with Google Places</")
    expect(source).not.toMatch(/<Button[^>]*onClick=\{syncWithGooglePlaces\}/)
  })

  it("does not start a sync for a non-admin even if the handler is reached", () => {
    expect(source).toMatch(
      /async function syncWithGooglePlaces\(\) \{\s+if \(!canSync\) return/
    )
  })
})
