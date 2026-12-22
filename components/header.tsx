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

    const onKeyDown = (event: KeyboardEvent) => {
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
            className="flex min-w-0 items-center gap-2 hover:opacity-80"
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
              className="aria-[current=page]:bg-secondary whitespace-nowrap rounded-full px-2 py-1 text-sm hover:opacity-80 lg:px-3 lg:text-base"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex h-9 items-center gap-2 lg:gap-4">
          <ThemeSwitcher />

          {hasMounted && (
            <>
              <SignedOut>
                <div className="hidden lg:block">
                  <SignInButton>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-sm lg:text-base"
                    >
                      Login
                    </Button>
                  </SignInButton>
                </div>

                <SignUpButton>
                  <Button
                    className="bg-foreground text-background hover:bg-foreground/90 hover:text-background whitespace-nowrap text-sm lg:text-base"
                    size="sm"
                  >
                    Sign Up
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
            </>
          )}

          <div className="lg:hidden">
            <Button
              ref={menuButtonRef}
              type="button"
              variant="ghost"
              size="sm"
              onClick={toggleMenu}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav"
              aria-label="Menu"
              className="p-1 sm:p-2"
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
          <ul className="max-w-page mx-auto space-y-4 p-6">
            <li>
              <Link
                href="/"
                className="hover:text-primary/80 block text-lg font-medium"
                onClick={toggleMenu}
              >
                Home
              </Link>
            </li>
            {links.map(link => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={activeHref === link.href ? "page" : undefined}
                  className="hover:text-primary/80 block text-lg font-medium aria-[current=page]:underline aria-[current=page]:underline-offset-4"
                  onClick={toggleMenu}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <SignedOut>
              <li className="pt-4 sm:hidden">
                <SignInButton>
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </SignInButton>
              </li>
            </SignedOut>
          </ul>
        </nav>
      )}
    </header>
  )
}
