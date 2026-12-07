import type { CircuitType } from "@/data/indycar-circuit-types"
import { cn } from "@/lib/utils"

/**
 * Simple silhouettes of the three layout families. They are drawn for this
 * site, not traced from any venue. Decorative: the layout is always named in
 * text beside it, so the SVG is hidden from assistive technology.
 */
const PATHS: Record<CircuitType | "generic", string> = {
  oval: "M48 22h64a26 26 0 0 1 0 52H48a26 26 0 0 1 0-52z",
  road: "M28 64C24 44 40 30 58 34L78 40C90 43 98 34 104 24C110 14 128 16 132 30C136 44 124 50 114 54C104 58 102 66 110 72C118 78 112 86 96 84L52 80C36 78 30 74 28 64Z",
  street: "M26 72H60V50H42V26H92V42H112V26H134V66H100V80H26Z",
  generic:
    "M24 70c2-28 24-46 52-46h16c18 0 32 12 34 28 2 18-12 32-30 32-12 0-20-6-22-16-2-12 8-20 20-18"
}

export function CircuitTypeGlyph({
  type,
  className
}: {
  type: CircuitType | null
  className?: string
}) {
  const kind = type ?? "generic"
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 160 96"
      data-circuit-glyph={kind}
      className={cn("block h-auto w-full", className)}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === "street" ? (
        <g opacity="0.28" strokeWidth="1.5">
          <path d="M26 14h108M26 38h108M26 62h108M50 10v76M76 10v76M122 10v76" />
        </g>
      ) : null}
      {kind === "oval" ? (
        <path
          d="M56 34h48a14 14 0 0 1 0 28H56a14 14 0 0 1 0-28z"
          strokeWidth="2"
          opacity="0.4"
        />
      ) : null}
      <path d={PATHS[kind]} strokeWidth="6" />
      {kind === "oval" ? (
        <path d="M80 22v-8M80 74v8" strokeWidth="3" opacity="0.55" />
      ) : null}
    </svg>
  )
}
