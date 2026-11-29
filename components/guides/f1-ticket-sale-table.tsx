import type { ReactNode } from "react"
import type { F1TicketSaleRow } from "@/data/guides/f1-2027-ticket-sales"
import { guideAffiliateRel } from "@/lib/guide-links"
import "@/styles/guide-tracker.css"

const COLUMNS = [
  "Race (2027)",
  "On-sale date (local / UK)",
  "Official seller",
  "Status",
  "Source + checked"
] as const

function renderInline(text: string): ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g
  const nodes: ReactNode[] = []
  let last = 0
  let match: RegExpExecArray | null
  let key = 0
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index))
    const token = match[0]
    if (token.startsWith("**")) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>)
    } else {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token)
      if (link) {
        const rel = guideAffiliateRel(link[2])
        nodes.push(
          <a
            key={key}
            href={link[2]}
            {...(rel ? { target: "_blank", rel } : {})}
          >
            {link[1]}
          </a>
        )
      }
    }
    key += 1
    last = match.index + token.length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

export function F1TicketSaleTable({
  rows
}: {
  rows: readonly F1TicketSaleRow[]
}) {
  return (
    <div
      className="guide-tracker-scroll-wrap my-6 overflow-x-auto"
      role="region"
      aria-label="Formula 1 2027 ticket on-sale dates"
      tabIndex={0}
    >
      <table className="guide-tracker guide-tracker-scroll">
        <thead>
          <tr>
            {COLUMNS.map(column => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.race}>
              <td data-label={COLUMNS[0]}>{row.race}</td>
              <td data-label={COLUMNS[1]}>{renderInline(row.onSaleDate)}</td>
              <td data-label={COLUMNS[2]}>{row.seller}</td>
              <td data-label={COLUMNS[3]}>{renderInline(row.status)}</td>
              <td data-label={COLUMNS[4]}>{renderInline(row.source)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
