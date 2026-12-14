/*
<ai_context>
Denylist patterns for the newsletter leak scan (gate 4). The scan is a thin
adapter (g4-leak-scan.ts) over this list; the full, expanded pattern list is
owned by NL-11. For now it reuses the site's public-copy denylist and adds the
newsletter-specific patterns from the plan: fact-check ids (e.g. XY12), UUIDs,
draft-note filenames and internal host paths. A fixture that must contain one
of these strings builds it at runtime from fragments so the source never holds
the literal.
</ai_context>
*/

import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"

export interface LeakPattern {
  label: string
  pattern: RegExp
}

export const NEWSLETTER_LEAK_PATTERNS: LeakPattern[] = [
  ...FORBIDDEN_PUBLIC_COPY.map(rule => ({
    label: rule.label,
    pattern: rule.pattern
  })),
  {
    label: "fact-check id",
    pattern: /\b[A-Z]{2}\d{2,3}\b/
  },
  {
    label: "audit or agent id (UUID)",
    pattern: /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/
  },
  { label: "draft note file", pattern: /\.notes\.md/ },
  { label: "backup file", pattern: /\.bak-/ },
  {
    label: "internal host path",
    pattern: /\/(?:workspace|home|cursor|tmp|opt|box)\//i
  }
]
