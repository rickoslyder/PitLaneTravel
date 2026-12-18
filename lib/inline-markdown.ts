/**
 * Stored race copy is Markdown. The hero and the sketch show a line or two of
 * it as plain text with bold, so the markers must never reach the page.
 */

export type InlineSpan = { text: string; bold: boolean }

const BOLD = /\*\*([^*]+?)\*\*/g

/** Split a line into plain and bold spans. Other Markdown is reduced to its words. */
export function inlineSpans(source: string): InlineSpan[] {
  const text = source
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, "$1$2")
    .replace(/`([^`]*)`/g, "$1")
  const spans: InlineSpan[] = []
  let last = 0
  for (const match of text.matchAll(BOLD)) {
    const at = match.index ?? 0
    if (at > last) spans.push({ text: text.slice(last, at), bold: false })
    spans.push({ text: match[1], bold: true })
    last = at + match[0].length
  }
  if (last < text.length) spans.push({ text: text.slice(last), bold: false })
  // A stray marker that did not pair up is dropped, not shown.
  return spans.map(span => ({ ...span, text: span.text.replace(/\*\*/g, "") }))
}

/** The same line with no Markdown at all, for lengths and plain-text uses. */
export function plainInline(source: string): string {
  return inlineSpans(source)
    .map(span => span.text)
    .join("")
}
