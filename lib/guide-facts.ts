import { INDY_500_FIRST_TIMER_FACTS } from "@/data/guides/indianapolis-500-2027-first-timer-guide-facts"

const GUIDE_FACTS: Readonly<Record<string, string>> = {
  ...INDY_500_FIRST_TIMER_FACTS
}

const GUIDE_FACT_TOKEN = /\{\{([a-z0-9-]+)\}\}/g

function isGuideFact(key: string): key is keyof typeof GUIDE_FACTS {
  return Object.prototype.hasOwnProperty.call(GUIDE_FACTS, key)
}

/** Swaps each known {{fact-key}} token for its current value. */
export function resolveGuideFacts(text: string): string {
  return text.replace(GUIDE_FACT_TOKEN, (token, key: string) =>
    isGuideFact(key) ? GUIDE_FACTS[key] : token
  )
}

/** Tokens in `text` that no fact constant answers, in order of appearance. */
export function unresolvedGuideFactTokens(text: string): string[] {
  const missing: string[] = []
  for (const match of text.matchAll(GUIDE_FACT_TOKEN)) {
    const key = match[1]
    if (!isGuideFact(key) && !missing.includes(key)) missing.push(key)
  }
  return missing
}
