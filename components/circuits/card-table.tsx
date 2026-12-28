import { measured } from "@/components/units/measure"
import "@/styles/card-table.css"
import type { CircuitCardTable } from "@/lib/circuit-card-table"
import { withMiles } from "@/lib/format-distance"

/** A small timetable or fare table inside a travel card. */
export function CardTable({
  table,
  caption
}: {
  table: CircuitCardTable
  /** Names the table for screen readers. */
  caption: string
}) {
  return (
    <div
      role="group"
      aria-label={caption}
      tabIndex={0}
      className="card-table-wrap max-w-[70ch] overflow-x-auto rounded-md border"
    >
      <table className="card-table text-foreground w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b">
            {table.columns.map(column => (
              <th key={column} scope="col" className="px-2 py-1.5 align-top">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map(row => (
            <tr key={row.join("|")} className="border-b last:border-0">
              {row.map((cell, index) =>
                index === 0 ? (
                  <th
                    key={index}
                    scope="row"
                    data-column={table.columns[index]}
                    className="px-2 py-1.5 align-top font-medium"
                  >
                    {cell}
                  </th>
                ) : (
                  <td
                    key={index}
                    data-column={table.columns[index]}
                    className="px-2 py-1.5 align-top"
                  >
                    {measured(withMiles(cell))}
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
