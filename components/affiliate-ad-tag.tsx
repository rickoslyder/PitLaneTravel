import { createElement } from "react"

/**
 * Always-visible affiliate marker: the word "Ad" on the same line as the
 * link, 12/16 px semibold (the `.ad-tag` rule in globals.css), muted text on the muted fill with a 1px border.
 * Light: #5C574F on #F3EFE8 (6.25:1). Dark: #D4CDC3 on #2A2622 (10.1:1).
 */
export const affiliateAdColors = {
  light: "#5c574f",
  dark: "#d4cdc3",
  lightBackground: "#f3efe8",
  darkBackground: "#2a2622"
} as const

export function AffiliateAdTag({ id }: { id?: string }) {
  return createElement(
    "span",
    {
      id,
      "data-affiliate-ad": "",
      className:
        "ad-tag bg-muted text-muted-foreground inline-block shrink-0 whitespace-nowrap rounded-sm border px-1 align-middle"
    },
    "Ad",
    createElement("span", { className: "sr-only" }, " (affiliate link)")
  )
}
