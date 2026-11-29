/*
<ai_context>
The design scale for the public site (warm editorial style). Tailwind reads
these in tailwind.config.ts; the /design page renders them for visual QA.
Colours live as CSS variables in app/globals.css.
</ai_context>
*/

type FontSize = [string, { lineHeight: string; letterSpacing?: string }]

/** The six text sizes. Nothing on a public page should be smaller than `small`. */
export const typeScale = {
  small: ["0.875rem", { lineHeight: "1.375rem" }],
  body: ["1rem", { lineHeight: "1.625rem" }],
  lead: ["1.125rem", { lineHeight: "1.75rem" }],
  h3: ["1.25rem", { lineHeight: "1.75rem" }],
  h2: ["1.75rem", { lineHeight: "2.25rem", letterSpacing: "-0.01em" }],
  // One H1 size that grows smoothly from phone (36px) to desktop (44px).
  h1: [
    "clamp(2.25rem, 1.9rem + 1.2vw, 2.75rem)",
    { lineHeight: "1.15", letterSpacing: "-0.02em" }
  ]
} as const satisfies Record<string, FontSize>

/**
 * Tailwind's size keys mapped onto the scale, so every existing `text-*`
 * class lands on one of the six sizes.
 */
export const fontScale: Record<string, FontSize> = {
  ...typeScale,
  xs: typeScale.small,
  sm: typeScale.small,
  base: typeScale.body,
  lg: typeScale.lead,
  xl: typeScale.h3,
  "2xl": typeScale.h2,
  "3xl": typeScale.h2,
  "4xl": typeScale.h1,
  "5xl": typeScale.h1,
  "6xl": typeScale.h1,
  "7xl": typeScale.h1,
  "8xl": typeScale.h1,
  "9xl": typeScale.h1
}

/**
 * One display size, used only by the home page hero over its photograph:
 * 36px on phones growing to 72px on wide screens. Not part of the six.
 */
export const displayScale = {
  display: [
    "clamp(2.25rem, 1rem + 4.2vw, 4.5rem)",
    { lineHeight: "1.05", letterSpacing: "-0.03em" }
  ]
} as const satisfies Record<string, FontSize>

/** The three container widths. */
export const containerWidths = {
  /** Page frame: header, footer, grids. */
  page: "80rem",
  /** Narrow pages and intros. */
  reading: "42rem",
  /** Running text: about 70 characters per line. */
  measure: "68ch"
} as const
