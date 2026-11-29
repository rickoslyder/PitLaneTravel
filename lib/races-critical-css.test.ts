import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it, vi } from "vitest"
import {
  racesCriticalClassMarkup,
  racesCriticalClassSources
} from "@/lib/races-critical-classes"
import { racesCriticalCss } from "@/lib/races-critical-css"
import { buildRacesCriticalCss } from "@/lib/races-critical-css-build"
import { racesCriticalUnblockScript } from "@/lib/races-critical-unblock"
import { racesDeferredStylesheetNoscriptHtml } from "@/lib/races-deferred-stylesheets"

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
    const unblock = racesCriticalUnblockScript()
    expect(unblock).toContain('path!=="/races"')
    expect(unblock).toContain('link.media="all"')
    expect(unblock).toContain("setTimeout(enable,0)")
    expect(unblock).toContain("link[data-races-defer]")
    expect(unblock).toContain('data-races-defer")===null')
    expect(unblock).not.toContain("MutationObserver")
    expect(unblock).not.toContain("DOMContentLoaded")
    expect(read("next.config.mjs")).not.toContain("inlineCss: true")
    expect(read("app/layout.tsx")).toContain("races-critical-css-unblock")
    expect(read("app/layout.tsx")).not.toContain("globals.css")
    expect(read("app/layout.tsx")).not.toContain("global-styles")
    expect(read("app/(marketing)/layout.tsx")).toContain("global-styles")
    expect(read("app/series/layout.tsx")).toContain("global-styles")
    expect(read("app/races/layout.tsx")).not.toContain("global-styles")
    expect(read("app/races/page.tsx")).toContain("RacesCriticalCss")
    expect(read("app/races/page.tsx")).not.toContain("global-styles")
    expect(read("app/layout.tsx")).toContain("racesDeferredStylesheetHrefs")
    expect(read("app/layout.tsx")).toContain('data-races-defer=""')
    expect(read("app/layout.tsx")).toContain('media="print"')
    expect(read("app/layout.tsx")).toContain("<noscript")
    expect(read("app/layout.tsx")).toContain(
      "racesDeferredStylesheetNoscriptHtml"
    )
    expect(read("app/layout.tsx")).toMatch(
      /<noscript[\s\S]*dangerouslySetInnerHTML/
    )
    expect(read("app/layout.tsx")).not.toMatch(/<noscript[^>]*>\s*<link/)
    expect(read("app/layout.tsx")).toContain("<head>")
    expect(read("components/races/races-critical-css.tsx")).toContain(
      'media = "print"'
    )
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

    const document = {
      querySelectorAll(sel: string) {
        if (sel === "link[data-races-defer]") return [defer]
        return []
      }
    }

    const script = racesCriticalUnblockScript()
    const run = new Function("location", "document", script)
    vi.useFakeTimers()
    run({ pathname: "/races" }, document)
    expect(defer.getAttribute("data-races-armed")).toBe("1")
    vi.runAllTimers()
    expect(defer.media).toBe("all")
    vi.useRealTimers()
    expect(precedence.media).toBe("")
    expect(precedence.getAttribute("data-races-armed")).toBeNull()
    expect(precedence.listeners.load).toBeUndefined()
  })
})
