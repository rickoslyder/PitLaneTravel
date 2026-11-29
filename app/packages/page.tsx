import { Metadata } from "next"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import {
  OfficialPackageRaceSection,
  raceAnchor
} from "@/components/packages/official-packages"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { brand } from "@/config/brand"
import { siteCopy } from "@/config/site-copy"
import {
  OFFICIAL_PACKAGE_RACES,
  PACKAGES_CHECKED_ON
} from "@/data/official-packages"
import { homeCrumb } from "@/lib/breadcrumbs"
import { pageSeo } from "@/lib/site-metadata"

const none = siteCopy(false)
const title = none.packagesTitle
const description = none.packagesDescription
const seo = pageSeo("/packages")

export const metadata: Metadata = {
  title,
  description,
  alternates: seo.alternates,
  openGraph: {
    title,
    description,
    type: "website",
    url: seo.openGraph.url,
    locale: "en_GB",
    siteName: brand.name,
    images: seo.openGraph.images
  },
  twitter: {
    card: "summary",
    title,
    description
  }
}

export default function PackagesPage() {
  const copy = siteCopy(false)
  const races = [...OFFICIAL_PACKAGE_RACES].sort((a, b) => a.round - b.round)

  return (
    <PageContainer className="pb-section">
      <SiteBreadcrumb
        items={[homeCrumb, { name: copy.packagesHeading, path: "/packages" }]}
      />
      <PageIntro title={copy.packagesHeading} lede={copy.packagesLede} />

      <div className="max-w-reading space-y-3">
        <p className="hidden md:block">
          For each race we list the lowest F1 Experiences price first, then the
          circuit&apos;s own hospitality where it shows a price, then
          hospitality on the official F1 store. Prices are the &quot;from&quot;
          price each seller showed on {PACKAGES_CHECKED_ON}, in its own
          currency. They change often, so check the seller&apos;s page before
          you book.
        </p>
        <p className="md:hidden">
          Prices are the &quot;from&quot; figure each official seller showed on{" "}
          {PACKAGES_CHECKED_ON}, in its own currency.
        </p>
        <p>
          PitLane doesn&apos;t sell these packages. Every link goes straight to
          the official seller, with no affiliate tracking. Want a seat without
          hospitality?{" "}
          <Link
            href="/races"
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            Find your race
          </Link>{" "}
          for tickets.
        </p>
      </div>

      <nav aria-label="Races" className="mt-8">
        <p className="text-muted-foreground text-small font-medium uppercase tracking-wide">
          Jump to a race
        </p>
        <div className="relative mt-3">
          <ul className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] md:flex-wrap md:overflow-visible md:pb-0 [&::-webkit-scrollbar]:hidden">
            {races.map(race => (
              <li key={race.round} className="shrink-0">
                <a
                  href={`#${raceAnchor(race)}`}
                  className="hover:bg-muted inline-flex whitespace-nowrap rounded-full border px-3 py-1"
                >
                  {race.name.replace(/ Grand Prix$/, "")}
                  {race.access !== "on-sale" ? (
                    <span className="text-muted-foreground">
                      &nbsp;·{" "}
                      {race.access === "deposit-only" ? "deposit" : "waitlist"}
                    </span>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
          <div
            aria-hidden
            className="from-background pointer-events-none absolute inset-y-0 right-0 flex w-8 items-center justify-end bg-gradient-to-l to-transparent md:hidden"
          >
            <ChevronRight className="text-muted-foreground size-4" />
          </div>
        </div>
      </nav>

      <div className="mt-10 space-y-10">
        {races.map(race => (
          <OfficialPackageRaceSection key={race.round} race={race} />
        ))}
      </div>

      <p className="text-muted-foreground max-w-reading mt-12 border-t pt-6">
        Barcelona, Zandvoort and Sepang have no Formula 1 race in 2027, so no
        official 2027 packages are listed for them.
      </p>
    </PageContainer>
  )
}
