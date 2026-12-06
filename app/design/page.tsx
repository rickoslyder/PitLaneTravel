import { Metadata } from "next"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { containerWidths, typeScale } from "@/config/design-tokens"
import { homeCrumb } from "@/lib/breadcrumbs"

// Reference page for visual QA. Not for visitors or search engines.
export const metadata: Metadata = {
  title: "Design reference | PitLane Travel",
  robots: { index: false, follow: false }
}

const surfaces = [
  ["background", "bg-background text-foreground"],
  ["card", "bg-card text-card-foreground"],
  ["muted", "bg-muted text-foreground"],
  ["secondary", "bg-secondary text-secondary-foreground"],
  ["primary", "bg-primary text-primary-foreground"],
  ["brand (primary button only)", "bg-brand text-brand-foreground"]
] as const

const statuses = [
  ["success", "bg-success text-success-foreground", "On sale"],
  ["warning", "bg-warning text-warning-foreground", "On sale soon"],
  ["info", "bg-info text-info-foreground", "Dates announced"],
  ["destructive", "bg-destructive text-destructive-foreground", "Cancelled"]
] as const

const typeClasses: Record<keyof typeof typeScale, string> = {
  h1: "text-h1 font-bold",
  h2: "text-h2 font-semibold",
  h3: "text-h3 font-semibold",
  lead: "text-lead",
  body: "text-body",
  small: "text-small"
}

export default function DesignPage() {
  return (
    <PageContainer className="pb-section">
      <SiteBreadcrumb
        items={[homeCrumb, { name: "Design reference", path: "/design" }]}
      />
      <PageIntro
        eyebrow="Reference"
        title="Design reference"
        lede="The type scale, widths, colours and components every public page uses."
      />

      <section aria-labelledby="type" className="py-section space-y-4 border-t">
        <h2 id="type" className="text-h2 font-semibold">
          Type scale
        </h2>
        <dl className="space-y-4">
          {(Object.keys(typeScale) as (keyof typeof typeScale)[]).map(key => (
            <div key={key} className="grid gap-1 sm:grid-cols-[8rem_1fr]">
              <dt className="text-muted-foreground text-small font-mono">
                {key} · {typeScale[key][0]}
              </dt>
              <dd className={typeClasses[key]}>
                Silverstone grandstands, compared
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        aria-labelledby="widths"
        className="py-section space-y-4 border-t"
      >
        <h2 id="widths" className="text-h2 font-semibold">
          Container widths
        </h2>
        {(
          Object.entries(containerWidths) as [
            keyof typeof containerWidths,
            string
          ][]
        ).map(([key, value]) => (
          <div
            key={key}
            className={`bg-muted text-small rounded-md p-3 ${
              key === "page"
                ? "max-w-page"
                : key === "reading"
                  ? "max-w-reading"
                  : "max-w-measure"
            }`}
          >
            max-w-{key} · {value}
          </div>
        ))}
      </section>

      <section
        aria-labelledby="colours"
        className="py-section space-y-4 border-t"
      >
        <h2 id="colours" className="text-h2 font-semibold">
          Surfaces and status
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {surfaces.map(([name, cls]) => (
            <li key={name} className={`${cls} rounded-lg border p-4`}>
              <span className="text-small font-medium">{name}</span>
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-2">
          {statuses.map(([name, cls, label]) => (
            <li
              key={name}
              className={`${cls} text-small rounded-full px-3 py-1 font-medium`}
            >
              {label}
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="components"
        className="py-section space-y-6 border-t"
      >
        <h2 id="components" className="text-h2 font-semibold">
          Components
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Find tickets</Button>
          <Button variant="outline">Compare grandstands</Button>
          <Button variant="ghost">More</Button>
          <Badge>F1</Badge>
          <Badge variant="secondary">Sprint weekend</Badge>
          <Badge variant="outline">2027</Badge>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Copse</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              Fast entry to the first sector, uncovered, a big screen opposite.
            </CardContent>
          </Card>
        </div>
        <div className="max-w-measure text-body space-y-4">
          <p>
            Running text sits at 16px on a 26px line and stops at about 70
            characters, so long guides stay comfortable to read on a laptop.
          </p>
          <p>
            <Link href="/circuits" className="underline underline-offset-4">
              Links are underlined
            </Link>{" "}
            and wrap rather than overflow on phones.
          </p>
        </div>
      </section>
    </PageContainer>
  )
}
