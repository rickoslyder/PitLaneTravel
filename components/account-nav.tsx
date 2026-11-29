"use client"

import { accountNav, isActivePath } from "@/lib/site-nav"
import Link from "next/link"
import { usePathname } from "next/navigation"

/** Secondary nav for the signed-in tools, inside the site shell. */
export function AccountNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Your trips" className="border-b">
      <ul className="-mb-px flex flex-wrap gap-x-6 text-sm font-medium">
        {accountNav.map(item => {
          const active = isActivePath(pathname, item.href)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="text-muted-foreground hover:text-foreground aria-[current=page]:border-foreground aria-[current=page]:text-foreground inline-flex min-h-11 items-center border-b-2 border-transparent"
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
