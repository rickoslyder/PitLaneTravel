/**
 * One site-wide navigation model. The header, footer, breadcrumbs and the
 * Plan page all read from here so labels and destinations never drift.
 */

export type NavLink = { readonly href: string; readonly label: string }

/** Top navigation, in display order. */
export const primaryNav: readonly NavLink[] = [
  { href: "/races", label: "Races" },
  { href: "/circuits", label: "Circuits" },
  { href: "/guides", label: "Guides" },
  { href: "/plan", label: "Plan" },
  { href: "/about", label: "About" }
]

/** Public planning shortcuts listed on /plan. */
export const planTools: readonly (NavLink & {
  readonly description: string
})[] = [
  {
    href: "/races/compare",
    label: "Compare races",
    description: "Put two race weekends side by side."
  },
  {
    href: "/guides/f1-2027-ticket-on-sale-dates",
    label: "Ticket on-sale tracker",
    description: "When tickets for each 2027 race go on sale, and where."
  }
]

/** Signed-in tools, listed on /plan and in their own sub-nav. */
export const accountNav: readonly NavLink[] = [
  { href: "/trips", label: "My Trips" },
  { href: "/budget", label: "Trip Budget" },
  { href: "/bookings", label: "Bookings" }
]

/**
 * Travel tools that predate the circuit pages. They keep working inside the
 * site shell until their content moves into each circuit page.
 */
export const legacyTravelTools: readonly NavLink[] = [
  { href: "/flights", label: "Flights" },
  { href: "/hotels", label: "Hotels" },
  { href: "/transport", label: "Transport" }
]

/** True when `pathname` is `href` or one of its sub-pages. */
export function isActivePath(pathname: string | null, href: string): boolean {
  if (!pathname) return false
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** Which top-nav item a page belongs to. Plan owns its tools. */
export function activePrimaryHref(pathname: string | null): string | null {
  if (!pathname) return null
  if (
    [...legacyTravelTools, ...accountNav].some(item =>
      isActivePath(pathname, item.href)
    )
  ) {
    return "/plan"
  }
  const match = primaryNav.find(item => isActivePath(pathname, item.href))
  return match?.href ?? null
}
