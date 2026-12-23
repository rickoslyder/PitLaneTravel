import { cn } from "@/lib/utils"
import { readableTextOn } from "@/lib/color-contrast"
import { BRAND_HEX } from "@/lib/brand-colors"

const FALLBACK_SERIES_COLOR = BRAND_HEX

interface SeriesBadgeProps {
  label: string
  accentColor?: string | null
  /**
   * A quiet chip: card background, ink text, hairline ring, no series colour.
   * Calendar and hub lists use it so a long column does not repeat red.
   */
  neutral?: boolean
  className?: string
}

/**
 * The only place a series colour is painted. Text colour is chosen so the
 * pair clears WCAG AA 4.5:1 (Formula E cyan uses ink, not white).
 */
export function SeriesBadge({
  label,
  accentColor,
  neutral = false,
  className
}: SeriesBadgeProps) {
  if (neutral) {
    return (
      <span
        data-series-badge="neutral"
        className={cn(
          "bg-card text-foreground ring-foreground/20 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1",
          className
        )}
      >
        {label}
      </span>
    )
  }
  const background = accentColor || FALLBACK_SERIES_COLOR
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold",
        className
      )}
      style={{ backgroundColor: background, color: readableTextOn(background) }}
    >
      {label}
    </span>
  )
}
