import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/components/ui/breadcrumb"
import { PageIntro } from "@/components/design/page-intro"
import { GuideCard } from "@/components/hub/guide-card"
import {
  GUIDE_SERIES_ACCENT,
  GUIDE_SERIES_LABEL,
  type GuideSeries
} from "@/data/guide-hub"
import { brand } from "@/config/brand"
import { groupGuidesBySeries } from "@/lib/guide-hub"
import {
  buildGuidesIndexBreadcrumbJsonLd,
  formatGuideDate,
  listGuides,
  serializeJsonLd
} from "@/lib/guides"
import { pageSeo } from "@/lib/site-metadata"
import type { Metadata } from "next"
import Link from "next/link"

const title = `Guides | ${brand.name}`
const description = `Decision guides for choosing a motorsport trip. Each article names the sources its dates were checked against. ${brand.name} does not sell tickets or packages.`
const seo = pageSeo("/guides")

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

const SERIES_BLURB: Readonly<Record<GuideSeries, string>> = {
  f1: "When tickets go on sale, what a weekend costs, hospitality against a grandstand, and where to stay.",
  indycar:
    "The Indianapolis 500, Mid-Ohio and Phoenix planners, plus every 2027 on-sale date and price.",
  motogp:
    "Choosing a first MotoGP round, and a ticket and travel guide for the Sachsenring.",
  wec: "Le Mans, Spa and the other 2027 rounds: which one to book, and what the tickets cost.",
  "formula-e": "Guides for Formula E rounds.",
  multi:
    "Guides that compare series, pair two races in one trip, or help you pick a first race."
}

function sectionId(series: GuideSeries | null): string {
  return `guides-${series ?? "more"}`
}

export default function GuidesIndexPage() {
  const guides = listGuides()
  const groups = groupGuidesBySeries(guides)
  const latest = guides.reduce(
    (best, guide) => (guide.updatedAt > best ? guide.updatedAt : best),
    ""
  )
  const seriesCount = new Set(
    groups.flatMap(group =>
      group.series && group.series !== "multi" ? [group.series] : []
    )
  ).size

  return (
    <div className="max-w-page px-gutter mx-auto w-full py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildGuidesIndexBreadcrumbJsonLd())
        }}
      />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Guides</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <PageIntro className="mt-6 py-0" title="Guides" lede={description} />

      <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Guides", value: String(guides.length) },
          {
            label: "Series covered",
            value: `${seriesCount} of 5`
          },
          {
            label: "Latest update",
            value: formatGuideDate(latest)
          },
          {
            label: "Every guide shows",
            value: "Its sources and check dates"
          }
        ].map(item => (
          <div key={item.label} className="bg-card rounded-xl border p-4">
            <dt className="text-muted-foreground text-small font-medium uppercase tracking-wide">
              {item.label}
            </dt>
            <dd className="text-foreground mt-1 text-lg font-semibold leading-snug">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      <nav aria-label="Guides by series" className="mt-8">
        <p className="text-muted-foreground text-small font-medium uppercase tracking-wide">
          Jump to a series
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {groups.map(group => (
            <li key={sectionId(group.series)}>
              <a
                href={`#${sectionId(group.series)}`}
                className="hover:bg-muted inline-flex items-center gap-2 rounded-full border px-3 py-1"
              >
                <span
                  aria-hidden
                  className="size-2.5 rounded-full"
                  style={{
                    backgroundColor: group.series
                      ? GUIDE_SERIES_ACCENT[group.series]
                      : GUIDE_SERIES_ACCENT.multi
                  }}
                />
                {group.series
                  ? GUIDE_SERIES_LABEL[group.series]
                  : "More guides"}
                <span className="text-muted-foreground">
                  {group.items.length}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-10 space-y-14">
        {groups.map(group => (
          <section
            key={sectionId(group.series)}
            id={sectionId(group.series)}
            aria-labelledby={`${sectionId(group.series)}-title`}
            className="scroll-mt-24 space-y-5"
          >
            <header className="max-w-reading space-y-1">
              <h2
                id={`${sectionId(group.series)}-title`}
                className="text-h2 text-foreground font-bold"
              >
                {group.series
                  ? GUIDE_SERIES_LABEL[group.series]
                  : "More guides"}
              </h2>
              <p className="text-muted-foreground">
                {group.series
                  ? SERIES_BLURB[group.series]
                  : "More decision guides for choosing a motorsport trip."}
              </p>
            </header>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map(item => (
                <li key={item.guide.slug} className="flex">
                  <GuideCard
                    guide={item.guide}
                    series={item.series ?? "multi"}
                    photo={item.photo}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <aside className="bg-muted mt-14 rounded-xl p-6">
        <h2 className="text-foreground text-lg font-semibold">
          How the guides are sourced
        </h2>
        <p className="text-muted-foreground max-w-reading mt-2">
          Dates, on-sale status and prices come from the official series,
          circuit or ticket seller, and the guide says when it checked them.
          Photographs are credited under each picture and listed on the{" "}
          <Link href="/image-credits" className="text-foreground underline">
            image credits page
          </Link>
          . To see what the site covers, read{" "}
          <Link href="/about" className="text-foreground underline">
            About
          </Link>
          .
        </p>
      </aside>
    </div>
  )
}
