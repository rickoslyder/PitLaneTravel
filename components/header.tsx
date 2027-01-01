/*
<ai_context>
This client component provides the header for the app.
</ai_context>
*/

"use client"

import { Button } from "@/components/ui/button"
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton
} from "@clerk/nextjs"
import { Calendar, Flag, Menu, Wallet, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ThemeSwitcher } from "./utilities/theme-switcher"
import { brand } from "@/config/brand"
import { isScrolledFromTop } from "@/lib/scroll-signals"
import { activePrimaryHref, primaryNav } from "@/lib/site-nav"
import { usePathname } from "next/navigation"

/** Widths are the measured Sign up button, and Log in plus Sign up from 1024px. */
const HEADER_SHELL_CSS = `
[data-site-header]{min-height:var(--site-header-height,4rem)}
[data-auth-slot]{display:grid;align-items:center;justify-items:end;height:2.75rem}
[data-auth-slot-placeholder]{display:block;grid-area:1/1;height:2.75rem;width:4.65625rem}
[data-auth-slot-content]{display:flex;align-items:center;gap:.5rem;grid-area:1/1}
@media (min-width:640px){[data-auth-slot-placeholder]{width:5.15625rem}}
@media (min-width:1024px){[data-auth-slot-placeholder]{width:11.65rem}[data-auth-slot-content]{gap:1rem}}
@media (max-width:359px){[data-auth-slot]{margin-right:-.5rem}[data-auth-slot-placeholder]{display:none}}
`

