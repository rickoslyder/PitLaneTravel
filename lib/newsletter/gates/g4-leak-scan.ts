/*
<ai_context>
Gate 4 — leak scan clean. Thin adapter over the denylist in
lib/newsletter/leak-patterns.ts (the expanded list is owned by NL-11). Scans the
rendered email's subject, preheader, HTML, plain text, alt text and link URLs
for any forbidden string. Fails on any match.
</ai_context>
*/

import {
  NEWSLETTER_LEAK_PATTERNS,
  type LeakPattern
} from "@/lib/newsletter/leak-patterns"
import { gateFail, gatePass, type GateResult } from "./types"

export const GATE_LEAK_SCAN = "g4_leak_scan"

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

function asLines(value: string | string[] | null | undefined): string {
  if (value == null) return ""
  return Array.isArray(value) ? value.join("\n") : value
}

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
        if (!pattern.pattern.test(line)) continue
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

export function checkLeakScan(
  fields: LeakScanFields,
  patterns: readonly LeakPattern[] = NEWSLETTER_LEAK_PATTERNS
): GateResult {
  const findings = scanForLeaks(fields, patterns)
  if (findings.length > 0) {
    return gateFail(
      GATE_LEAK_SCAN,
      { findings },
      `${findings.length} leak(s) found in the rendered email`
    )
  }
  return gatePass(GATE_LEAK_SCAN, { fieldsScanned: 6 })
}
