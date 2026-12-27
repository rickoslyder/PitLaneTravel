const fs = require("node:fs")
const path = require("node:path")

function stylesheetHref(assetName) {
  const normalized = assetName.replace(/\\/g, "/").replace(/^\/+/, "")
  const relative = normalized.startsWith("_next/")
    ? normalized.slice("_next/".length)
    : normalized
  return "/_next/" + relative
}

function fallbackFace(css) {
  const faces = css.match(/@font-face\s*\{[^}]*\}/g) || []
  return faces.filter(face => /fallback/i.test(face)).join("")
}

/** Latin Inter, with optional display so a late file does not move text. */
function latinOptionalFace(css) {
  const faces = css.match(/@font-face\s*\{[^}]*\}/g) || []
  const latin =
    faces.find(face => /\.p\.woff2/.test(face)) ||
    faces.find(
      face =>
        /font-family:\s*['"]?Inter['"]?/i.test(face) &&
        /u\+0000-00ff/i.test(face) &&
        !/fallback/i.test(face)
    )
  if (!latin) return { css: "", href: "" }
  const match = latin.match(/url\((\/_next\/static\/media\/[^)]+\.woff2)\)/)
  const href = match ? match[1] : ""
  return {
    css: latin.replace(/font-display\s*:\s*swap/gi, "font-display:optional"),
    href
  }
}

function isPublicSheet(css) {
  return (
    css.includes("--tw-border-spacing-x") &&
    css.includes("[data-races-listing-hero]")
  )
}

/**
 * @param {{ name: string, css: string }[]} assets
 * @returns {{ hrefs: string[], fallbackFontCss: string, fontHref: string, optionalFontCss: string, fontPreloadHref: string }}
 */
function manifestFromAssets(assets) {
  const hrefs = []
  let fallbackFontCss = ""
  let fontHref = ""
  let optionalFontCss = ""
  let fontPreloadHref = ""
  for (const asset of assets) {
    if (!asset.name.endsWith(".css")) continue
    const isTailwind = isPublicSheet(asset.css)
    const isInterFallback =
      !isTailwind &&
      asset.css.includes("@font-face") &&
      /Inter Fallback/.test(asset.css)
    if (isTailwind || isInterFallback) hrefs.push(stylesheetHref(asset.name))
    if (isInterFallback) {
      fallbackFontCss = fallbackFace(asset.css)
      fontHref = stylesheetHref(asset.name)
      const latin = latinOptionalFace(asset.css)
      optionalFontCss = latin.css
      fontPreloadHref = latin.href
    }
  }
  return { hrefs, fallbackFontCss, fontHref, optionalFontCss, fontPreloadHref }
}

function cssAssetsOnDisk(dir) {
  const assets = []
  if (!fs.existsSync(dir)) return assets
  for (const entry of fs.readdirSync(dir)) {
    if (!entry.endsWith(".css")) continue
    const full = path.join(dir, entry)
    assets.push({
      name: "static/css/" + entry,
      css: fs.readFileSync(full, "utf8")
    })
  }
  return assets
}

const MANIFEST_TOKEN = "__RACES_STYLESHEET_MANIFEST__"

function javascriptFiles(dir, found) {
  if (!fs.existsSync(dir)) return
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) javascriptFiles(full, found)
    else if (entry.name.endsWith(".js")) found.push(full)
  }
}

/**
 * The public CSS hash does not exist until the client compilation finishes,
 * and Vercel does not ship `.next/static` inside the server function. Splice
 * the href into the already-emitted server bundles so the page can render the
 * link without reading the filesystem.
 */
