import { PageContainer } from "@/components/design/page-intro"

export default function NewsletterUnsubscribeLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <PageContainer className="pb-section">{children}</PageContainer>
}
