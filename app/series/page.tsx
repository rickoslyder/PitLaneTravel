import { Metadata } from "next"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { homeCrumb } from "@/lib/breadcrumbs"
import { SERIES } from "@/config/series"

export const metadata: Metadata = {
  title: "Racing Series Travel Guides | PitLane Travel",
  description:
    "Browse travel and ticket guides for every racing series we cover, from Formula 1 and MotoGP to Formula E, IndyCar and the World Endurance Championship."
}

export default function SeriesIndexPage() {
  const series = [...SERIES].sort((a, b) => a.sortOrder - b.sortOrder)

  return (
    <PageContainer className="pb-section">
      <SiteBreadcrumb
        items={[homeCrumb, { name: "Racing series", path: "/series" }]}
      />
      <PageIntro
        title="Racing series"
        lede="Travel and ticket guides for every racing series we cover."
      />

      <div className="mt-2 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {series.map(entry => (
          <Card key={entry.slug} className="flex flex-col p-6">
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className="size-3 shrink-0 rounded-full"
                style={{ backgroundColor: entry.accentColor }}
              />
              <h2 className="text-foreground text-xl font-semibold">
                {entry.name}
              </h2>
            </div>
            <p className="text-muted-foreground mt-2 text-sm font-medium">
              {entry.seasonLabel}
            </p>
            <p className="text-muted-foreground mt-3 flex-1 text-sm">
              {entry.description}
            </p>
            <Link
              href={`/series/${entry.slug}`}
              className="text-primary mt-4 text-sm font-medium hover:underline"
            >
              {entry.name} guides →
            </Link>
          </Card>
        ))}
      </div>
    </PageContainer>
  )
}
