import "@/app/global-styles"
import { AccountNav } from "@/components/account-nav"
import { PageContainer } from "@/components/design/page-intro"
import { PublicShell } from "@/components/public-shell"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { getAuthedUserId } from "@/lib/auth"
import { planToolTrail } from "@/lib/breadcrumbs"

/**
 * Planning and signed-in tools: the same site shell as every other page,
 * a Home > Plan > tool breadcrumb, and for signed-in tools a small sub-nav.
 */
export async function ToolLayout({
  href,
  account = false,
  children
}: {
  href: string
  account?: boolean
  children: React.ReactNode
}) {
  if (account) {
    await getAuthedUserId()
  }

  return (
    <PublicShell>
      <PageContainer>
        <SiteBreadcrumb items={planToolTrail(href)} />
        {account ? <AccountNav /> : null}
      </PageContainer>
      {children}
    </PublicShell>
  )
}
