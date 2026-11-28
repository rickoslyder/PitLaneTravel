import { Metadata } from "next"
import Link from "next/link"
import { Package } from "lucide-react"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { brand } from "@/config/brand"
import { siteCopy } from "@/config/site-copy"
import { getPackagesAvailability } from "@/lib/packages-availability"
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

export default async function PackagesPage() {
  await getPackagesAvailability()
  const copy = siteCopy(false)

  return (
    <PageContainer className="py-section space-y-8">
      <PageIntro
        className="py-0"
        eyebrow={<Package className="text-primary size-12" />}
        title={copy.packagesHeading}
        lede={copy.packagesLede}
      />

      <div>
        <Link
          href="/races"
          className="inline-flex rounded-md bg-[#E10600] px-6 py-3 text-white hover:bg-[#FF0800]"
        >
          Find your race
        </Link>
      </div>
    </PageContainer>
  )
}
