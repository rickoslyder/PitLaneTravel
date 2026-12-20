import { Metadata } from "next"
import Link from "next/link"
import { AccountToolLinks } from "@/components/account-tool-links"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { ToolCard } from "@/components/hub/tool-card"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { SERIES } from "@/config/series"
import {
  SERIES_FACTS_CHECKED_ON,
  seriesSeason
} from "@/data/series-season-facts"
import { homeCrumb, planCrumb } from "@/lib/breadcrumbs"
import { hubPhoto, type HubPhoto } from "@/lib/hub-photos"
import { COMPARE_MAX, COMPARE_ROW_LABELS } from "@/lib/race-compare-rows"
import { formatIsoRange, checkedLabel } from "@/lib/series-season"
import { getPackagesAvailability } from "@/lib/packages-availability"
import { accountNav } from "@/lib/site-nav"
import { ticketStatusSummary } from "@/lib/ticket-status-summary"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Plan Your Race Trip | PitLane Travel",
  description:
    "Plan a race weekend: compare races, check when tickets go on sale, read the circuit guides, save your trips and keep a trip budget."
}

const accountDescriptions: Record<string, string> = {
  "/trips": "Save the races you are going to and keep your plans together.",
  "/budget": "Add up tickets, travel and stay for one race weekend.",
  "/bookings": "Bookings you have made through PitLane Travel."
}

/** The photograph, with the caption the card shows under it. */
function captioned(slug: string, venue: string): HubPhoto | null {
  const photo = hubPhoto(slug)
  return photo ? { ...photo, venue } : null
}

const STEPS = [
  {
    title: "Pick a race",
    body: "Start on the race calendar, or compare up to three weekends side by side.",
    href: "/races",
    cta: "Race calendar"
  },
  {
    title: "Check the tickets",
    body: "Each race page shows who sells the tickets, whether they are on sale, and the date that was last checked.",
    href: "/guides/f1-2027-ticket-on-sale-dates",
    cta: "F1 on-sale dates"
  },
  {
    title: "Choose a seat",
    body: "Circuit pages describe each grandstand and what it looks onto, before you buy.",
    href: "/circuits",
    cta: "Circuit guides"
  },
  {
    title: "Work out getting there",
    body: "The circuit page covers the nearest airports, how to get to the track and where to stay.",
    href: "/circuits",
    cta: "Getting there"
  },
  {
    title: "Save it and add it up",
    body: "Save the race to your trips, then use the trip budget for tickets, travel and the stay.",
    href: "/trips",
    cta: "My trips"
  }
] as const