function embedRacesStylesheetManifest() {
  const manifest = manifestFromAssets(
    cssAssetsOnDisk(path.join(process.cwd(), ".next", "static", "css"))
  )
  if (manifest.hrefs.length === 0) {
    return { replaced: 0, hrefs: [] }
  }
  const needle = JSON.stringify(MANIFEST_TOKEN)
  const replacement = JSON.stringify(JSON.stringify(manifest))
  const files = []
  javascriptFiles(path.join(process.cwd(), ".next", "server"), files)
  let replaced = 0
  let tokenRemaining = 0
  for (const file of files) {
    const source = fs.readFileSync(file, "utf8")
    if (!source.includes(MANIFEST_TOKEN)) continue
    if (!source.includes(needle)) {
      throw new Error(
        `Races stylesheet token in ${file} is not a JSON string literal`
      )
    }
    const next = source.split(needle).join(replacement)
    fs.writeFileSync(file, next)
    replaced += 1
    if (next.includes(MANIFEST_TOKEN)) tokenRemaining += 1
  }
  return { replaced, hrefs: manifest.hrefs, tokenRemaining }
}

/** The document as the browser parses it, without the flight payload scripts. */
function withoutScripts(html) {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
}

/**
 * Problems in the prerendered /races files. An empty list means the first
 * request after a deploy gets the same stylesheets as a revalidated page.
 *
 * @param {string} [distDir]
 * @returns {string[]}
 */
function racesPrerenderProblems(distDir = path.join(process.cwd(), ".next")) {
  const manifest = manifestFromAssets(
    cssAssetsOnDisk(path.join(distDir, "static", "css"))
  )
  const { fontHref } = manifest
  const sheetHrefs = manifest.hrefs.filter(href => href !== fontHref)
  const problems = []
  if (sheetHrefs.length === 0) problems.push("no Tailwind sheet in static/css")
  if (!fontHref) problems.push("no font sheet in static/css")

  const read = name => {
    const file = path.join(distDir, "server", "app", name)
    if (fs.existsSync(file)) return fs.readFileSync(file, "utf8")
    problems.push(`${name} was not prerendered`)
    return null
  }

  const html = read("races.html")
  if (html !== null) {
    const markup = withoutScripts(html)
    if (!markup.includes("data-races-stylesheets")) {
      problems.push("races.html lacks data-races-stylesheets")
    }
    const deferred = markup.match(/<link\b[^>]*\bdata-races-defer\b[^>]*>/g)
    if (!deferred) problems.push("races.html lacks data-races-defer")
    for (const href of sheetHrefs) {
      if (!deferred?.some(link => link.includes(`href="${href}"`))) {
        problems.push(`races.html lacks the stylesheet link ${href}`)
      }
    }
    const fontScript = html.match(
      /<script\b[^>]*\bid="defer-inter-font"[^>]*>[\s\S]*?<\/script>/
    )
    if (fontHref && !fontScript?.[0].includes(fontHref)) {
      problems.push(`races.html lacks the font stylesheet ${fontHref}`)
    }
  }

  const rsc = read("races.rsc")
  if (rsc !== null) {
    for (const needle of [
      "data-races-stylesheets",
      "data-races-defer",
      ...sheetHrefs,
      ...(fontHref ? [fontHref] : [])
    ]) {
      if (!rsc.includes(needle)) problems.push(`races.rsc lacks ${needle}`)
    }
  }
  return problems
}

class RacesStylesheetManifestPlugin {
  apply(compiler) {
    // Server and edge bundles are written before the client compiler writes
    // CSS. Patch them when the client compilation finishes, which is before
    // Next prerenders. Read the name from the options: `compiler.name` is not
    // set yet while plugins are being applied.
    if (compiler.options.name !== "client") return
    if (compiler.options.mode !== "production") return
    compiler.hooks.done.tap("RacesStylesheetManifestPlugin", stats => {
      if (stats.hasErrors()) return
      embedRacesStylesheetManifest()
    })
  }
}

module.exports = {
  RacesStylesheetManifestPlugin,
  manifestFromAssets,
  embedRacesStylesheetManifest,
  racesPrerenderProblems,
  MANIFEST_TOKEN
}
