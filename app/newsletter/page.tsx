import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  BellRing,
  CalendarClock,
  CheckCircle2,
  Compass,
  Flag,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  Ticket
} from "lucide-react"
import {
  getCircuitsAction,
  getHubCircuitsAction
} from "@/actions/db/circuits-actions"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { GuideTableScroll } from "@/components/guides/guide-table-scroll"
import { NewsletterLandingSignup } from "@/components/newsletter/newsletter-landing-signup"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { brand } from "@/config/brand"
import { homeCrumb } from "@/lib/breadcrumbs"
import {
  CIRCUIT_TOPIC_CATALOG,
  findCircuitTopicBySlug,
  type CircuitTopicOption
} from "@/lib/newsletter/circuit-catalog"
import { isNewsletterSignupEnabled } from "@/lib/newsletter/settings"
import { SERIES_SLUGS, type SeriesSlug } from "@/lib/newsletter/topic-keys"
import { slugify } from "@/lib/series"
import {
  buildWebPageJsonLd,
  pageSeo,
  serializeJsonLd
} from "@/lib/site-metadata"

export const dynamic = "force-dynamic"

export const NEWSLETTER_PAGE_TITLE =
  "PitLane Travel newsletter: race updates by series and circuit | PitLane Travel"

export const NEWSLETTER_PAGE_DESCRIPTION =
  "Choose the series and circuits you follow and get confirmed race date, ticket and travel changes from official sources, as instant alerts or a weekly roundup."

const SERIES_SLUG_SET: ReadonlySet<string> = new Set(SERIES_SLUGS)

function isKnownSeriesSlug(slug: string): slug is SeriesSlug {
  return SERIES_SLUG_SET.has(slug)
}

async function loadNewsletterCircuits(): Promise<CircuitTopicOption[]> {
  const catalogFallback: CircuitTopicOption[] = CIRCUIT_TOPIC_CATALOG.map(
    entry => ({
      slug: entry.slug,
      name: entry.name,
      series: entry.series
    })
  )

  try {
    const [allResult, hubsResult] = await Promise.all([
      getCircuitsAction(),
      getHubCircuitsAction()
    ])
    if (!allResult.isSuccess || allResult.data.length === 0) {
      return catalogFallback
    }

    const hubSeriesBySlug = new Map<string, SeriesSlug[]>()
    if (hubsResult.isSuccess) {
      for (const hub of hubsResult.data) {
        const slug = slugify(hub.name)
        if (!slug) continue
        const series = hub.series
          .map(item => item.slug)
          .filter(isKnownSeriesSlug)
        if (series.length > 0) {
          hubSeriesBySlug.set(slug, series)
        }
      }
    }

    const bySlug = new Map<string, CircuitTopicOption>()
    for (const circuit of allResult.data) {
      const slug = slugify(circuit.name)
      if (!slug || bySlug.has(slug)) continue
      const catalogMatch = findCircuitTopicBySlug(slug)
      const series = hubSeriesBySlug.get(slug) ?? catalogMatch?.series ?? []
      bySlug.set(slug, {
        slug,
        name: catalogMatch?.name ?? circuit.name,
        series
      })
    }

    if (bySlug.size === 0) {
      return catalogFallback
    }

    return [...bySlug.values()].sort((a, b) =>
      a.name.localeCompare(b.name, "en-GB")
    )
  } catch {
    return catalogFallback
  }
}

export async function generateMetadata(): Promise<Metadata> {
  if (!isNewsletterSignupEnabled()) {
    return {
      title: `Page not found | ${brand.name}`,
      robots: { index: false, follow: false }
    }
  }

  const seo = pageSeo("/newsletter")
  return {
    title: NEWSLETTER_PAGE_TITLE,
    description: NEWSLETTER_PAGE_DESCRIPTION,
    robots: { index: true, follow: true },
    ...seo,
    openGraph: {
      ...seo.openGraph,
      title: NEWSLETTER_PAGE_TITLE,
      description: NEWSLETTER_PAGE_DESCRIPTION
    }
  }
}

