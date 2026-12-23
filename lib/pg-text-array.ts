import { sql, type SQL } from "drizzle-orm"
import type { AnyPgColumn } from "drizzle-orm/pg-core"

/**
 * Reads a nullable Postgres text[] column through its text form ("{a,b}").
 *
 * Selecting the array column directly makes Drizzle 0.33 decode it with
 * PgArray.mapFromDriverValue, which calls value.map(). SQL NULL is safe (the
 * row mapper turns it into null first), but a driver value of undefined is
 * passed straight to the decoder and throws
 * "Cannot read properties of undefined (reading 'map')".
 * That has happened intermittently on Vercel builds for the grandstand reads
 * (production build of 4c04bcbe, preview build of 8c3effd3), where the old
 * loaders swallowed it. Casting to text makes Postgres send the array literal
 * as text (or NULL), and this decoder never throws: NULL or a missing value
 * becomes null, which is what a NULL array column already returns.
 */
export function pgTextArray(column: AnyPgColumn): SQL<string[] | null> {
  return sql<string[] | null>`${column}::text`.mapWith(decodePgTextArray)
}

export function decodePgTextArray(value: unknown): string[] | null {
  if (value === null || value === undefined) return null
  if (Array.isArray(value)) {
    return value.map(item => (item === null ? null : String(item))) as string[]
  }
  if (typeof value !== "string") return null
  const text = value.trim()
  if (!text.startsWith("{")) return null
  const [parsed] = parseArray(text, 0)
  return parsed
}

function parseArray(text: string, start: number): [string[], number] {
  const out: string[] = []
  let i = start + 1
  let current = ""
  let quoted = false
  let inQuotes = false
  let hasToken = false
  const push = () => {
    out.push(current)
    current = ""
    quoted = false
    hasToken = false
  }
  while (i < text.length) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === "\\") {
        // A backslash escapes the next character (quote or backslash).
        current += text[i + 1] ?? ""
        i += 2
        continue
      }
      if (ch === '"') {
        inQuotes = false
        i++
        continue
      }
      current += ch
      i++
      continue
    }
    if (ch === '"') {
      inQuotes = true
      quoted = true
      hasToken = true
      i++
      continue
    }
    if (ch === "{") {
      // Nested arrays are not used by text[] columns here; keep the raw text.
      const [inner, next] = parseArray(text, i)
      out.push(inner as unknown as string)
      i = next
      hasToken = false
      continue
    }
    if (ch === "\\") {
      i++
      continue
    }
    if (ch === ",") {
      push()
      i++
      continue
    }
    if (ch === "}") {
      if (hasToken || current !== "" || quoted) push()
      return [out, i + 1]
    }
    current += ch
    hasToken = true
    i++
  }
  if (hasToken || current !== "") push()
  return [out, i]
}
