import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { GuideMarkdown } from "@/components/guides/guide-markdown"

function read(relativePath: string): string {
  return readFileSync(path.join(process.cwd(), relativePath), "utf8")
}

describe("Ad tag on guide affiliate links", () => {
  it("adds a visible Ad tag right after an affiliate link in guide copy", () => {
    const html = renderToStaticMarkup(
      createElement(GuideMarkdown, {
        source:
          "Compare trains on [Omio](https://omio.sjv.io/jR09OP) (affiliate). Read the [official guide](https://www.formula1.com/)."
      })
    )
    expect(html).toMatch(
      /href="https:\/\/omio\.sjv\.io\/jR09OP"[^>]*>Omio<\/a> <span[^>]*data-affiliate-ad[^>]*>Ad<span[^>]*> \(affiliate link\)<\/span><\/span>/
    )
    expect(html).not.toContain("(affiliate).")
    expect(html).toContain("sr-only")
    expect(html).toContain(" (affiliate link)")
    expect(html).toContain("whitespace-nowrap")
    expect(html.match(/data-affiliate-ad/g)?.length).toBe(1)
    expect(html).not.toContain("/go/")
  })

  it("tags affiliate links in the ticket on-sale table and the sub-page link list", () => {
    expect(read("components/guides/f1-ticket-sale-table.tsx")).toContain(
      "<AffiliateAdTag"
    )
    const subpage = read("components/guides/race-hub-subpage-view.tsx")
    expect(subpage).toContain("<AffiliateAdTag")
    expect(subpage).toContain("AffiliateDisclosure")
  })
})
