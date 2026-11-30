import { createElement, type ReactNode } from "react"

/**
 * Always-visible affiliate marker: the word "Ad" on the same line as the
 * link, 14/16 px semibold, muted text on the muted fill with a 1px border.
 * Light: #5C574F on #F3EFE8 (6.25:1). Dark: #D4CDC3 on #2A2622 (10.1:1).
 * The span sits outside the <a>. A nowrap wrapper keeps it with the link.
 * Screen readers also get a parenthetical " (affiliate link)".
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
        "bg-muted text-muted-foreground inline-block shrink-0 whitespace-nowrap rounded-sm border px-1 align-middle text-sm font-semibold leading-4"
    },
    "Ad",
    createElement("span", { className: "sr-only" }, " (affiliate link)")
  )
}

/** Keep the Ad tag on the same line as the link it marks. */
export function AffiliateAdWrap({ children }: { children: ReactNode }) {
  return createElement("span", { className: "whitespace-nowrap" }, children)
}

/** Drop a written “(affiliate)” after a markdown link. The Ad tag is the label. */
export function stripVisibleAffiliateSuffix(source: string): string {
  return source.replace(/\]\((https?:\/\/[^)]+)\)\s*\(affiliate\)/gi, "]($1)")
}
