import { OpenFromBreakpoint } from "@/components/open-from-breakpoint"
import { UnitSwitcher } from "@/components/units/unit-switcher"
import { brand, brandCopy } from "@/config/brand"
import { SERIES } from "@/config/series"
import { primaryNav } from "@/lib/site-nav"
import { ChevronDown } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

const LINK_CLASS =
  "text-muted-foreground hover:text-foreground inline-flex min-h-11 min-w-11 items-center"

const LEGAL_LINKS = [
  { href: "/terms", label: "Terms of service" },
  { href: "/cancellation", label: "Cancellation policy" },
  { href: "/image-credits", label: "Photograph credits" }
] as const

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={LINK_CLASS}>
      {children}
    </Link>
  )
}

/**
 * A footer column: a disclosure on phones, open from 640px, and a plain
 * heading with its links once the five columns fit.
 */
function FooterGroup({
  title,
  children
}: {
  title: string
  children: ReactNode
}) {
  return (
    <details
      className="group border-b md:border-b-0 lg:row-span-2"
      data-open-from="640"
      data-follow-resize=""
      suppressHydrationWarning
    >
      <summary
        className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 lg:group-open:pointer-events-none lg:group-open:cursor-default [&::-webkit-details-marker]:hidden"
        data-static-from="1024"
        suppressHydrationWarning
      >
        <h2 className="text-base font-semibold md:text-lg">{title}</h2>
        <ChevronDown
          aria-hidden="true"
          className="size-4 transition-none group-open:rotate-180 lg:hidden"
        />
      </summary>
      <ul className="pb-2 text-sm">{children}</ul>
    </details>
  )
}

export function SiteFooter({
  packagesLive = false
}: {
  packagesLive?: boolean
}) {
  const copy = brandCopy(packagesLive)
  return (
    <footer className="border-t">
      <div className="max-w-page px-gutter mx-auto py-8 lg:py-4">
        <div className="grid grid-cols-1 md:grid-cols-3 md:gap-x-8 md:gap-y-6 lg:grid-cols-5 lg:gap-y-0">
          <div className="pb-3 md:pb-0">
            <h2 className="flex items-center text-base font-semibold md:min-h-11 md:text-lg">
              About {brand.name}
            </h2>
            <p className="text-muted-foreground mt-2 text-sm md:mt-0">
              {packagesLive
                ? copy.positioningShort
                : "Race weekend guides. We link you to the official ticket seller and don't sell tickets ourselves."}
            </p>
          </div>

          <FooterGroup title="Championships">
            {SERIES.map(s => (
              <li key={s.slug}>
                <FooterLink href={`/series/${s.slug}`}>{s.name}</FooterLink>
              </li>
            ))}
          </FooterGroup>

          <FooterGroup title="Explore">
            {primaryNav.map(link => (
              <li key={link.href}>
                <FooterLink href={link.href}>{link.label}</FooterLink>
              </li>
            ))}
            {packagesLive ? (
              <li>
                <FooterLink href="/packages">Packages</FooterLink>
              </li>
            ) : null}
          </FooterGroup>

          <FooterGroup title="Support">
            <li>
              <FooterLink href="/faq">FAQs</FooterLink>
            </li>
            <li>
              <FooterLink href="/contact">Contact us</FooterLink>
            </li>
            <li>
              <FooterLink href="/help">Help center</FooterLink>
            </li>
          </FooterGroup>

          <div className="pt-3 md:pt-0 lg:row-span-2">
            <h2 className="flex items-center text-base font-semibold md:min-h-11 md:text-lg">
              Legal
            </h2>
            <ul className="flex flex-wrap gap-x-5 text-sm lg:flex-col">
              <li>
                <FooterLink href="/privacy">Privacy policy</FooterLink>
              </li>
              <li className="[&_[data-privacy-settings]]:min-h-11">
                <div data-privacy-settings-slot="" />
              </li>
              {LEGAL_LINKS.map(link => (
                <li key={link.href}>
                  <FooterLink href={link.href}>{link.label}</FooterLink>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-muted-foreground order-last mt-4 border-t pt-4 text-center text-sm md:col-span-3 md:text-left lg:col-span-1 lg:col-start-1 lg:row-start-2 lg:mt-0 lg:self-end lg:border-t-0 lg:pt-0">
            © {new Date().getFullYear()} {brand.name}. All rights reserved.
          </p>
        </div>
        <UnitSwitcher className="mt-4 border-t pt-4" />
        <OpenFromBreakpoint />
      </div>
    </footer>
  )
}