export default function Header() {
  const links = primaryNav
  const pathname = usePathname()
  const activeHref = activePrimaryHref(pathname)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const isScrolledRef = useRef(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  // The server renders the header before Clerk loads, so <SignedOut> and
  // <SignedIn> are empty in the HTML. On a warm load Clerk can finish loading
  // while React is still hydrating a long page, and the auth buttons would
  // then appear mid-hydration and fail to match the HTML (minified React error 418).
  // Rendering them only after mount keeps hydration identical to the server.
  const [hasMounted, setHasMounted] = useState(false)

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  useEffect(() => {
    setHasMounted(true)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return

    const panel = document.getElementById("mobile-nav")
    const toggle = menuButtonRef.current
    if (!panel) return

    const marked: HTMLElement[] = []
    const visit = (el: Element) => {
      if (!(el instanceof HTMLElement)) return
      if (el === panel || el === toggle) return
      if (el.contains(panel) || (toggle && el.contains(toggle))) {
        Array.from(el.children).forEach(visit)
        return
      }
      el.setAttribute("inert", "")
      marked.push(el)
    }
    Array.from(document.body.children).forEach(visit)

    panel.querySelector<HTMLElement>("a[href], button:not([disabled])")?.focus()

    const focusables = () => {
      const items: HTMLElement[] = []
      if (toggle && toggle.getClientRects().length > 0) items.push(toggle)
      panel
        .querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
        .forEach(el => {
          if (el.getClientRects().length > 0 && !el.closest("[inert]")) {
            items.push(el)
          }
        })
      return items
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab") {
        // Keep Tab / Shift+Tab cycling between the close button and the
        // menu's own links and buttons instead of leaving the page.
        const items = focusables()
        if (items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        const active = document.activeElement
        const index = items.indexOf(active as HTMLElement)
        if (event.shiftKey) {
          if (index <= 0) {
            event.preventDefault()
            last.focus()
          }
        } else if (index === -1 || index === items.length - 1) {
          event.preventDefault()
          first.focus()
        }
        return
      }
      if (event.key !== "Escape") return
      event.preventDefault()
      setIsMenuOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)

    return () => {
      marked.forEach(el => el.removeAttribute("inert"))
      document.removeEventListener("keydown", onKeyDown)
      const toggleButton = menuButtonRef.current
      if (toggleButton && toggleButton.getClientRects().length > 0) {
        toggleButton.focus()
      }
    }
  }, [isMenuOpen])

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)")
    const closeOnDesktop = () => {
      if (desktop.matches) setIsMenuOpen(false)
    }
    desktop.addEventListener("change", closeOnDesktop)
    return () => desktop.removeEventListener("change", closeOnDesktop)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      const next = isScrolledFromTop(window.scrollY)
      if (next === isScrolledRef.current) return
      isScrolledRef.current = next
      setIsScrolled(next)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <header
      data-site-header=""
      data-scrolled={isScrolled ? "" : undefined}
      className={`site-header sticky top-0 z-50 transition-colors ${
        isScrolled ? "shadow-sm" : "bg-background"
      }`}
    >
      <div className="max-w-page px-gutter mx-auto flex h-[var(--site-header-height)] items-center justify-between">
        <div className="flex min-w-0 items-center">
          <Link
            href="/"
            className="flex min-h-11 min-w-0 items-center gap-2 hover:opacity-80"
          >
            <Flag
              aria-hidden="true"
              className="text-foreground size-7 shrink-0 sm:size-8"
            />
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-base font-semibold tracking-tight sm:text-lg">
                {brand.name}
              </span>
              <span className="text-muted-foreground hidden max-w-[16rem] text-xs font-normal leading-snug lg:block">
                {brand.tagline}
              </span>
            </span>
          </Link>
        </div>

        <nav
          aria-label="Main"
          className="absolute left-1/2 hidden -translate-x-1/2 space-x-1 font-semibold lg:flex lg:space-x-2"
        >
          {links.map(link => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={activeHref === link.href ? "page" : undefined}
              className="aria-[current=page]:bg-secondary inline-flex h-11 min-w-11 items-center justify-center whitespace-nowrap rounded-full px-2 text-sm hover:opacity-80 lg:px-3 lg:text-base"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex h-11 items-center gap-2 lg:gap-4">
          <ThemeSwitcher />

          {/* The auth slot keeps its width from the first render. The server
              HTML and the first client render hold an empty placeholder of the
              same size as the Sign up button (Log in and Sign up from 1024px),
              so the theme and menu buttons do not move when Clerk loads and the
              real buttons mount. Under 360px the Sign up button is hidden, so
              the slot is empty and a negative margin cancels its flex gap.
              The slot's rules are inline, not utility classes: /races loads
              its full stylesheet after first paint, and the width has to be in
              place before then. */}
          <style>{HEADER_SHELL_CSS}</style>
          <div data-auth-slot="">
            <span aria-hidden="true" data-auth-slot-placeholder="" />
            {hasMounted && (
              <div data-auth-slot-content="">
                <SignedOut>
                  <div className="hidden lg:block">
                    <SignInButton>
                      <Button
                        variant="outline"
                        className="h-11 px-4 text-sm lg:text-base"
                      >
                        Log in
                      </Button>
                    </SignInButton>
                  </div>

                  <SignUpButton>
                    <Button className="bg-foreground text-background hover:bg-foreground/90 hover:text-background h-11 whitespace-nowrap px-3 text-sm max-[359px]:hidden sm:px-4 lg:text-base">
                      Sign up
                    </Button>
                  </SignUpButton>
                </SignedOut>

                <SignedIn>
                  <UserButton>
                    <UserButton.MenuItems>
                      <UserButton.Link
                        label="My Trips"
                        href="/trips"
                        labelIcon={<Calendar className="size-4" />}
                      />
                      <UserButton.Link
                        label="Trip Budget"
                        href="/budget"
                        labelIcon={<Wallet className="size-4" />}
                      />
                    </UserButton.MenuItems>
                  </UserButton>
                </SignedIn>
              </div>
            )}
          </div>

          <div className="lg:hidden">
            <Button
              ref={menuButtonRef}
              type="button"
              variant="ghost"
              onClick={toggleMenu}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              className="size-11 p-0"
            >
              {isMenuOpen ? (
                <X className="size-5 sm:size-6" />
              ) : (
                <Menu className="size-5 sm:size-6" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Primary"
          className="bg-background fixed inset-0 top-[var(--site-header-height)] lg:hidden"
        >
          <ul className="max-w-page px-gutter mx-auto pt-2">
            {links.map(link => (
              <li key={link.href} className="border-b">
                <Link
                  href={link.href}
                  aria-current={activeHref === link.href ? "page" : undefined}
                  className="hover:text-primary/80 flex h-12 items-center text-lg font-medium aria-[current=page]:underline aria-[current=page]:underline-offset-4"
                  onClick={toggleMenu}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <SignedOut>
            <div className="max-w-page px-gutter mx-auto flex gap-3 pt-4">
              <SignInButton>
                <Button variant="outline" className="h-11 flex-1">
                  Log in
                </Button>
              </SignInButton>
              <SignUpButton>
                <Button className="bg-foreground text-background hover:bg-foreground/90 hover:text-background h-11 flex-1">
                  Sign up
                </Button>
              </SignUpButton>
            </div>
          </SignedOut>
        </nav>
      )}
    </header>
  )
}
