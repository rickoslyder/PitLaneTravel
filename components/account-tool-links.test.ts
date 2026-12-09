import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

// Clerk is mocked as already loaded, which is what the client can see when
// clerk-js finishes loading while the page is still hydrating.
vi.mock("@clerk/nextjs", () => ({
  SignedIn: (props: { children?: unknown }) =>
    createElement("div", { "data-signed-in": "" }, props.children as never),
  SignedOut: (props: { children?: unknown }) =>
    createElement("div", { "data-signed-out": "" }, props.children as never)
}))

import { AccountToolLinks } from "@/components/account-tool-links"

describe("AccountToolLinks hydration", () => {
  it("leaves the Clerk-dependent links out of the first render", () => {
    // The first client render must match the server HTML, where Clerk has
    // not loaded and both slots are empty. The links appear after mount.
    const markup = renderToStaticMarkup(
      createElement(AccountToolLinks, {
        items: [{ href: "/trips", label: "My Trips", description: "Saved" }]
      })
    )
    expect(markup).not.toContain("data-signed-in")
    expect(markup).not.toContain("data-signed-out")
    expect(markup).not.toContain("My Trips")
    expect(markup).toContain("<li>")
  })
})
