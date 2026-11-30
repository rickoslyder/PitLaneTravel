import type { ReactNode } from "react"
import type { F1TicketSaleRow } from "@/data/guides/f1-2027-ticket-sales"
import { guideAffiliateRel } from "@/lib/guide-links"
import { AffiliateAdTag, AffiliateAdWrap } from "@/components/affiliate-ad-tag"
import { GuideTableScroll } from "@/components/guides/guide-table-scroll"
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
        const anchor = (
          <a
            key={rel ? undefined : key}
            href={link[2]}
            {...(rel ? { target: "_blank", rel } : {})}
          >
            {link[1]}
          </a>
        )
        if (rel) {
          nodes.push(
            <AffiliateAdWrap key={key}>
              {anchor} <AffiliateAdTag />
            </AffiliateAdWrap>
          )
        } else {
          nodes.push(anchor)
        }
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
    <GuideTableScroll label="Formula 1 2027 ticket on-sale dates">
      <table className="guide-tracker guide-tracker-scroll" role="table">
        <thead>
          <tr role="row">
            {COLUMNS.map(column => (
              <th key={column} scope="col" role="columnheader">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.race} role="row">
              <td role="cell" data-label={COLUMNS[0]}>
                <span className="guide-tracker-value">{row.race}</span>
              </td>
              <td role="cell" data-label={COLUMNS[1]}>
                <span className="guide-tracker-value">
                  {renderInline(row.onSaleDate)}
                </span>
              </td>
              <td role="cell" data-label={COLUMNS[2]}>
                <span className="guide-tracker-value">{row.seller}</span>
              </td>
              <td role="cell" data-label={COLUMNS[3]}>
                <span className="guide-tracker-value">
                  {renderInline(row.status)}
                </span>
              </td>
              <td role="cell" data-label={COLUMNS[4]}>
                <span className="guide-tracker-value">
                  {renderInline(row.source)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </GuideTableScroll>
  )
}
