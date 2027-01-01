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
    // The placeholder holds no text, so it adds nothing for assistive tech.
    expect(slot).not.toContain("Sign up")
    expect(markup).toMatch(/data-auth-slot=""[\s\S]*data-auth-slot-placeholder/)
    // The slot sits between the theme control and the menu button.
    expect(markup.indexOf("data-auth-slot=")).toBeLessThan(
      markup.indexOf('aria-label="Open menu"')
    )
  })

  it("sizes the slot with inline rules that do not wait for a stylesheet", () => {
    // /races loads its full stylesheet after first paint, so the widths are in
    // an inline <style> in the server HTML: 74.5px under 640px, 82.5px from
    // 640px, Log in plus Sign up (186.4px) from 1024px.
    const markup = renderToStaticMarkup(createElement(Header))
    const style = /<style>([\s\S]*?)<\/style>/.exec(markup)?.[1] ?? ""
    expect(style).toContain(
      "[data-site-header]{min-height:var(--site-header-height,4rem)}"
    )
    expect(style).toContain(
      "[data-auth-slot-placeholder]{display:block;grid-area:1/1;height:2.75rem;width:4.65625rem}"
    )
    expect(style).toContain(
      "@media (min-width:640px){[data-auth-slot-placeholder]{width:5.15625rem}}"
    )
    expect(style).toContain(
      "@media (min-width:1024px){[data-auth-slot-placeholder]{width:11.65rem}"
    )
    expect(style).toContain("@media (max-width:359px){")
  })

  it("keeps both Sign up buttons on the ink primary style", () => {
    const source = readFileSync(
      path.join(process.cwd(), "components/header.tsx"),
      "utf8"
    )
    const buttons = source.match(
      /<Button className="bg-foreground text-background hover:bg-foreground\/90 hover:text-background/g
    )
    expect(buttons).toHaveLength(2)
  })

  it("lets the auth block replace the placeholder after mount", () => {
    // Source contract: the real buttons render in the same grid cell as the
    // placeholder, only once hasMounted is true, so the slot never shrinks.
    const source = readFileSync(
      path.join(process.cwd(), "components/header.tsx"),
      "utf8"
    )
    expect(source).toMatch(
      /data-auth-slot-placeholder[\s\S]*\{hasMounted && \(\s*<div data-auth-slot-content/
    )
    expect(source).toContain("<SignedIn>")
  })
})
