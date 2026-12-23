import { readFileSync } from "node:fs"
import path from "node:path"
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

  it("reserves the Sign up button's width in the first render", () => {
    // The auth buttons mount after the page loads. Without a reserved slot the
    // theme and menu buttons jump left by the width of the button.
    const markup = renderToStaticMarkup(createElement(Header))
    const slot =
      /<span[^>]*data-auth-slot-placeholder[^>]*>/.exec(markup)?.[0] ?? ""
    expect(slot).toContain('aria-hidden="true"')
    expect(slot).toContain("h-11")
    // 74.5px under 640px, 82.5px from 640px, and Log in plus Sign up (186.4px)
    // from 1024px. These match the measured button widths.
    expect(slot).toContain("w-[4.65625rem]")
    expect(slot).toContain("sm:w-[5.15625rem]")
    expect(slot).toContain("lg:w-[11.65rem]")
    // The placeholder holds no text, so it adds nothing for assistive tech.
    expect(slot).not.toContain("Sign up")
    expect(markup).toMatch(/data-auth-slot=""[\s\S]*data-auth-slot-placeholder/)
    // The slot sits between the theme control and the menu button.
    expect(markup.indexOf("data-auth-slot")).toBeLessThan(
      markup.indexOf('aria-label="Open menu"')
    )
  })

  it("lets the auth block replace the placeholder after mount", () => {
    // Source contract: the real buttons render in the same grid cell as the
    // placeholder, only once hasMounted is true, so the slot never shrinks.
    const source = readFileSync(
      path.join(process.cwd(), "components/header.tsx"),
      "utf8"
    )
    expect(source).toMatch(
      /data-auth-slot-placeholder[\s\S]*\{hasMounted && \(\s*<div className="col-start-1 row-start-1/
    )
    expect(source).toContain("<SignedIn>")
  })
})
