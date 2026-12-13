import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it, vi } from "vitest"
import {
  racesCriticalClassMarkup,
  racesCriticalClassSources
} from "@/lib/races-critical-classes"
import { racesCriticalCss } from "@/lib/races-critical-css"
import { buildRacesCriticalCss } from "@/lib/races-critical-css-build"
import {
  racesDeferredStylesheetNoscriptHtml,
  racesInsertDeferredStylesheetsScript,
  racesInstallHeadResourcesScript,
  promoteRacesDeferredStylesheets
} from "@/lib/races-deferred-stylesheets"

const root = process.cwd()

function read(relativePath: string): string {
  return readFileSync(path.join(root, relativePath), "utf8")
}

function classTokens(source: string): string[] {
  const tokens = new Set<string>()
  for (const match of source.matchAll(/className="([^"]+)"/g)) {
    for (const token of match[1].split(/\s+/)) {
      if (token && !token.includes("{")) tokens.add(token)
    }
  }
  return [...tokens]
}

describe("races critical css", () => {
  it("stays under 15KB and matches the Tailwind subset", async () => {
    expect(Buffer.byteLength(racesCriticalCss)).toBeLessThan(15 * 1024)
    expect(racesCriticalCss).toBe(await buildRacesCriticalCss())
    expect(racesCriticalCss).toContain(".text-h1{")
    expect(racesCriticalCss).toContain(".px-gutter{")
    expect(racesCriticalCss).toContain("--space-gutter:1.5rem")
    expect(racesCriticalCss).toContain(".border-brand{")
    expect(racesCriticalCss).toContain(".overflow-x-clip{")
    expect(racesCriticalCss).not.toContain(".h-14{")
    expect(racesCriticalCss).toContain(".left-1\\/2{")
    expect(racesCriticalCss).toContain(".-translate-x-1\\/2{")
    expect(racesCriticalCss).toContain(".p-2{")
    expect(racesCriticalCss).toContain(".lg\\:hidden{")
    expect(racesCriticalCss).toContain(".sr-only{")
    expect(racesCriticalCss).toContain(".fixed{position:fixed}")
    expect(racesCriticalCss).toContain("data-races-listing-hero")
    expect(racesCriticalCss).toContain("-webkit-line-clamp:2")
    expect(racesCriticalCss).toContain(
      "padding-bottom:var(--consent-bar-height,7.5rem)"
    )
    expect(racesCriticalCss).toContain("max-height:740px")
    expect(racesCriticalCss).toContain("@layer utilities")
    expect(racesCriticalCss).not.toContain("</")
    expect(racesCriticalCss).toContain("@layer base{:where(:root){")
    expect(racesCriticalCss).toContain(".dark{--background:30 11.1% 7.1%")
    expect(racesCriticalCss).toContain(
      "--brand:#d9a273;--brand-foreground:#1c1916"
    )
  })

  it("ships every dark brand token so /races is on-brand before the full sheet loads", () => {
    const globals = read("app/globals.css")
    const darkStart = globals.indexOf(".dark {")
    const darkBody = globals.slice(darkStart, globals.indexOf("}", darkStart))
    const brandTokens = [
      ...darkBody.matchAll(/(--brand[a-z-]*)\s*:\s*([^;]+);/g)
    ].map(match => `${match[1]}:${match[2].trim()}`)
    expect(brandTokens.length).toBeGreaterThanOrEqual(7)
    const criticalDark = racesCriticalCss.slice(
      racesCriticalCss.indexOf(".dark{")
    )
    for (const token of brandTokens) {
      expect(criticalDark, token).toContain(token)
    }
    expect(criticalDark).toContain("--brand-text:#d9a273")
  })

  it("includes every static class on the hero and races header", () => {
    for (const file of racesCriticalClassSources) {
      for (const token of classTokens(read(file))) {
        expect(racesCriticalClassMarkup, `${file} ${token}`).toContain(token)
      }
    }
    expect(racesCriticalClassMarkup).toContain(
      "max-w-page px-gutter mx-auto w-full flex-1 space-y-4 pb-4"
    )
    expect(racesCriticalClassMarkup).toContain("z-[60]")
  })

  it("defers stylesheets on /races only and does not turn inlineCss back on", () => {
    expect(read("next.config.mjs")).not.toContain("inlineCss: true")
    expect(read("app/layout.tsx")).not.toContain("races-critical-css-unblock")
    expect(read("app/layout.tsx")).not.toContain("racesCriticalUnblockScript")
    expect(read("app/layout.tsx")).not.toContain("globals.css")
    expect(read("app/layout.tsx")).not.toContain("global-styles")
    expect(read("app/(marketing)/layout.tsx")).toContain("global-styles")
    expect(read("app/series/layout.tsx")).toContain("global-styles")
    expect(read("app/races/layout.tsx")).not.toContain("global-styles")
    expect(read("app/races/page.tsx")).toContain("RacesCriticalCss")
    expect(read("app/races/page.tsx")).not.toContain("global-styles")
    expect(read("app/layout.tsx")).toContain("racesDeferredStylesheetHrefs")
    expect(read("app/layout.tsx")).toContain("racesInstallHeadResourcesScript")
    expect(read("app/layout.tsx")).toContain("races-head-resources")
    expect(read("app/layout.tsx")).not.toMatch(
      /<style[\s\S]*data-races-critical/
    )
    expect(read("app/layout.tsx")).not.toContain("<noscript")
    expect(read("app/layout.tsx")).toContain("<head>")
    expect(read("components/races/races-critical-css.tsx")).toContain(
      "promoteRacesDeferredStylesheets"
    )
    expect(read("lib/races-deferred-stylesheets.ts")).toContain(
      'media = "print"'
    )
    expect(read("lib/races-deferred-stylesheets.ts")).toContain('media = "all"')
    expect(read("components/races/races-critical-css.tsx")).not.toContain(
      "dangerouslySetInnerHTML"
    )
    expect(read("components/races/races-critical-css.tsx")).not.toContain(
      "data-races-stylesheets"
    )
    expect(read("components/races/races-critical-css.tsx")).not.toContain(
      "data-races-critical"
    )
    expect(read("app/(marketing)/page.tsx")).not.toContain("RacesCriticalCss")
    expect(read("app/series/[slug]/page.tsx")).not.toContain("RacesCriticalCss")
    expect(read("app/globals.css")).toContain("@apply border-border")
    expect(read("app/globals.css")).toContain(
      "@apply bg-background text-foreground"
    )
  })

  it("does not render stylesheet tags into the page body", async () => {
    const { createElement } = await import("react")
    const { renderToStaticMarkup } = await import("react-dom/server")
    const { RacesCriticalCss } = await import(
      "@/components/races/races-critical-css"
    )
    const html = renderToStaticMarkup(createElement(RacesCriticalCss))
    expect(html).toBe("")
    expect(html).not.toMatch(/<link|<style|<noscript/i)
  })

  it("emits noscript fallback as raw HTML so it matches the browser parser", async () => {
    const href = "/_next/static/css/test.css"
    expect(racesDeferredStylesheetNoscriptHtml(href)).toBe(
      '<link rel="stylesheet" href="/_next/static/css/test.css">'
    )
    expect(
      racesDeferredStylesheetNoscriptHtml("https://evil.example/x.css")
    ).toBe("")
    expect(
      racesDeferredStylesheetNoscriptHtml('/_next/static/css/foo.css">')
    ).toBe("")

    const { createElement } = await import("react")
    const { renderToStaticMarkup } = await import("react-dom/server")
    const markup = renderToStaticMarkup(
      createElement("noscript", {
        dangerouslySetInnerHTML: {
          __html: racesDeferredStylesheetNoscriptHtml(href)
        }
      })
    )
    expect(markup).toBe(
      '<noscript><link rel="stylesheet" href="/_next/static/css/test.css"></noscript>'
    )
  })

  it("inserts each deferred stylesheet once as a raw head link", () => {
    const href = "/_next/static/css/app.css"
    const script = racesInsertDeferredStylesheetsScript([
      href,
      "https://evil.example/x.css",
      '/_next/static/css/bad.css">'
    ])
    expect(script).toContain(href)
    expect(script).not.toContain("evil.example")
    expect(script).not.toContain("bad.css")

    const links: {
      href: string
      media: string
      rel: string
      defer: boolean
    }[] = []
    const query = (sel: string) => {
      const match = /href="([^"]+)"/.exec(sel)
      if (!match) return null
      return links.find(l => l.href === match[1]) ?? null
    }
    const doc = {
      querySelector: query,
      createElement(tag: string) {
        if (tag !== "link") throw new Error(tag)
        const link = {
          rel: "",
          href: "",
          media: "",
          attrs: {} as Record<string, string>,
          setAttribute(name: string, value: string) {
            this.attrs[name] = value
          }
        }
        return link
      },
      head: {
        querySelector: query,
        appendChild(link: {
          rel: string
          href: string
          media: string
          attrs: Record<string, string>
        }) {
          links.push({
            href: link.href,
            media: link.media,
            rel: link.rel,
            defer: Object.prototype.hasOwnProperty.call(
              link.attrs,
              "data-races-defer"
            )
          })
          return link
        }
      }
    }
    const run = new Function("document", script)
    run(doc)
    run(doc)
    expect(links).toEqual([
      { href, media: "print", rel: "stylesheet", defer: true }
    ])
  })

  it("inserts the critical style once and does not emit a React style tag", () => {
    const css = ".text-h1{font-size:2rem}"
    const href = "/_next/static/css/app.css"
    const script = racesInstallHeadResourcesScript({
      criticalCss: css,
      hrefs: [href],
      fontPreloadHref: "/_next/static/media/inter.woff2"
    })
    expect(script).toContain(css)
    expect(script).toContain(href)
    expect(script).toContain("/_next/static/media/inter.woff2")
    expect(script).not.toContain("</style")

    const styles: string[] = []
    const preloads: string[] = []
    const links: string[] = []
    const nodes: { selector: string; el: unknown }[] = []
    const doc = {
      createTextNode(text: string) {
        return { text }
      },
      createElement(tag: string) {
        const el = {
          tag,
          rel: "",
          as: "",
          href: "",
          media: "",
          type: "",
          crossOrigin: "",
          attrs: {} as Record<string, string>,
          children: [] as unknown[],
          setAttribute(name: string, value: string) {
            this.attrs[name] = value
          },
          appendChild(child: unknown) {
            this.children.push(child)
            return child
          }
        }
        return el
      },
      querySelector(sel: string) {
        return nodes.find(n => n.selector === sel)?.el ?? null
      },
      head: {
        querySelector(sel: string) {
          return nodes.find(n => n.selector === sel)?.el ?? null
        },
        appendChild(el: {
          tag: string
          href: string
          rel: string
          as: string
          attrs: Record<string, string>
          children: { text?: string }[]
        }) {
          if (el.tag === "style") {
            styles.push(el.children[0]?.text ?? "")
            nodes.push({ selector: "style[data-races-critical]", el })
          } else if (el.rel === "preload") {
            preloads.push(el.href)
            nodes.push({
              selector: 'link[rel="preload"][href="' + el.href + '"]',
              el
            })
          } else {
            links.push(el.href)
            nodes.push({
              selector: 'link[data-races-defer][href="' + el.href + '"]',
              el
            })
          }
          return el
        }
      }
    }
    const run = new Function("document", script)
    run(doc)
    run(doc)
    expect(styles).toEqual([css])
    expect(preloads).toEqual(["/_next/static/media/inter.woff2"])
    expect(links).toEqual([href])
    expect(read("app/layout.tsx")).not.toMatch(
      /<style[\s\S]*data-races-critical/
    )
  })

  it("promotes only deferred stylesheets and leaves Next precedence links alone", () => {
    const defer = {
      tagName: "LINK",
      media: "print",
      rel: "stylesheet",
      attrs: {
        rel: "stylesheet",
        "data-races-defer": "",
        href: "/_next/static/css/app.css"
      } as Record<string, string>,
      listeners: {} as Record<string, () => void>,
      sheet: {},
      getAttribute(name: string) {
        return Object.prototype.hasOwnProperty.call(this.attrs, name)
          ? this.attrs[name]
          : null
      },
      setAttribute(name: string, value: string) {
        this.attrs[name] = value
      },
      addEventListener(type: string, fn: () => void) {
        this.listeners[type] = fn
      }
    }
    const precedence = {
      tagName: "LINK",
      media: "",
      rel: "stylesheet",
      attrs: {
        rel: "stylesheet",
        "data-precedence": "next",
        href: "/_next/static/css/font.css?dpl=test"
      } as Record<string, string>,
      listeners: {} as Record<string, () => void>,
      sheet: {},
      getAttribute(name: string) {
        return Object.prototype.hasOwnProperty.call(this.attrs, name)
          ? this.attrs[name]
          : null
      },
      setAttribute(name: string, value: string) {
        this.attrs[name] = value
      },
      addEventListener(type: string, fn: () => void) {
        this.listeners[type] = fn
      }
    }

    const created: unknown[] = []
    const doc = {
      head: {
        querySelectorAll(sel: string) {
          if (sel === "link[data-races-defer]") return [defer]
          return []
        },
        appendChild(node: unknown) {
          created.push(node)
          return node
        }
      },
      createElement(tag: string) {
        throw new Error(`should not create ${tag} when a defer link exists`)
      }
    }

    vi.useFakeTimers()
    promoteRacesDeferredStylesheets(doc as unknown as Document)
    expect(defer.getAttribute("data-races-armed")).toBe("1")
    vi.runAllTimers()
    expect(defer.media).toBe("all")
    vi.useRealTimers()
    expect(created).toEqual([])
    expect(precedence.media).toBe("")
    expect(precedence.getAttribute("data-races-armed")).toBeNull()
    expect(precedence.listeners.load).toBeUndefined()
  })
})
