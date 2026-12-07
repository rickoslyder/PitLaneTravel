import type { IndyCarAtAGlance } from "@/content/indycar-venues/types"
import { cn } from "@/lib/utils"
import { IndyCarText } from "./indycar-text"
import { SourceLink, sourceHost } from "./indycar-section"

/**
 * The at-a-glance strip: one tile per row, two to a row on a phone. A long
 * row takes the full width. `showSources` lists the page behind each fact
 * that names one.
 */
export function IndyCarAtAGlance({
  atAGlance,
  showSources = false
}: {
  atAGlance: IndyCarAtAGlance
  showSources?: boolean
}) {
  const rows = atAGlance.rows.filter(
    row =>
      row.label.trim() &&
      (typeof row.text === "string" ? row.text.trim() : row.text.length > 0)
  )
  if (rows.length === 0) return null
  const sourced = rows.filter(row => row.sourceUrl)

  return (
    <div className="min-w-0 space-y-3">
      <dl
        data-indycar-at-a-glance=""
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3"
      >
        {rows.map(row => (
          <div
            key={row.label}
            data-fact={row.label}
            className={cn(
              "bg-card min-w-0 rounded-lg border p-3",
              row.wide && "col-span-2"
            )}
          >
            <dt className="text-muted-foreground text-xs font-medium">
              {row.label}
            </dt>
            <dd className="mt-1 break-words font-semibold">
              <IndyCarText text={row.text} />
            </dd>
          </div>
        ))}
      </dl>
      {atAGlance.note ? (
        <p className="max-w-[70ch] break-words">
          <IndyCarText text={atAGlance.note} />
        </p>
      ) : null}
      {showSources && sourced.length > 0 ? (
        <details>
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">
            Where these facts come from
          </summary>
          <ul className="space-y-1 pb-2">
            {sourced.map(row => (
              <li key={row.label} className="min-w-0 break-words text-sm">
                <span className="text-muted-foreground">{row.label}: </span>
                <SourceLink
                  href={row.sourceUrl as string}
                  label={sourceHost(row.sourceUrl as string)}
                />
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  )
}
