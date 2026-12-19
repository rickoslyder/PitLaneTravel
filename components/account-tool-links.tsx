"use client"

import { SignedIn, SignedOut } from "@clerk/nextjs"
import Link from "next/link"
import { useEffect, useState } from "react"

type Item = { href: string; label: string; description: string }

/**
 * Signed-in tools on /plan. Rendered on the client so the public page stays
 * cacheable and signed-out visitors go straight to sign-in, not a redirect.
 */
export function AccountToolLinks({ items }: { items: readonly Item[] }) {
  // The server renders this before Clerk loads, so <SignedIn> and <SignedOut>
  // are empty in the HTML. If Clerk finishes loading while React is still
  // hydrating, the links would appear mid-hydration and fail to match the
  // HTML. Rendering them only after mount keeps hydration identical.
  const [hasMounted, setHasMounted] = useState(false)
  useEffect(() => {
    setHasMounted(true)
  }, [])
  const card =
    "hover:border-foreground/40 bg-card group block h-full rounded-lg border p-5 transition-colors"
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(item => (
        <li key={item.href}>
          {hasMounted && (
            <>
              <SignedIn>
                <Link href={item.href} className={card}>
                  <h3 className="font-semibold group-hover:underline">
                    {item.label}
                  </h3>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {item.description}
                  </p>
                </Link>
              </SignedIn>
              <SignedOut>
                <Link
                  href={`/login?redirect_url=${encodeURIComponent(item.href)}`}
                  className={card}
                >
                  <h3 className="font-semibold group-hover:underline">
                    {item.label}
                  </h3>
                  <p className="text-muted-foreground mt-1 text-sm">
                    Sign in to use it. {item.description}
                  </p>
                </Link>
              </SignedOut>
            </>
          )}
        </li>
      ))}
    </ul>
  )
}
