/**
 * Circuit travel copy writes small tables as HTML inside a card body. They are
 * read into rows here and drawn as real tables, so markup is never printed.
 * Only a bare thead/tbody table with plain-text cells is accepted.
 */

export interface CircuitCardTable {
  columns: string[]
  rows: string[][]
}

const TABLE =
  /<table>\s*<thead>\s*<tr>([\s\S]*?)<\/tr>\s*<\/thead>\s*<tbody>([\s\S]*?)<\/tbody>\s*<\/table>/

/** The cells of one row, or null when it holds anything but plain cells. */
function cells(row: string, tag: "th" | "td"): string[] | null {
  const cell = new RegExp(`<${tag}>([^<>]*)</${tag}>`, "g")
  if (row.replace(cell, "").trim()) return null
  return [...row.matchAll(cell)].map(match => match[1].trim())
}

/**
 * Splits a card body into its table and the text around it. Returns null when
 * the body has no table this module can read.
 */
export function parseCardTable(
  body: string
): { table: CircuitCardTable; text: string | null } | null {
  const found = TABLE.exec(body)
  if (!found) return null
  const [markup, head, tableBody] = found

  const columns = cells(head, "th")
  if (!columns?.length) return null
  const rowPattern = /<tr>([\s\S]*?)<\/tr>/g
  if (tableBody.replace(rowPattern, "").trim()) return null
  const rows: string[][] = []
  for (const match of tableBody.matchAll(rowPattern)) {
    const row = cells(match[1], "td")
    if (!row || row.length !== columns.length) return null
    rows.push(row)
  }

  const text = body.replace(markup, " ").trim()
  return { table: { columns, rows }, text: text || null }
}

/** The lead-in before a table, and any later paragraphs to print after it. */
export function aroundTable(intro: string | null | undefined): {
  lead: string | null
  rest: string | null
} {
  const [lead, ...rest] = (intro ?? "").split(/\n{2,}/)
  return { lead: lead?.trim() || null, rest: rest.join(" ").trim() || null }
}
