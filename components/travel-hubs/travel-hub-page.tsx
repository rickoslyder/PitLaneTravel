import { TravelHubArticle } from "@/components/travel-hubs/travel-hub-article"
import { getTravelHub, type TravelHubSlug } from "@/lib/travel-hubs"
import { pageSeo } from "@/lib/site-metadata"
import type { Metadata } from "next"

export function travelHubMetadata(slug: TravelHubSlug): Metadata {
  const hub = getTravelHub(slug)
  return {
    title: hub.title,
    description: hub.description,
    robots: { index: true, follow: true },
    ...pageSeo(hub.pathname)
  }
}

export function TravelHubPage({ slug }: { slug: TravelHubSlug }) {
  const hub = getTravelHub(slug)
  return (
    <article className="max-w-reading px-gutter mx-auto w-full space-y-8 py-12 sm:py-16">
      <h1 className="text-h1 text-foreground font-bold">{hub.headline}</h1>
      <TravelHubArticle hub={hub} />
    </article>
  )
}
