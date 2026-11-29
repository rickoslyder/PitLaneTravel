import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { GuideMarkdown } from "@/components/guides/guide-markdown"
import { RaceHubArticle } from "@/components/guides/race-hub-article"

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
      /href="https:\/\/omio\.sjv\.io\/jR09OP"[^>]*>Omio<\/a>\u00a0<span[^>]*>Ad<span class="sr-only"> \(affiliate link\)<\/span><\/span>/
    )
    expect(html.match(/>Ad<span/g)?.length).toBe(1)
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

  it("tags every sponsored link in race hub sub-page articles", () => {
    const source =
      'Set up an eSIM from <a href="https://airalo.pxf.io/PzEM6e" rel="sponsored nofollow">Airalo</a> before you fly. Team kit: the <a href="https://f1.pxf.io/5kEv72" rel="sponsored nofollow">F1 Store</a>. See [the official app](https://www.yasmarinacircuit.com/).'
    const html = renderToStaticMarkup(createElement(RaceHubArticle, { source }))
    expect(html).toMatch(
      /href="https:\/\/airalo\.pxf\.io\/PzEM6e"[^>]*>Airalo<\/a>\u00a0<span[^>]*data-affiliate-ad[^>]*>Ad<span class="sr-only"> \(affiliate link\)<\/span><\/span>/
    )
    expect(html).toMatch(/>F1 Store<\/a>\u00a0<span[^>]*data-affiliate-ad/)
    expect(html.match(/data-affiliate-ad/g)?.length).toBe(2)
  })

  it("does not repeat (affiliate) in prose next to a tagged link", () => {
    for (const slug of ["first-timers", "with-kids", "what-to-bring"]) {
      const file = `content/race-hub-subpages/${slug}.ts`
      expect(read(file), file).toContain('rel=\\"sponsored nofollow\\"')
      expect(read(file), file).not.toMatch(/<\/a> \(affiliate\)/)
    }
  })
})