const COVERAGE_CARDS = [
  {
    icon: CalendarClock,
    title: "Race moves and cancellations",
    summary:
      "Date shifts, rescheduled weekends, session adjustments and cancelled events once confirmed by the series or race promoter.",
    tags: ["Date moved", "Cancelled"]
  },
  {
    icon: Ticket,
    title: "Ticket on-sale changes",
    summary:
      "General sale openings, closing presale or registration windows and hospitality price changes from official ticket sellers.",
    tags: ["Tickets on sale", "Sale window ending", "Hospitality price changes"]
  },
  {
    icon: MapPin,
    title: "Grandstands and fan facilities",
    summary:
      "New or altered grandstands and viewing zones alongside rail shuttles, parking rules, camping and circuit access changes.",
    tags: ["New grandstands and seating", "Transport and fan facilities"]
  }
] as const

const CADENCE_ROWS = [
  {
    option: "Weekly digest",
    schedule: "Thursdays",
    bestFor:
      "One calm summary of every confirmed change across the series and circuits you follow."
  },
  {
    option: "Instant alerts",
    schedule: "When confirmed",
    bestFor:
      "Time-sensitive moves: race date shifts, cancellations and ticket windows opening or closing."
  }
] as const

const COMMITMENTS = [
  {
    icon: CheckCircle2,
    title: "Double opt-in",
    body: "You confirm your address from your inbox before any update is sent. Pending signups that are never confirmed are cleared automatically."
  },
  {
    icon: ShieldCheck,
    title: "Checked before sending",
    body: "Every update links to its official public source and is checked against the live PitLane Travel race or circuit page."
  },
  {
    icon: SlidersHorizontal,
    title: "One-click control",
    body: "Every email includes links to adjust your series, circuits and cadence or unsubscribe immediately with no account required."
  }
] as const

