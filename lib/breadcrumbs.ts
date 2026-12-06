import { canonicalUrl } from "@/lib/site-metadata"
import { accountNav, legacyTravelTools } from "@/lib/site-nav"

export type Crumb = { name: string; path: string }

export const homeCrumb: Crumb = { name: "Home", path: "/" }
export const circuitsCrumb: Crumb = { name: "Circuits", path: "/circuits" }
export const planCrumb: Crumb = { name: "Plan", path: "/plan" }

/** Home > Plan > tool, for the planning and signed-in tools. */
export function planToolTrail(href: string): readonly Crumb[] {
  const tool =
    legacyTravelTools.find(item => item.href === href) ??
    accountNav.find(item => item.href === href)
  if (!tool) return [homeCrumb, planCrumb]
  return [homeCrumb, planCrumb, { name: tool.label, path: tool.href }]
}

export function buildBreadcrumbJsonLd(items: readonly Crumb[]) {
  return {
    "@context": "https://schema.org" as const,
    "@type": "BreadcrumbList" as const,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem" as const,
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path)
    }))
  }
}
