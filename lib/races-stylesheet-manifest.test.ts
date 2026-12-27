import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  embedRacesStylesheetManifest,
  MANIFEST_TOKEN,
  manifestFromAssets,
  RacesStylesheetManifestPlugin,
  racesPrerenderProblems
} from "../config/races-stylesheet-manifest.cjs"
import {
  loadRacesStylesheetManifest,
  parseRacesStylesheetManifest,
  RACES_STYLESHEET_MANIFEST
} from "@/lib/races-stylesheet-manifest"

describe("races stylesheet manifest", () => {
  it("records the public sheet href and the local fallback face only", () => {
    const manifest = manifestFromAssets([
      {
        name: "static/css/font.css",
        css: '@font-face{font-family:Inter;font-display:swap;src:url(/_next/static/media/inter.p.woff2) format("woff2");unicode-range:u+0000-00ff}@font-face{font-family:Inter Fallback;src:local("Arial");size-adjust:107.12%}'
      },
      {
        name: "static/css/tailwind.css",
        css: "*,::before{--tw-border-spacing-x:0}[data-races-listing-hero]{margin-top:1rem}"
      },
      {
        name: "static/css/admin.css",
        css: "*,::before{--tw-border-spacing-x:0}.text-4xl{font-size:2.25rem}"
      },
      {
        name: "static/css/map.css",
        css: ".mapboxgl-map{position:relative}"
      }
    ])
    expect(manifest.hrefs).toEqual([
      "/_next/static/css/font.css",
      "/_next/static/css/tailwind.css"
    ])
    expect(manifest.fontHref).toBe("/_next/static/css/font.css")
    expect(manifest.fallbackFontCss).toContain("Inter Fallback")
    expect(manifest.fallbackFontCss).not.toContain("woff2")
    expect(manifest.optionalFontCss).toContain("font-display:optional")
    expect(manifest.optionalFontCss).not.toContain("swap")
    expect(manifest.fontPreloadHref).toBe("/_next/static/media/inter.p.woff2")
  })

  it("rejects hrefs that are not built stylesheets", () => {
    expect(
      parseRacesStylesheetManifest(
        JSON.stringify({
          hrefs: [
            "/_next/static/css/ok.css",
            "https://evil.example/a.css",
            '/_next/static/css/bad".css',
            1
          ],
          fallbackFontCss: "@font-face{font-family:Inter Fallback}"
        })
      )
    ).toEqual({
      hrefs: ["/_next/static/css/ok.css"],
      fallbackFontCss: "@font-face{font-family:Inter Fallback}",
      fontHref: "",
      optionalFontCss: "",
      fontPreloadHref: ""
    })
  })

  it("keeps the href in the server bundle instead of reading .next/static", () => {
    expect(RACES_STYLESHEET_MANIFEST).toBe("__RACES_STYLESHEET_MANIFEST__")
    expect(loadRacesStylesheetManifest().hrefs).toEqual([])
    expect(
      loadRacesStylesheetManifest(
        JSON.stringify({
          hrefs: ["/_next/static/css/app.css"],
          fallbackFontCss: ""
        })
      ).hrefs
    ).toEqual(["/_next/static/css/app.css"])
    const source = readFileSync(
      path.join(process.cwd(), "lib/races-stylesheet-manifest.ts"),
      "utf8"
    )
    expect(source).toContain("__RACES_STYLESHEET_MANIFEST__")
    expect(source).not.toContain("readFileSync")
    expect(source).not.toContain('.next", "static"')
    expect(
      readFileSync(
        path.join(process.cwd(), "lib/races-deferred-stylesheets.ts"),
        "utf8"
      )
    ).not.toContain("readdirSync")
    expect(
      readFileSync(path.join(process.cwd(), "next.config.mjs"), "utf8")
    ).not.toContain("races-stylesheet-manifest.json")
  })
})

const sheet = "/_next/static/css/tailwind.css"
const font = "/_next/static/css/font.css"

const bakedHtml =
  `<html><head><script id="defer-inter-font">load("${font}")</script></head>` +
  `<body><div data-races-stylesheets="">` +
  `<link rel="stylesheet" href="${sheet}" media="print" data-races-defer="">` +
  `</div></body></html>`
const bakedRsc = `{"data-races-stylesheets":"","html":"data-races-defer ${sheet}","font":"${font}"}`

describe("races stylesheets in the production build", () => {
  const dirs: string[] = []

  function buildDir(files: Record<string, string> = {}): string {
    const root = mkdtempSync(path.join(tmpdir(), "races-build-"))
    dirs.push(root)
    const all = {
      "static/css/tailwind.css":
        "*{--tw-border-spacing-x:0}[data-races-listing-hero]{margin:0}",
      "static/css/font.css":
        '@font-face{font-family:Inter Fallback;src:local("Arial")}',
      "server/app/races.html": bakedHtml,
      "server/app/races.rsc": bakedRsc,
      ...files
    }
    for (const [name, content] of Object.entries(all)) {
      const file = path.join(root, ".next", name)
      mkdirSync(path.dirname(file), { recursive: true })
      writeFileSync(file, content)
    }
    return root
  }

  const problemsFor = (files?: Record<string, string>) =>
    racesPrerenderProblems(path.join(buildDir(files), ".next"))

  afterEach(() => {
    vi.restoreAllMocks()
    for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true })
  })

  it("embeds before prerendering, when compiler.name is not yet set", () => {
    const tap = vi.fn()
    const apply = (name: string) =>
      new RacesStylesheetManifestPlugin().apply({
        name: undefined,
        options: { name, mode: "production" },
        hooks: { done: { tap } }
      })
    apply("server")
    expect(tap).not.toHaveBeenCalled()
    apply("client")
    expect(tap).toHaveBeenCalledTimes(1)

    const root = buildDir({
      "server/chunks/page.js": `const m=${JSON.stringify(MANIFEST_TOKEN)}`
    })
    vi.spyOn(process, "cwd").mockReturnValue(root)
    tap.mock.calls[0][1]({ hasErrors: () => false })
    const chunk = readFileSync(
      path.join(root, ".next/server/chunks/page.js"),
      "utf8"
    )
    expect(chunk).not.toContain(MANIFEST_TOKEN)
    expect(chunk).toContain(sheet)
    expect(embedRacesStylesheetManifest().replaced).toBe(0)
  })

  it("accepts a fully styled prerender", () => {
    expect(problemsFor()).toEqual([])
  })

  it("fails a prerender made with the empty manifest", () => {
    // The flight payload names the hrefs even when no link was rendered.
    const problems = problemsFor({
      "server/app/races.html": `<html><script>"data-races-stylesheets data-races-defer ${sheet} ${font}"</script></html>`,
      "server/app/races.rsc": `["${sheet}","${font}"]`
    })
    expect(problems).toEqual([
      "races.html lacks data-races-stylesheets",
      "races.html lacks data-races-defer",
      `races.html lacks the stylesheet link ${sheet}`,
      `races.html lacks the font stylesheet ${font}`,
      "races.rsc lacks data-races-stylesheets",
      "races.rsc lacks data-races-defer"
    ])
  })

  it("fails when a built sheet or a prerendered file is missing", () => {
    const root = buildDir()
    const dist = path.join(root, ".next")
    rmSync(path.join(dist, "server/app/races.rsc"))
    rmSync(path.join(dist, "static/css/tailwind.css"))
    expect(racesPrerenderProblems(dist)).toEqual([
      "no Tailwind sheet in static/css",
      "races.rsc was not prerendered"
    ])
  })
})