export default async function NewsletterPage() {
  if (!isNewsletterSignupEnabled()) {
    notFound()
  }

  const circuits = await loadNewsletterCircuits()

  const webPageJsonLd = buildWebPageJsonLd({
    name: NEWSLETTER_PAGE_TITLE,
    description: NEWSLETTER_PAGE_DESCRIPTION,
    pathname: "/newsletter"
  })

  const facts = [
    {
      icon: Flag,
      label: "Five series",
      detail: "Formula 1, MotoGP, IndyCar, WEC and Formula E"
    },
    {
      icon: Compass,
      label: `${circuits.length} circuits`,
      detail: "Follow individual venues across every season"
    },
    {
      icon: BellRing,
      label: "Your cadence",
      detail: "Instant alerts, a Thursday weekly digest, or both"
    },
    {
      icon: ShieldCheck,
      label: "Official sources",
      detail: "Series, promoters, circuits and official ticket sellers"
    }
  ] as const

  return (
    <PageContainer className="pb-section">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(webPageJsonLd)
        }}
      />
      <SiteBreadcrumb
        items={[homeCrumb, { name: "Newsletter", path: "/newsletter" }]}
      />

      <PageIntro
        eyebrow="PitLane Travel newsletter"
        title="Race updates by series and circuit"
        lede="Pick the championships and venues you follow. We send confirmed race date moves, cancellations, ticket windows and grandstand changes from official sources—as instant alerts or a weekly roundup."
      />

      <section aria-label="At a glance" className="pb-8">
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(fact => {
            const Icon = fact.icon
            return (
              <div
                key={fact.label}
                className="border-border bg-card flex items-start gap-3 rounded-lg border p-4"
              >
                <span
                  className="bg-brand-tint text-brand-text mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md"
                  aria-hidden="true"
                >
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <dt className="text-foreground text-small font-semibold">
                    {fact.label}
                  </dt>
                  <dd className="text-muted-foreground text-small">
                    {fact.detail}
                  </dd>
                </div>
              </div>
            )
          })}
        </dl>
      </section>

      <section
        aria-labelledby="choose-updates"
        className="border-border py-section space-y-6 border-t"
      >
        <div className="max-w-reading space-y-2">
          <h2
            id="choose-updates"
            className="text-h2 text-foreground font-semibold"
          >
            Choose what you follow
          </h2>
          <p className="text-muted-foreground text-body">
            Select any combination of series, circuits and change types. Leave
            series and circuits unselected if you want updates across all five
            championships.
          </p>
        </div>

        <NewsletterLandingSignup circuits={circuits} />
      </section>

      <section
        aria-labelledby="what-subscribers-get"
        className="border-border py-section space-y-6 border-t"
      >
        <div className="max-w-reading space-y-2">
          <h2
            id="what-subscribers-get"
            className="text-h2 text-foreground font-semibold"
          >
            What subscribers get
          </h2>
          <p className="text-muted-foreground text-body">
            Plain, sourced updates focused on the changes that affect a race
            trip—no rumour roundups, no filler.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {COVERAGE_CARDS.map(card => {
            const Icon = card.icon
            return (
              <Card key={card.title} className="border-border bg-card h-full">
                <CardContent className="flex h-full flex-col justify-between gap-4 p-5 sm:p-6">
                  <div className="space-y-3">
                    <span
                      className="bg-brand-tint text-brand-text inline-flex size-9 items-center justify-center rounded-md"
                      aria-hidden="true"
                    >
                      <Icon className="size-5" />
                    </span>
                    <h3 className="text-h3 text-foreground font-semibold">
                      {card.title}
                    </h3>
                    <p className="text-muted-foreground text-body">
                      {card.summary}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {card.tags.map(tag => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      <section
        aria-labelledby="how-it-works"
        className="border-border py-section space-y-8 border-t"
      >
        <div className="max-w-reading space-y-2">
          <h2
            id="how-it-works"
            className="text-h2 text-foreground font-semibold"
          >
            How delivery works
          </h2>
          <p className="text-muted-foreground text-body">
            Choose instant alerts for urgent changes, the weekly Thursday
            roundup for a single digest, or both.
          </p>
        </div>

        <GuideTableScroll label="Newsletter delivery cadence">
          <div className="border-border bg-card rounded-lg border">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-border bg-muted/50 border-b">
                  <th
                    scope="col"
                    className="text-foreground text-small p-3 font-semibold sm:px-4"
                  >
                    Option
                  </th>
                  <th
                    scope="col"
                    className="text-foreground text-small p-3 font-semibold sm:px-4"
                  >
                    When it sends
                  </th>
                  <th
                    scope="col"
                    className="text-foreground text-small p-3 font-semibold sm:px-4"
                  >
                    Best for
                  </th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {CADENCE_ROWS.map(row => (
                  <tr key={row.option}>
                    <th
                      scope="row"
                      className="text-foreground text-small px-3 py-3.5 font-semibold sm:px-4"
                    >
                      {row.option}
                    </th>
                    <td className="text-muted-foreground text-small px-3 py-3.5 sm:whitespace-nowrap sm:px-4">
                      {row.schedule}
                    </td>
                    <td className="text-muted-foreground text-small px-3 py-3.5 sm:px-4">
                      {row.bestFor}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GuideTableScroll>

        <div className="grid gap-4 md:grid-cols-3">
          {COMMITMENTS.map(item => {
            const Icon = item.icon
            return (
              <Card key={item.title} className="border-border bg-card">
                <CardContent className="space-y-2.5 p-5">
                  <Icon className="text-brand-text size-5" aria-hidden="true" />
                  <h3 className="text-h3 text-foreground font-semibold">
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground text-small">
                    {item.body}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="border-border bg-muted/40 flex flex-wrap items-center justify-between gap-4 rounded-lg border p-5">
          <p className="text-muted-foreground text-small max-w-measure">
            Planning a race weekend right now? Browse the full calendar or
            circuit guides while you decide which venues to follow.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/races"
              className="border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring inline-flex min-h-[44px] items-center rounded-md border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2"
            >
              Browse races
            </Link>
            <Link
              href="/circuits"
              className="border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring inline-flex min-h-[44px] items-center rounded-md border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2"
            >
              Explore circuits
            </Link>
          </div>
        </div>
      </section>
    </PageContainer>
  )
}
