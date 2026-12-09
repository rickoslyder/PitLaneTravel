import type { ReactNode } from "react"
import { Camera, Hourglass, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import "@/styles/indycar-venue.css"

/** A data gap, said plainly. Nothing is hidden and nothing is guessed. */
export function IndyCarPendingNote({
  title,
  children,
  className
}: {
  title?: string
  children?: ReactNode
  className?: string
}) {
  return (
    <div
      data-indycar-pending=""
      className={cn(
        "bg-muted flex min-w-0 items-start gap-3 self-start rounded-lg border border-dashed p-4",
        className
      )}
    >
      <Hourglass
        aria-hidden="true"
        className="text-brand-text mt-0.5 size-5 shrink-0"
      />
      <div className="min-w-0 break-words">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? (
          <div className="text-muted-foreground text-sm">{children}</div>
        ) : null}
      </div>
    </div>
  )
}

const SLOT =
  "border-copper-300 bg-brand-tint flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-center"

function Slot({
  kind,
  title,
  text,
  className
}: {
  kind: "photo" | "map"
  title: string
  text: string
  className: string
}) {
  const Icon = kind === "photo" ? Camera : MapPin
  return (
    <div data-indycar-slot={kind} className={cn(SLOT, className)}>
      <Icon aria-hidden="true" className="text-brand-text size-6" />
      <p className="font-semibold">{title}</p>
      <p className="text-muted-foreground max-w-[40ch] text-sm">{text}</p>
    </div>
  )
}

/** Holds a photograph's place, at the photograph's size. */
export function IndyCarPhotoSlot({ className }: { className?: string }) {
  return (
    <Slot
      kind="photo"
      title="Photograph"
      text="We only use photos we have permission to publish."
      className={cn("aspect-video", className)}
    />
  )
}

/** Holds the getting-there map's place while it is being drawn. */
export function IndyCarMapSlot() {
  return (
    <Slot
      kind="map"
      title="Getting-there map being drawn"
      text="The directions below still apply. The map will show the circuit, airport and stations."
      className="indycar-slot-travel"
    />
  )
}
