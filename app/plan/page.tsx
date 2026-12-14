import { Metadata } from "next"
import Link from "next/link"
import { AccountToolLinks } from "@/components/account-tool-links"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { homeCrumb, planCrumb } from "@/lib/breadcrumbs"
import { getPackagesAvailability } from "@/lib/packages-availability"
import { accountNav, planTools } from "@/lib/site-nav"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Plan Your Race Trip | PitLane Travel",
  description:
    "Plan a race weekend: compare races, check when tickets go on sale, save your trips and keep a trip budget."
}

type ToolItem = { href: string; label: string; description?: string }

function ToolList({ items }: { items: readonly ToolItem[] }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(item => (
        <li key={`${item.href}-${item.label}`}>
          <Link
            href={item.href}
            className="hover:border-foreground/40 bg-card group block h-full rounded-lg border p-5 transition-colors"
          >
            <h3 className="font-semibold group-hover:underline">
              {item.label}
            </h3>
            {item.description ? (
              <p className="text-muted-foreground mt-1 text-sm">
                {item.description}
              </p>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  )
}

const accountDescriptions: Record<string, string> = {
  "/trips": "Save the races you are going to and keep your plans together.",
  "/budget": "Add up tickets, travel and stay for one race weekend.",
  "/bookings": "Bookings you have made through PitLane Travel."
}

export default async function PlanPage() {
  const { siteWide } = await getPackagesAvailability()
  const tools: ToolItem[] = siteWide
    ? [
        ...planTools,
        {
          href: "/packages",
          label: "Packages",
          description: "Race packages from named travel companies."
        }
      ]
    : [...planTools]
  const signedInTools = accountNav.filter(item => item.href !== "/bookings")

  return (
    <PageContainer className="pb-section">
      <SiteBreadcrumb items={[homeCrumb, planCrumb]} />
      <PageIntro
        title="Plan your trip"
        lede={
          <>
            Getting there, where to stay and getting around are on each{" "}
            <Link href="/circuits" className="text-foreground underline">
              circuit page
            </Link>
            . These tools help you choose a race and keep your plans together.
          </>
        }
      />

      <section aria-labelledby="plan-choose" className="space-y-4 py-4">
        <h2 id="plan-choose" className="text-h2 font-semibold">
          Choose a race
        </h2>
        <ToolList items={tools} />
      </section>

      <section aria-labelledby="plan-account" className="space-y-4 py-4">
        <h2 id="plan-account" className="text-h2 font-semibold">
          Your trips
        </h2>
        <AccountToolLinks
          items={signedInTools.map(item => ({
            ...item,
            description: accountDescriptions[item.href] ?? ""
          }))}
        />
      </section>
    </PageContainer>
  )
}
