// Search, SEO and AI crawlers, turned away from preview deployments to save
// usage. Named one by one: a blanket "bot" match could catch checks we want.
const crawlerUserAgent = new RegExp(
  [
    // Search
    "Googlebot|GoogleOther|Google-InspectionTool|Storebot-Google|bingbot",
    "Slurp|DuckDuckBot|Baiduspider|YandexBot|Applebot|SeznamBot|Sogou|PetalBot",
    // SEO
    "AhrefsBot|SemrushBot|MJ12bot|DotBot|DataForSeoBot|BLEXBot|SerpstatBot",
    "Barkrowler|rogerbot|Screaming Frog",
    // AI
    "GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-SearchBot|Claude-User",
    "anthropic-ai|PerplexityBot|Perplexity-User|DuckAssistBot|CCBot|Bytespider",
    "Amazonbot|meta-externalagent|meta-externalfetcher|cohere-ai|Diffbot",
    "ImagesiftBot|YouBot|Timpibot"
  ].join("|"),
  "i"
)

// Production and local development never match: VERCEL_ENV is "preview" only on
// preview deployments.
export function isBlockedPreviewCrawler(userAgent: string | null) {
  return (
    process.env.VERCEL_ENV === "preview" &&
    crawlerUserAgent.test(userAgent ?? "")
  )
}
