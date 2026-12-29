import { NextRequest, type NextFetchEvent } from "next/server"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("@clerk/nextjs/server", () => ({
  clerkMiddleware:
    (handler: (auth: unknown, req: NextRequest) => unknown) =>
    (req: NextRequest) =>
      handler(async () => ({ userId: null }), req),
  createRouteMatcher: () => () => false
}))

import middleware from "../middleware"

const chrome =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36"

const crawlers = [
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
  "Mozilla/5.0 (compatible; YandexBot/3.0; +http://yandex.com/bots)",
  "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)",
  "Mozilla/5.0 (compatible; SemrushBot/7~bl; +http://www.semrush.com/bot.html)",
  "Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)",
  "Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
  "Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
  "CCBot/2.0 (https://commoncrawl.org/faq/)"
]

const allowed = [
  chrome,
  chrome.replace("Chrome/", "HeadlessChrome/"),
  `${chrome} PitLaneQA/live-check`,
  "curl/8.5.0",
  "vercel-screenshot/1.0",
  "vercel-favicon/1.0",
  "GitHub-Hookshot/abc123",
  // Link previews are not search, SEO or AI crawlers.
  "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
  "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  `${chrome} Chrome-Lighthouse`,
  ""
]

async function status(userAgent: string, path = "/races") {
  const req = new NextRequest(`https://preview.example.vercel.app${path}`, {
    headers: { "user-agent": userAgent }
  })
  const res = await middleware(req, {} as NextFetchEvent)
  return res?.status
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("preview crawler block", () => {
  it.each(crawlers)("denies %s on preview", async userAgent => {
    vi.stubEnv("VERCEL_ENV", "preview")
    expect(await status(userAgent)).toBe(403)
    expect(await status(userAgent, "/robots.txt")).toBe(403)
    expect(await status(userAgent, "/circuits/sepang")).toBe(403)
  })

  it.each(allowed)("allows '%s' on preview", async userAgent => {
    vi.stubEnv("VERCEL_ENV", "preview")
    expect(await status(userAgent)).toBe(200)
  })

  it.each(["production", "development", ""])(
    "leaves crawlers alone when VERCEL_ENV is '%s'",
    async env => {
      vi.stubEnv("VERCEL_ENV", env)
      for (const userAgent of crawlers) {
        expect(await status(userAgent)).toBe(200)
        expect(await status(userAgent, "/circuits/sepang")).toBe(301)
      }
    }
  )
})
