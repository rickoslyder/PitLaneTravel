import Header from "@/components/header"
import { SiteFooter } from "@/components/site-footer"
import { getPackagesAvailability } from "@/lib/packages-availability"

/**
 * The one site shell: every public route, the planning tools and the
 * signed-in tools render this header, main landmark and footer.
 */
export async function PublicShell({ children }: { children: React.ReactNode }) {
  const { siteWide } = await getPackagesAvailability()
  return (
    <div className="flex min-h-screen min-w-0 flex-col overflow-x-clip">
      <Header />
      <main id="main-content" tabIndex={-1} className="min-w-0 flex-1">
        {children}
      </main>
      <SiteFooter packagesLive={siteWide} />
    </div>
  )
}
