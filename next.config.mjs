/*
<ai_context>
Configures Next.js for the app. Single source of truth — do NOT add a next.config.js
alongside this file (Next resolves .js before .mjs and would silently shadow this).

Note: we intentionally do not expose DUFFEL_ACCESS_TOKEN / GOOGLE_MAPS_API_KEY via the
`env` block — that inlines secrets into the client bundle. Server code reads them from
process.env directly.
</ai_context>
*/

import { mkdirSync, rmSync } from "node:fs"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"

const require = createRequire(import.meta.url)
const {
  RacesStylesheetManifestPlugin,
  embedRacesStylesheetManifest,
  racesPrerenderProblems
} = require("./config/races-stylesheet-manifest.cjs")
const polyfillModule = require.resolve(
  "next/dist/build/polyfills/polyfill-module.js"
)
const stripBaselinePolyfillsLoader = fileURLToPath(
  new URL("./config/strip-baseline-polyfills-loader.cjs", import.meta.url)
)
const reactHydrationReplayLoader = fileURLToPath(
  new URL("./config/react-hydration-replay-loader.cjs", import.meta.url)
)

/** @type {import('next').NextConfig} */
const nextConfig = {
  // So renamed-circuit 301s can land in one hop. Next's default 308 would
  // otherwise win. Other trailing slashes, including /flights/, /hotels/ and
  // /transport/, are handled in middleware.
  skipTrailingSlashRedirect: true,
  // Give /sitemap.xml headroom on a cold pooler alongside the 60s default.
  staticPageGenerationTimeout: 120,
  experimental: {
    // During build every DB-backed page (/, /races, /flights, /hotels,
    // /circuits/*, /sitemap.xml, ...) prerenders with no shared cache, so they
    // all hit the Supabase pooler at once. Build workers each hold their own DB
    // pool, and both the worker count and per-worker page concurrency multiply
    // that demand past Supavisor's 200-client ceiling. Cap both so static
    // generation stays within a small, predictable connection budget.
    cpus: 2,
    staticGenerationMaxConcurrency: 2
  },
  // Do not set experimental.inlineCss. Next puts the whole Tailwind sheet in
  // a render-blocking <style> and again in the flight payload, which raises
  // mobile FCP and the /series/f1 main-thread time.
  // Guide markdown is read from disk at build and again when the sitemap
  // regenerates. The photograph credits list reads it too, to name each
  // guide that shows a photograph. Keep the files in the server trace for
  // those routes.
  outputFileTracingIncludes: {
    "/guides": ["./content/guides/**/*"],
    "/guides/[slug]": ["./content/guides/**/*"],
    "/guides/[slug]/[subpage]": ["./content/guides/**/*"],
    "/image-credits": ["./content/guides/**/*"],
    "/circuits": ["./content/circuit-hubs/**/*"],
    "/circuits/[slug]": ["./content/circuit-hubs/**/*"],
    "/races/[slug]": ["./content/circuit-hubs/**/*"],
    // The share card draws the circuit outline from the stored drawings.
    "/races/[id]/opengraph-image": [
      "./public/images/track-maps/**/*",
      "./assets/og-fonts/**/*"
    ],
    "/flights": ["./content/travel-hubs/**/*"],
    "/hotels": ["./content/travel-hubs/**/*"],
    "/transport": ["./content/travel-hubs/**/*"],
    "/sitemap.xml": [
      "./content/guides/**/*",
      "./content/circuit-hubs/**/*",
      "./content/travel-hubs/**/*"
    ]
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "vsszkzazjhvlecyryzon.supabase.co" },
      // Ticket-reseller and track-map images come from many third-party hosts.
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "localhost" }
    ]
  },
  // .browserslistrc raises the compile target, but Next 15.5 still imports
  // next/dist/build/polyfills/polyfill-module into every client runtime.
  // Alias that module out. Its flagged polyfills are native on Safari 16 /
  // Chrome 93. URL.canParse (Safari 17) is in the same module and has no
  // caller in the production client bundles.
  // posthog-js is prebuilt, so browserslist cannot remove the Math.trunc
  // polyfill Lighthouse reports from its chunk. The loader drops that
  // assignment only.
  async rewrites() {
    return [
      // The JSON twin of a race page: /races/<slug>.json is served by the
      // dedicated twin handler, never by the raw race row API.
      {
        source: "/races/:slug.json",
        destination: "/race-json/:slug"
      }
    ]
  },
  async redirects() {
    return [
      {
        source: "/blog",
        destination: "/guides",
        permanent: true
      },
      {
        source: "/blog/:path*",
        destination: "/guides",
        permanent: true
      },
      // The 2026 matrix used to be a query on the main page.
      {
        source: "/f1-support-races",
        has: [{ type: "query", key: "season", value: "2026" }],
        destination: "/f1-support-races/2026",
        permanent: true
      },
      // Old dashboard-sidebar links that never had pages.
      {
        source: "/circuits/guide",
        destination: "/circuits",
        permanent: true
      },
      {
        source: "/circuits/weather",
        destination: "/circuits",
        permanent: true
      },
      {
        source: "/circuits/:slug/guide",
        destination: "/circuits/:slug",
        permanent: true
      },
      // Short slugs that were live before the hub pages, now official names.
      ...[
        ["/circuits/portimao", "/circuits/autodromo-internacional-do-algarve"],
        ["/circuits/sepang", "/circuits/petronas-sepang-international-circuit"]
      ].flatMap(([source, destination]) => [
        { source, destination, statusCode: 301 },
        { source: `${source}/`, destination, statusCode: 301 },
        { source: `${source}/grandstands`, destination, statusCode: 301 },
        { source: `${source}/grandstands/`, destination, statusCode: 301 }
      ])
    ]
  },
  webpack(config) {
    config.resolve.alias = {
      ...config.resolve.alias,
      [polyfillModule]: false,
      "../build/polyfills/polyfill-module": false,
      "next/dist/build/polyfills/polyfill-module": false
    }
    config.module.rules.push({
      test: /[\\/]posthog-js[\\/]dist[\\/].+\.js$/,
      enforce: "pre",
      loader: stripBaselinePolyfillsLoader
    })
    // The React DOM client bundled with Next 15.5 can lose its place when a
    // host element is replayed during hydration, which shows up as an
    // intermittent hydration mismatch on long pages. The loader adds React's
    // upstream fix and does nothing once the bundled React has it.
    config.module.rules.push({
      test: /[\\/]next[\\/]dist[\\/]compiled[\\/]react-dom(?:-experimental)?[\\/]cjs[\\/]react-dom-(?:client|profiling)\.(?:production|profiling|development)\.js$/,
      enforce: "pre",
      loader: reactHydrationReplayLoader
    })
    config.plugins ??= []
    config.plugins.push(new RacesStylesheetManifestPlugin())
    return config
  }
}

