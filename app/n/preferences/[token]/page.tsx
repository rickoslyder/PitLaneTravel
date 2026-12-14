import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { brand } from "@/config/brand"
import { loadPreferencesForToken } from "@/lib/newsletter/preferences"
import { isNewsletterSignupEnabled } from "@/lib/newsletter/settings"
import { PageContainer } from "@/components/design/page-intro"
import { NewsletterPreferencesForm } from "@/components/newsletter/newsletter-preferences-form"
import { NewsletterPreferencesInvalidView } from "@/components/newsletter/newsletter-preferences-invalid"

export const dynamic = "force-dynamic"

interface PageProps {
  params: Promise<{ token: string }>
}

export async function generateMetadata(): Promise<Metadata> {
  if (!isNewsletterSignupEnabled()) {
    return {
      title: `Page not found | ${brand.name}`,
      robots: { index: false, follow: false },
      alternates: null
    }
  }

  return {
    title: `Newsletter preferences | ${brand.name}`,
    description:
      "Choose how often you hear from PitLane Travel and which series, circuits and update types you follow.",
    robots: { index: false, follow: false },
    alternates: null,
    referrer: "no-referrer"
  }
}

export default async function NewsletterPreferencesPage({ params }: PageProps) {
  if (!isNewsletterSignupEnabled()) {
    notFound()
  }

  const { token } = await params
  const loaded = await loadPreferencesForToken(token)

  if (loaded.status === "disabled") {
    notFound()
  }

  return (
    <PageContainer className="pb-section">
      {loaded.status === "invalid" ? (
        <NewsletterPreferencesInvalidView />
      ) : (
        <NewsletterPreferencesForm
          token={token}
          maskedEmail={loaded.maskedEmail}
          initialFrequencyInstant={loaded.frequencyInstant}
          initialFrequencyWeekly={loaded.frequencyWeekly}
          initialTopicKeys={loaded.topicKeys}
          circuits={loaded.circuits}
        />
      )}
    </PageContainer>
  )
}
