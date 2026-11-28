import "@/app/global-styles"
import { AccountNav } from "@/components/account-nav"
import { PublicShell } from "@/components/public-shell"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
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
  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-screen-xl px-4 sm:px-6">
        <SiteBreadcrumb items={planToolTrail(href)} />
        {account ? <AccountNav /> : null}
      </div>
      {children}
    </PublicShell>
  )
}
