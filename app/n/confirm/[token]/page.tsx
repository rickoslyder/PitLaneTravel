import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PageContainer } from "@/components/design/page-intro"
import { brand } from "@/config/brand"
import { inspectConfirmToken } from "@/lib/newsletter/confirm"
import { isNewsletterSignupEnabled } from "@/lib/newsletter/settings"
import { ConfirmSubscriptionCard } from "./_components/confirm-subscription-card"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: `Confirm subscription | ${brand.name}`,
  description: `Confirm your email address for ${brand.name} race updates.`,
  robots: { index: false, follow: false },
  alternates: { canonical: null }
}

export default async function NewsletterConfirmPage({
  params
}: {
  params: Promise<{ token: string }>
}) {
  if (!isNewsletterSignupEnabled()) {
    notFound()
  }

  const { token } = await params
  const initialState = await inspectConfirmToken(token)

  if (initialState === "disabled") {
    notFound()
  }

  return (
    <PageContainer className="py-section">
      <ConfirmSubscriptionCard token={token} initialState={initialState} />
    </PageContainer>
  )
}
