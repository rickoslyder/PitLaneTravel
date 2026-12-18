import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/components/ui/breadcrumb"
import { buildBreadcrumbJsonLd, type Crumb } from "@/lib/breadcrumbs"
import { serializeJsonLd } from "@/lib/site-metadata"
import Link from "next/link"
import { Fragment } from "react"

/**
 * The one breadcrumb used site-wide. Visible crumbs and BreadcrumbList
 * JSON-LD come from the same items. It carries no horizontal padding of its
 * own: it sits inside the page container like any other content.
 */
export function SiteBreadcrumb({
  items,
  trailing,
  linkClassName
}: {
  items: readonly Crumb[]
  trailing?: React.ReactNode
  /** Extra classes for each linked crumb, such as a minimum tap height. */
  linkClassName?: string
}) {
  return (
    <div
      data-site-breadcrumb=""
      className="flex min-w-0 items-start justify-between gap-2 py-3"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildBreadcrumbJsonLd(items))
        }}
      />
      <Breadcrumb className="min-w-0">
        <BreadcrumbList>
          {items.map((item, index) => {
            const last = index === items.length - 1
            return (
              <Fragment key={`${item.path}-${item.name}`}>
                {index > 0 ? <BreadcrumbSeparator /> : null}
                <BreadcrumbItem>
                  {last ? (
                    <BreadcrumbPage>{item.name}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link href={item.path} className={linkClassName}>
                        {item.name}
                      </Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </Fragment>
            )
          })}
        </BreadcrumbList>
      </Breadcrumb>
      {trailing}
    </div>
  )
}