export default async function PlanPage() {
  const { siteWide } = await getPackagesAvailability()
  const tickets = ticketStatusSummary(2027)
  const signedInTools = accountNav.filter(item => item.href !== "/bookings")
  const series = [...SERIES].sort((a, b) => a.sortOrder - b.sortOrder)

  const tools = [
    {
      href: "/races/compare",
      title: "Compare races",
      description: `Add up to ${COMPARE_MAX} races and read them in one table.`,
      detail: [`Shows: ${COMPARE_ROW_LABELS.join(", ").toLowerCase()}`],
      photo: captioned("circuit-de-spa-francorchamps", "Spa-Francorchamps")
    },
    {
      href: "/guides/f1-2027-ticket-on-sale-dates",
      title: "Ticket on-sale tracker",
      description: "When tickets for each 2027 race go on sale, and where.",
      detail: [
        "Names the seller for each race",
        "Dated: says when it was checked"
      ],
      photo: captioned("autodromo-nazionale-monza", "Monza")
    },
    {
      href: "/races",
      title: "Race calendar",
      description:
        "Dates and venues for every Formula 1, MotoGP, IndyCar, WEC and Formula E race.",
      detail: ["Filter by series and search by race"],
      photo: captioned("silverstone-circuit", "Silverstone")
    },
    {
      href: "/circuits",
      title: "Circuit guides",
      description:
        "Getting there, where to sit and what to know before you go, one circuit at a time.",
      detail: ["Grandstand pages for the circuits that have them"],
      photo: captioned("circuit-de-monaco", "Monaco")
    },
    {
      href: "/guides",
      title: "Guides",
      description:
        "Decision guides: which race first, what a trip costs, which day to go.",
      detail: ["Each names its sources and when they were checked"],
      photo: captioned(
        "indianapolis-motor-speedway",
        "Indianapolis Motor Speedway"
      )
    },
    ...(siteWide
      ? [
          {
            href: "/packages",
            title: "Packages",
            description: "Race packages from named travel companies.",
            detail: ["Official sellers only, with the from-price"],
            photo: captioned("yas-marina-circuit", "Yas Marina")
          }
        ]
      : [])
  ]

  return (
    <PageContainer className="pb-section">
      <SiteBreadcrumb
        items={[homeCrumb, planCrumb]}
        linkClassName="inline-flex min-h-11 items-center"
      />
      <PageIntro
        title="Plan your trip"
        lede={
          <>
            Getting there, where to stay and getting around are on each{" "}
            <Link href="/circuits" className="text-foreground underline">
              circuit page
            </Link>
            . These tools help you choose a race, check the tickets and keep
            your plans together.
          </>
        }
      />

      <section aria-labelledby="plan-glance" className="space-y-4 py-4">
        <h2 id="plan-glance" className="text-h2 font-semibold">
          The 2027 season at a glance
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="bg-card rounded-xl border p-4">
            <dt className="text-muted-foreground text-small font-medium uppercase tracking-wide">
              Races with a checked ticket status
            </dt>
            <dd className="text-foreground mt-1 text-3xl font-bold">
              {tickets.total}
            </dd>
            <dd className="text-muted-foreground text-small mt-1">
              Across six series. Checked on the seller&apos;s page,{" "}
              {formatIsoRange(tickets.oldestCheck, tickets.newestCheck)}
            </dd>
          </div>
          <div className="bg-card rounded-xl border p-4">
            <dt className="text-muted-foreground text-small font-medium uppercase tracking-wide">
              Tickets on sale
            </dt>
            <dd className="text-foreground mt-1 text-3xl font-bold">
              {tickets.onSale}
            </dd>
            <dd className="text-muted-foreground text-small mt-1">
              Open at the official seller
            </dd>
          </div>
          <div className="bg-card rounded-xl border p-4">
            <dt className="text-muted-foreground text-small font-medium uppercase tracking-wide">
              Waitlist, register interest or presale
            </dt>
            <dd className="text-foreground mt-1 text-3xl font-bold">
              {tickets.limited}
            </dd>
            <dd className="text-muted-foreground text-small mt-1">
              Not on general sale yet
            </dd>
          </div>
          <div className="bg-card rounded-xl border p-4">
            <dt className="text-muted-foreground text-small font-medium uppercase tracking-wide">
              Not on sale yet
            </dt>
            <dd className="text-foreground mt-1 text-3xl font-bold">
              {tickets.notOnSale}
            </dd>
            <dd className="text-muted-foreground text-small mt-1">
              The seller has not opened sales
            </dd>
          </div>
          <div className="bg-card rounded-xl border p-4">
            <dt className="text-muted-foreground text-small font-medium uppercase tracking-wide">
              Sold out
            </dt>
            <dd className="text-foreground mt-1 text-3xl font-bold">
              {tickets.soldOut}
            </dd>
            <dd className="text-muted-foreground text-small mt-1">
              Sold out at the official seller
            </dd>
          </div>
        </dl>
        <ul className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {series.map(entry => {
            const season = seriesSeason(entry.slug)
            if (!season) return null
            return (
              <li key={entry.slug}>
                <Link
                  href={`/series/${entry.slug}`}
                  className="hover:border-foreground/40 bg-card block h-full rounded-lg border p-3 transition-colors"
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <span
                      aria-hidden
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: entry.accentColor }}
                    />
                    {entry.shortName}
                  </span>
                  <span className="text-foreground mt-1 block text-sm">
                    {season.count} {season.countNoun}
                  </span>
                  <span className="text-muted-foreground text-small block">
                    {formatIsoRange(season.opener.start, season.opener.start)}{" "}
                    to {formatIsoRange(season.finale.end, season.finale.end)}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
        <p className="text-muted-foreground text-small max-w-reading">
          Ticket counts come from the checked statuses on the race pages. Season
          sizes and dates are from each series&apos; own calendar,{" "}
          {checkedLabel(SERIES_FACTS_CHECKED_ON)}. A status can change after the
          date it was checked, so confirm with the seller before you buy.
        </p>
      </section>

      <section aria-labelledby="plan-choose" className="space-y-4 py-6">
        <h2 id="plan-choose" className="text-h2 font-semibold">
          Choose a race
        </h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map(tool => (
            <li key={tool.href}>
              <ToolCard {...tool} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="plan-steps" className="space-y-4 py-6">
        <h2 id="plan-steps" className="text-h2 font-semibold">
          A trip in five steps
        </h2>
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="bg-card flex flex-col gap-2 rounded-xl border p-4"
            >
              <span
                aria-hidden
                className="bg-foreground text-background flex size-7 items-center justify-center rounded-full text-sm font-bold"
              >
                {index + 1}
              </span>
              <h3 className="text-foreground font-semibold">{step.title}</h3>
              <p className="text-muted-foreground flex-1 text-sm">
                {step.body}
              </p>
              <Link
                href={step.href}
                className="text-primary inline-flex min-h-11 items-center text-sm font-medium hover:underline"
              >
                {step.cta} →
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="plan-account" className="space-y-4 py-4">
        <h2 id="plan-account" className="text-h2 font-semibold">
          Your trips
        </h2>
        <AccountToolLinks
          items={signedInTools.map(item => ({
            ...item,
            description: accountDescriptions[item.href] ?? ""
          }))}
        />
      </section>
    </PageContainer>
  )
}
