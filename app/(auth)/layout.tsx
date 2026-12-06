/*
<ai_context>
Sign-in and sign-up pages sit inside the same site shell as every other page:
header, breadcrumb, one page title and footer, with Clerk's embedded form below.
</ai_context>
*/

import "@/app/global-styles"
import { PageContainer } from "@/components/design/page-intro"
import { PublicShell } from "@/components/public-shell"

interface AuthLayoutProps {
  children: React.ReactNode
}

export default async function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <PublicShell>
      <PageContainer className="pb-section">{children}</PageContainer>
    </PublicShell>
  )
}
