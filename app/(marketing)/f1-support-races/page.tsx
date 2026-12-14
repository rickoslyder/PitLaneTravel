import type { Metadata } from "next"
import { F1SupportMatrix } from "@/components/races/f1-support-matrix"
import { f1SupportMatrixPath } from "@/data/f1-support-series"
import { brand } from "@/config/brand"
import { pageSeo } from "@/lib/site-metadata"

const SEASON = 2027
const title = `Support races at every F1 weekend in ${SEASON} | ${brand.name}`
const description =
  "Which 2027 F1 weekends have a Sprint, Formula 2, Formula 3, F1 Academy or Porsche Supercup. Every round, with the official calendar for each series."
const seo = pageSeo(f1SupportMatrixPath(SEASON))

export const metadata: Metadata = {
  title,
  description,
  alternates: seo.alternates,
  openGraph: {
    title,
    description,
    type: "website",
    url: seo.openGraph.url,
    images: seo.openGraph.images
  }
}

export default function F1SupportRaces2027Page() {
  return <F1SupportMatrix season={SEASON} />
}
