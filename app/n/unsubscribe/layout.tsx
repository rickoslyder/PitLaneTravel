import "@/app/global-styles"
import { PageContainer } from "@/components/design/page-intro"
import { PublicShell } from "@/components/public-shell"

export default async function NewsletterUnsubscribeLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <PublicShell>
      <PageContainer className="pb-section">{children}</PageContainer>
    </PublicShell>
  )
}