// Next calls process.exit() when the build finishes, which skips beforeExit.
// On the way out of the main build process, repeat the stylesheet embed in case
// a later build step rewrote a server bundle, then check the prerendered /races.
const isMainNextBuild =
  process.argv.includes("build") &&
  process.env.NEXT_PRIVATE_BUILD_WORKER !== "1"
if (isMainNextBuild) {
  // Static generation runs in several worker processes. They share one
  // directory so each database read for the build is made once, by one worker
  // (see lib/build-query-cache.ts). Workers inherit the variable from this
  // process. It is emptied now and again at exit, so a result from an earlier
  // build or from the restored Vercel build cache can never be served. A
  // second config load in this process keeps the directory it already made.
  const buildDbCacheDir = fileURLToPath(
    new URL("./.next/cache/plt-build-db", import.meta.url)
  )
  if (!process.env.PLT_BUILD_DB_CACHE_DIR) {
    try {
      rmSync(buildDbCacheDir, { recursive: true, force: true })
      mkdirSync(buildDbCacheDir, { recursive: true })
      process.env.PLT_BUILD_DB_CACHE_DIR = buildDbCacheDir
    } catch {
      // Without the directory the workers still share reads in memory.
    }
  }
  let racesStylesheetChecked = false
  const checkRacesStylesheets = () => {
    if (racesStylesheetChecked) return true
    racesStylesheetChecked = true
    const result = embedRacesStylesheetManifest()
    const problems = racesPrerenderProblems()
    if (result.hrefs.length === 0 || result.tokenRemaining > 0) {
      problems.unshift("the server bundles have no stylesheet href")
    }
    if (problems.length === 0) return true
    console.error(
      `Build failed: /races would be served unstyled.\n- ${problems.join("\n- ")}`
    )
    return false
  }
  // A build that already failed keeps its own exit code and message.
  const failed = code => code !== undefined && Number(code) !== 0
  process.on("exit", code => {
    if (!failed(code) && !checkRacesStylesheets()) process.exitCode = 1
    try {
      rmSync(buildDbCacheDir, { recursive: true, force: true })
    } catch {
      // Best effort: the directory is rebuilt empty at the next build.
    }
  })
  const exit = process.exit.bind(process)
  process.exit = code => {
    const status = code ?? process.exitCode
    exit(!failed(status) && !checkRacesStylesheets() ? 1 : code)
  }
}

export default nextConfig
