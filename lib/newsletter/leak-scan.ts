/*
<ai_context>
Newsletter leak scan (gate 4). Scans a rendered email's subject, preheader,
HTML, plain text, image alt text and link URLs for anything that must never
reach a reader, and — on the subject, HTML and plain text — for house-style
violations (day-first or ambiguous dates, and "mi" or bare "km" distances).

The denylist is NEWSLETTER_LEAK_PATTERNS in lib/public-content-hygiene.ts, the
single source of truth. It extends the site's FORBIDDEN_PUBLIC_COPY with the
newsletter-only patterns; internal names are never re-spelled here. Every match
is reported as a label plus the field it was found in, never the whole body.
</ai_context>
*/

import { NEWSLETTER_LEAK_PATTERNS } from "@/lib/public-content-hygiene"

export interface LeakScanFields {
  subject?: string | null
  preheader?: string | null
  html?: string | null
  text?: string | null
  altText?: string | string[] | null
  linkUrls?: string | string[] | null
}

export interface LeakFinding {
  field: string
  label: string
  excerpt: string
}

export interface LeakPattern {
  label: string
  pattern: RegExp
}

function asLines(value: string | string[] | null | undefined): string {
  if (value == null) return ""
  return Array.isArray(value) ? value.join("\n") : value
}

// Opaque 43-character base64url tokens in newsletter links can randomly contain
// two capital letters plus digits, which would otherwise read as a fact-check id.
const NEWSLETTER_TOKEN_URL =
  /https?:\/\/(?:www\.)?pitlanetravel\.com\/n\/(?:confirm|unsubscribe|preferences|u|p)\/[A-Za-z0-9_-]{43}/g

/**
 * Flag every forbidden-pattern hit across the six rendered fields. One finding
 * per field line per pattern, each carrying the pattern label and a short
 * excerpt so the caller can triage without shipping the whole body.
 */
export function scanForLeaks(
  fields: LeakScanFields,
  patterns: readonly LeakPattern[] = NEWSLETTER_LEAK_PATTERNS
): LeakFinding[] {
  const findings: LeakFinding[] = []
  const entries: Array<[string, string]> = [
    ["subject", fields.subject ?? ""],
    ["preheader", fields.preheader ?? ""],
    ["html", fields.html ?? ""],
    ["text", fields.text ?? ""],
    ["altText", asLines(fields.altText)],
    ["linkUrls", asLines(fields.linkUrls)]
  ]

  for (const [field, content] of entries) {
    const lines = content.split(/\r?\n/)
    lines.forEach(line => {
      for (const pattern of patterns) {
        pattern.pattern.lastIndex = 0
        const target =
          pattern.label === "fact-check id"
            ? line.replace(NEWSLETTER_TOKEN_URL, "")
            : line
        if (!pattern.pattern.test(target)) continue
        findings.push({
          field,
          label: pattern.label,
          excerpt: line.trim().slice(0, 160)
        })
      }
    })
  }
  return findings
}

// --- House-style checks (dates and distances) -----------------------

const DAY_FIRST_DATE =
  /\b\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b/i
const NUMERIC_DATE = /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/

const MI_UNIT = /\b\d+(?:\.\d+)?\s*mi\b/i
const BARE_KM = /\b\d+(?:\.\d+)?\s+km\b(?!\/h)/gi
// A km figure is already paired when a bracketed miles conversion follows it
// ("29 km (18 miles)"). The bracket is scoped to the immediate parenthetical so
// unrelated miles text elsewhere on the line cannot excuse a bare figure.
const KM_PAIRED_WITH_MILES = /^\s*\([^)]*\bmiles?\b/i

const HOUSE_STYLE_TEXT_FIELDS = ["subject", "html", "text"] as const

function addFinding(
  findings: LeakFinding[],
  field: string,
  label: string,
  line: string
): void {
  findings.push({ field, label, excerpt: line.trim().slice(0, 160) })
}

/**
 * Flag house-style violations in the visible email text (subject, HTML body and
 * plain-text version): day-first dates such as "9 December" or "09/12/2027",
 * a "mi" unit, and a bare "km" figure with no miles alongside. Month-first
 * dates ("December 9, 2027") and "N km (M miles)" pass.
 */
export function scanHouseStyle(fields: LeakScanFields): LeakFinding[] {
  const findings: LeakFinding[] = []

  for (const field of HOUSE_STYLE_TEXT_FIELDS) {
    const content = fields[field] ?? ""
    for (const line of content.split(/\r?\n/)) {
      if (DAY_FIRST_DATE.test(line)) {
        addFinding(findings, field, "date format", line)
      }
      if (NUMERIC_DATE.test(line)) {
        addFinding(findings, field, "date format", line)
      }
      if (MI_UNIT.test(line)) {
        addFinding(findings, field, "distance format", line)
      }
      BARE_KM.lastIndex = 0
      let hasBareKm = false
      let match: RegExpExecArray | null
      while ((match = BARE_KM.exec(line)) !== null) {
        const rest = line.slice(match.index + match[0].length)
        if (!KM_PAIRED_WITH_MILES.test(rest)) {
          hasBareKm = true
          break
        }
      }
      if (hasBareKm) {
        addFinding(findings, field, "distance format", line)
      }
    }
  }

  return findings
}

/** The full gate-4 scan: forbidden patterns plus house-style checks. */
export function scanNewsletter(
  fields: LeakScanFields,
  patterns: readonly LeakPattern[] = NEWSLETTER_LEAK_PATTERNS
): LeakFinding[] {
  return [...scanForLeaks(fields, patterns), ...scanHouseStyle(fields)]
}
