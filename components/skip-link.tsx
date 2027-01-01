"use client"

import { usePathname } from "next/navigation"

/**
 * The first control on every page. On the home page it lands on the headline,
 * which keeps the hero actions next in the tab order.
 */
export function SkipLink() {
  const pathname = usePathname()
  return (
    <a
      href={pathname === "/" ? "#home-title" : "#main-content"}
      className={`focus:bg-background focus:text-foreground focus:ring-ring sr-only z-[80] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-md focus:px-4 focus:py-3 focus:text-sm focus:font-medium focus:shadow-lg focus:outline-none focus:ring-2 ${
        pathname === "/races" ? "size-11" : ""
      }`}
    >
      Skip to main content
    </a>
  )
}
