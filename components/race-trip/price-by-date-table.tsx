import { notAnnouncedYet } from "@/lib/dated-check"
import { AvailabilityChip, type Availability } from "./availability-chip"
import "@/styles/race-trip.css"

export interface PriceByDateRow {
  label: string
  /** "Sunday, June 6", as written. */
  dateText: string
  /** One cell per column. Null is a price nobody has published. */
  cells: readonly (string | null)[]
  status: Availability
}

/**
 * Tickets by race day. One row per day or package, one column per kind of
 * price, with a sale-state chip on each row. A cell with no published price
 * says so with the check date. Below 768px each row becomes a labelled card.
 */
export function PriceByDateTable({
  columns,
  rows,
  checkedOn,
  caption
}: {
  columns: readonly string[]
  rows: readonly PriceByDateRow[]
  checkedOn: string
  caption: string
}) {
  if (rows.length === 0) return null
  const head = "px-3 py-2 text-left text-xs font-semibold uppercase"
  const cell = "px-3 py-3 align-top"
  return (
    <div
      data-price-by-date=""
      className="bg-card min-w-0 overflow-hidden rounded-lg border"
    >
      <table role="table" className="rt-table w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead role="rowgroup" className="bg-muted text-muted-foreground">
          <tr role="row">
            {["Day", ...columns, "Status"].map(heading => (
              <th
                role="columnheader"
                key={heading}
                scope="col"
                className={head}
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map(row => (
            <tr role="row" key={row.label} className="border-t">
              <th
                role="rowheader"
                scope="row"
                className={`${cell} text-left font-semibold`}
              >
                <span className="block">{row.label}</span>
                <span className="text-muted-foreground block font-normal">
                  {row.dateText}
                </span>
              </th>
              {columns.map((column, index) => (
                <td
                  role="cell"
                  key={column}
                  data-l={column}
                  className={`${cell} min-w-0 break-words`}
                >
                  {row.cells[index] ?? (
                    <span className="text-muted-foreground">
                      {notAnnouncedYet(checkedOn)}
                    </span>
                  )}
                </td>
              ))}
              <td role="cell" data-l="Status" className={cell}>
                <AvailabilityChip availability={row.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
