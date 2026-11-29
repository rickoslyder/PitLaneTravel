import { createElement } from "react"

/**
 * Always-visible affiliate marker: the word "Ad" on the same line as the
 * link, 12/16 px semibold (the smallest type-scale step), muted text on the muted fill with a 1px border.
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
      "aria-label": "Advertisement",
      className:
        "bg-muted text-muted-foreground inline-block shrink-0 whitespace-nowrap rounded-sm border px-1 align-middle text-xs font-semibold leading-4"
    },
    "Ad"
  )
}

/** Drop a written “(affiliate)” after a markdown link. The Ad tag is the label. */
export function stripVisibleAffiliateSuffix(source: string): string {
  return source.replace(/\]\((https?:\/\/[^)]+)\)\s*\(affiliate\)/gi, "]($1)")
}
