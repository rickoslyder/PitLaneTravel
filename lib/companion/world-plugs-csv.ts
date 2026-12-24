import type { WorldPlugRow } from "@/lib/companion/world-plugs-bridge"

/** Minimal RFC 4180 reader: quoted fields, doubled quotes, CRLF or LF. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (char === '"') {
        quoted = false
      } else {
        field += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === ",") {
      row.push(field)
      field = ""
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++
      row.push(field)
      field = ""
      if (row.some(cell => cell !== "")) rows.push(row)
      row = []
    } else {
      field += char
    }
  }
  row.push(field)
  if (row.some(cell => cell !== "")) rows.push(row)
  return rows
}

/** Read `world-plugs.csv` text into bridge rows. Header: `,country_code,frequency,name,plug_type,voltage`. */
export function parseWorldPlugsCsv(text: string): WorldPlugRow[] {
  const [header, ...records] = parseCsv(text)
  const index = (name: string) => {
    const at = header.indexOf(name)
    if (at === -1) throw new Error(`world-plugs.csv is missing column ${name}`)
    return at
  }
  const cols = {
    countryCode: index("country_code"),
    frequency: index("frequency"),
    name: index("name"),
    plugType: index("plug_type"),
    voltage: index("voltage")
  }
  return records.map(record => ({
    countryCode: record[cols.countryCode],
    frequency: record[cols.frequency],
    name: record[cols.name],
    plugType: record[cols.plugType],
    voltage: record[cols.voltage]
  }))
}
