import { FaqSections } from "@/components/faq/faq-sections"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { Button } from "@/components/ui/button"
import { brand } from "@/config/brand"
import { siteCopy } from "@/config/site-copy"
import { getPackagesAvailability } from "@/lib/packages-availability"
import { buildFaqJsonLd, buildSiteFaq } from "@/lib/site-faq"
import { pageSeo, serializeJsonLd } from "@/lib/site-metadata"
import type { Metadata } from "next"
import Link from "next/link"

export async function generateMetadata(): Promise<Metadata> {
  const { siteWide } = await getPackagesAvailability()
  const copy = siteCopy(siteWide)
  const title = `Race Travel FAQ | ${brand.name}`
  const description = copy.helpFaqsDescription
  const seo = pageSeo("/faq")

  return {
    title,
    description,
    alternates: seo.alternates,
    openGraph: {
      title,
      description,
      url: seo.openGraph.url,
      images: seo.openGraph.images
    }
  }
}

export default async function FAQPage() {
  const { siteWide } = await getPackagesAvailability()
  const copy = siteCopy(siteWide)
  const sections = buildSiteFaq(copy)
  const questionCount = sections.reduce(
    (total, section) => total + section.items.length,
    0
  )

  return (
    <PageContainer className="py-section">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildFaqJsonLd(sections))
        }}
      />
      <PageIntro
        className="mb-8 py-0"
        title="Frequently Asked Questions"
        lede={copy.faqSubtitle}
      >
        <p className="text-muted-foreground text-small">
          {questionCount} answers in {sections.length} topics. Each answer is
          written out in full on the page, so you can search it.
        </p>
      </PageIntro>

      <FaqSections sections={sections} />

      <aside className="bg-muted mt-14 flex flex-col items-start gap-3 rounded-xl p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-foreground text-lg font-semibold">
            Still have a question?
          </h2>
          <p className="text-muted-foreground mt-1">
            Use the contact form and tell us which race you are asking about.
          </p>
        </div>
        <Link href="/contact">
          <Button>Contact us</Button>
        </Link>
      </aside>
    </PageContainer>
  )
}
