import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

// Clerk is mocked as already loaded and signed out, which is what the client
// can see when clerk-js finishes loading while a long page is still hydrating.
vi.mock("@clerk/nextjs", () => ({
  SignedIn: () => null,
  SignedOut: (props: { children?: unknown }) =>
    createElement("div", { "data-signed-out": "" }, props.children as never),
  SignInButton: (props: { children?: unknown }) => props.children as never,
  SignUpButton: (props: { children?: unknown }) => props.children as never,
  UserButton: Object.assign(() => null, {
    MenuItems: () => null,
    Link: () => null
  })
}))
vi.mock("@/components/utilities/theme-switcher", () => ({
  ThemeSwitcher: () => null
}))

import Header from "@/components/header"

describe("header hydration", () => {
  it("leaves the Clerk auth buttons out of the first render", () => {
    // The first client render must match the server HTML, where Clerk has not
    // loaded and the auth slot is empty. The buttons appear after mount.
    const markup = renderToStaticMarkup(createElement(Header))
    expect(markup).not.toContain("data-signed-out")
    expect(markup).not.toContain("Log in")
    expect(markup).not.toContain("Sign up")
    expect(markup).toContain('aria-label="Open menu"')
  })
})
