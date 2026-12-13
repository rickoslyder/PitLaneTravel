import type { CSSProperties } from "react"
import { CircuitTypeGlyph } from "@/components/circuits/circuit-type-glyph"
import { TicketStatusIcon } from "@/components/races/ticket-status-icon"
import type { TicketChipStatus } from "@/lib/race-tile"
import {
  CIRCUIT_TYPE_LABELS,
  type CircuitType
} from "@/data/indycar-circuit-types"
import { countryFlagEmoji } from "@/lib/country-flag"
import { readableTextOn } from "@/lib/color-contrast"
import { cn } from "@/lib/utils"
import { BRAND_HEX } from "@/lib/brand-colors"

/** Warm paper, editorial ink, and the brand copper. */
export const RACE_FALLBACK_PAPER = "#faf8f4"
export const RACE_FALLBACK_INK = "#1c1916"
export const RACE_FALLBACK_BRAND = BRAND_HEX
export const RACE_FALLBACK_MUTED = "#3f3832"

export interface RaceImageFallbackProps {
  title: string
  circuitName?: string | null
  series?: string | null
  accentColor?: string | null
  country?: string | null
  dateLabel?: string | null
  /** Layout family, when known. Unknown draws the generic racing line. */
  circuitType?: CircuitType | null
  /** Ticket-status chip text. Omitted when there is nothing to say. */
  ticketLabel?: string | null
  /** Picks the chip's icon, so the status is never colour alone. */
  ticketStatus?: TicketChipStatus | null
  /** Accessible name. Visible type is the same facts. */
  alt?: string | null
  /** Square list thumbnails. Grid and home cards use the panel. */
  compact?: boolean
  className?: string
}

function badgeColor(accent: string | null | undefined): string {
  const value = accent?.trim()
  if (!value || !/^#[0-9a-fA-F]{6}$/.test(value)) return RACE_FALLBACK_BRAND
  return value
}

function clampLines(lines: number): CSSProperties {
  return {
    display: "-webkit-box",
    WebkitLineClamp: lines,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    margin: 0
  }
}

const TILE_CHIP =
  "inline-flex items-center rounded-full border border-white/25 bg-black/25 px-2 py-0.5 font-semibold text-white dark:border-white/15 dark:bg-black/30 dark:text-foreground"

const TILE_CHIP_STYLE: CSSProperties = { fontSize: 12, lineHeight: "16px" }

/**
 * Designed stand-in when a race has no series-correct photo: a copper
 * gradient (deep copper in light mode, dark copper in dark mode) with a
 * circuit-type glyph, the race, venue, country flag and date, and the ticket
 * status. The glyph sits in the top row, in its own flex slot, so it can
 * never run over the type below. The tile sits in normal flow, so the
 * parent's aspect ratio is a minimum: long names grow the frame instead of
 * spilling below it, and the frame is never clipped. Nothing animates.
 */
export function RaceImageFallback({
  title,
  circuitName,
  series,
  accentColor,
  country,
  dateLabel,
  circuitType = null,
  ticketLabel,
  ticketStatus,
  alt,
  compact = false,
  className
}: RaceImageFallbackProps) {
  const flag = countryFlagEmoji(country)
  const seriesLabel = series?.trim() || null
  const place = circuitName?.trim() || null
  const when = dateLabel?.trim() || null
  const meta = [country?.trim(), when].filter(Boolean).join(" · ")
  const background = badgeColor(accentColor)
  const ticket = ticketLabel?.trim() || null
  const typeLabel = circuitType ? CIRCUIT_TYPE_LABELS[circuitType] : null
  const label =
    alt?.trim() ||
    [seriesLabel, title, place, country?.trim(), when]
      .filter(Boolean)
      .join(", ")

  return (
    <div
      className={cn(
        "from-copper-700 to-copper-900 relative flex w-full flex-col bg-gradient-to-br text-white",
        "dark:from-brand-halo dark:to-brand-tint dark:text-foreground",
        className
      )}
      style={{
        borderLeft: `4px solid ${background}`,
        boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.12)",
        // The parent frame is a flex column, so this fills the frame even
        // when the aspect ratio gives it no definite height, and still grows
        // with its type instead of clipping the date line.
        flex: "1 1 auto",
        minHeight: "100%",
        // Type and padding scale with the card, so the date line always fits
        // inside the frame on the narrowest cards.
        containerType: "inline-size"
      }}
      role="img"
      aria-label={label}
      data-race-image-fallback=""
      data-circuit-type={circuitType ?? undefined}
    >
      <div
        aria-hidden="true"
        data-race-fallback-copy=""
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flex: "1 1 auto",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: compact ? 0 : "0.5rem",
          padding: compact
            ? "0.375rem"
            : "clamp(0.5rem, 4cqw, 0.8rem) clamp(0.6rem, 4.5cqw, 0.9rem) clamp(0.45rem, 3.6cqw, 0.75rem)"
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "0.5rem"
          }}
        >
          {seriesLabel ? (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                borderRadius: 999,
                backgroundColor: background,
                color: readableTextOn(background),
                padding: compact ? "1px 5px" : "2px 8px",
                fontSize: compact ? 12 : 13,
                fontWeight: 650,
                letterSpacing: compact ? "0.04em" : "0.08em",
                lineHeight: 1.35,
                textTransform: "uppercase"
              }}
            >
              {seriesLabel}
            </span>
          ) : (
            <span />
          )}
          <span
            style={{
              marginLeft: "auto",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              flexShrink: 0
            }}
          >
            {!compact ? (
              <span
                data-race-fallback-mark=""
                className="text-brand-halo dark:text-brand block w-14 shrink-0"
              >
                <CircuitTypeGlyph type={circuitType} />
              </span>
            ) : null}
            {flag ? (
              <span
                data-country-flag=""
                style={{
                  fontSize: compact ? 14 : 18,
                  lineHeight: 1
                }}
              >
                {flag}
              </span>
            ) : null}
          </span>
        </div>
        <div>
          <p
            style={{
              ...clampLines(2),
              fontWeight: 650,
              fontSize: compact ? 10 : "clamp(14px, 6.8cqw, 16px)",
              lineHeight: 1.15,
              letterSpacing: "-0.01em"
            }}
          >
            {title}
          </p>
          {place && !compact ? (
            <p
              data-race-fallback-detail=""
              className="dark:text-foreground/90 text-white/90"
              style={{
                ...clampLines(1),
                marginTop: 4,
                fontSize: "clamp(12px, 5.6cqw, 13px)",
                lineHeight: 1.3
              }}
            >
              {place}
            </p>
          ) : null}
          {meta && !compact ? (
            <p
              data-race-fallback-detail=""
              className="dark:text-foreground/90 text-white/90"
              style={{
                ...clampLines(1),
                marginTop: 2,
                fontSize: "clamp(12px, 5.6cqw, 13px)",
                lineHeight: 1.3
              }}
            >
              {meta}
            </p>
          ) : null}
          {!compact && (typeLabel || ticket) ? (
            <div
              data-race-fallback-detail=""
              className="mt-2 flex flex-wrap gap-1.5"
            >
              {typeLabel ? (
                <span className={TILE_CHIP} style={TILE_CHIP_STYLE}>
                  {typeLabel}
                </span>
              ) : null}
              {ticket ? (
                <span
                  className={cn(TILE_CHIP, "gap-1")}
                  style={TILE_CHIP_STYLE}
                  data-ticket-status={ticketStatus ?? undefined}
                >
                  <TicketStatusIcon status={ticketStatus} />
                  {ticket}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
