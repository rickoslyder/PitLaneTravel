import Link from "next/link"
import { HubPhotoCredit, HubPhotoImage } from "@/components/hub/hub-photo"
import type { HubPhoto } from "@/lib/hub-photos"

/**
 * A card that links to one tool or section, with a credited venue photograph.
 * The photograph is decoration for the card; its caption names the venue.
 */
export function ToolCard({
  href,
  title,
  description,
  detail,
  photo,
  sizes = "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
}: {
  href: string
  title: string
  description: string
  /** What the tool shows or does, as a short list. */
  detail?: readonly string[]
  photo: HubPhoto | null
  sizes?: string
}) {
  return (
    <div className="bg-card hover:border-foreground/40 group relative flex h-full flex-col overflow-hidden rounded-xl border transition-colors">
      {photo ? (
        <div className="bg-muted aspect-[16/9] overflow-hidden">
          <HubPhotoImage photo={photo} sizes={sizes} />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-foreground text-lg font-semibold">
          <Link
            href={href}
            className="inline-flex min-h-11 items-center after:absolute after:inset-0 hover:underline"
          >
            {title}
          </Link>
        </h3>
        <p className="text-muted-foreground text-sm">{description}</p>
        {detail && detail.length > 0 ? (
          <ul className="text-muted-foreground text-small list-disc space-y-0.5 pl-4">
            {detail.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
        {photo ? (
          <div className="relative z-10 mt-auto pt-2">
            <p className="text-muted-foreground text-small">{photo.venue}</p>
            <HubPhotoCredit photo={photo} />
          </div>
        ) : null}
      </div>
    </div>
  )
}
