import { brand } from "@/config/brand"
import { pageSeo } from "@/lib/site-metadata"
import type { Metadata } from "next"

/**
 * Title, description, canonical and social tags for a page that has no data
 * of its own. Pages marked "use server" cannot export `metadata`, so their
 * route folder gets a small layout that exports this instead.
 */
export function staticPageMetadata(input: {
  path: string
  heading: string
  description: string
}): Metadata {
  const title = `${input.heading} | ${brand.name}`
  const seo = pageSeo(input.path)
  return {
    title,
    description: input.description,
    alternates: seo.alternates,
    openGraph: {
      title,
      description: input.description,
      type: "website",
      url: seo.openGraph.url,
      locale: "en_GB",
      siteName: brand.name,
      images: seo.openGraph.images
    },
    twitter: {
      card: "summary",
      title,
      description: input.description
    }
  }
}
