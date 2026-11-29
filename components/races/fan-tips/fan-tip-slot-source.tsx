import type { FanTipSlotSource } from "@/content/fan-tips"
import { cn } from "@/lib/utils"

/**
 * Official source for a fan-tips slot, shown under the slot heading.
 * The heading itself stays the plain slot title.
 */
export function FanTipSlotSourceLine({
  source,
  className
}: {
  source: FanTipSlotSource
  className?: string
}) {
  return (
    <p data-fan-tip-source="" className={cn("attribution", className)}>
      Official source:{" "}
      <a
        href={source.href}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2"
      >
        {source.label}
      </a>
      {source.detail ? `. ${source.detail}` : "."}
    </p>
  )
}
