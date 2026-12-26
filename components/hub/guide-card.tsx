import Link from "next/link"
import { HubPhotoCredit, HubPhotoImage } from "@/components/hub/hub-photo"
import { GUIDE_SERIES_LABEL, type GuideSeries } from "@/data/guide-hub"
import { formatGuideDate, guidePath, type Guide } from "@/lib/guides"
import type { HubPhoto } from "@/lib/hub-photos"

/**
 * One guide as a card. A guide about a single venue shows that venue's
 * credited photograph; any other guide shows a plain ink rule.
 */
export function GuideCard({
  guide,
  series,
  photo,
  sizes = "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
}: {
  guide: Guide
  series: GuideSeries
  photo: HubPhoto | null
  sizes?: string
}) {
  return (
    <article className="bg-card flex w-full flex-col overflow-hidden rounded-xl border">
      {photo ? (
        <div className="bg-muted aspect-[16/9] overflow-hidden">
          <HubPhotoImage photo={photo} sizes={sizes} />
        </div>
      ) : (
        <div aria-hidden className="bg-foreground h-1.5 w-full" />
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-muted-foreground text-small font-medium">
          {GUIDE_SERIES_LABEL[series]}
        </p>
        <h3 className="text-foreground text-lg font-semibold leading-snug">
          <Link href={guidePath(guide.slug)} className="hover:underline">
            {guide.title}
          </Link>
        </h3>
        <p className="text-muted-foreground line-clamp-3 text-sm leading-relaxed">
          {guide.description}
        </p>
        <p className="text-muted-foreground text-small mt-auto pt-2">
          Updated{" "}
          <time dateTime={guide.updatedAt}>
            {formatGuideDate(guide.updatedAt)}
          </time>
          <span aria-hidden="true"> · </span>
          {guide.readingMinutes} min read
        </p>
        {photo ? <HubPhotoCredit photo={photo} /> : null}
      </div>
    </article>
  )
}
