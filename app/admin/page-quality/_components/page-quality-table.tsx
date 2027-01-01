"use client"

import { useMemo, useState } from "react"
import type {
  PageScorecardRow,
  PageQualityStatus
} from "@/lib/page-quality-schema"

const STATUS_LABELS: Record<PageQualityStatus, string> = {
  FILLED: "Filled",
  IN_PROGRESS: "In progress",
  THIN: "Thin"
}

const SELECT_CLASS =
  "border-input bg-background h-9 rounded-md border px-3 text-sm"

export function formatReason(code: string): string {
  return code.replaceAll("_", " ")
}

export function filterPageRows(
  rows: PageScorecardRow[],
  filters: {
    query: string
    group: string
    type: string
    severity: string
    status: string
  }
): PageScorecardRow[] {
  const query = filters.query.trim().toLowerCase()
  return rows.filter(row => {
    const [label, group, type, severity, status, reasons] = row
    if (filters.group && group !== filters.group) return false
    if (filters.type && type !== filters.type) return false
    if (filters.severity && severity !== filters.severity) return false
    if (filters.status && status !== filters.status) return false
    if (!query) return true
    return (
      label.toLowerCase().includes(query) ||
      reasons.some(reason => formatReason(reason).includes(query))
    )
  })
}

function options(rows: PageScorecardRow[], index: 1 | 2 | 3): string[] {
  return Array.from(new Set(rows.map(row => row[index]))).sort()
}

export function PageQualityTable({ rows }: { rows: PageScorecardRow[] }) {
  const [query, setQuery] = useState("")
  const [group, setGroup] = useState("")
  const [type, setType] = useState("")
  const [severity, setSeverity] = useState("")
  const [status, setStatus] = useState("")

  const groups = useMemo(() => options(rows, 1), [rows])
  const types = useMemo(() => options(rows, 2), [rows])
  const severities = useMemo(() => options(rows, 3), [rows])
  const visible = useMemo(
    () => filterPageRows(rows, { query, group, type, severity, status }),
    [rows, query, group, type, severity, status]
  )

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground">Search</span>
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Path or reason"
            className="border-input bg-background h-9 w-64 rounded-md border px-3 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground">Status</span>
          <select
            value={status}
            onChange={event => setStatus(event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">All</option>
            {(Object.keys(STATUS_LABELS) as PageQualityStatus[]).map(value => (
              <option key={value} value={value}>
                {STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground">Group</span>
          <select
            value={group}
            onChange={event => setGroup(event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">All</option>
            {groups.map(value => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground">Type</span>
          <select
            value={type}
            onChange={event => setType(event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">All</option>
            {types.map(value => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground">Severity</span>
          <select
            value={severity}
            onChange={event => setSeverity(event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">All</option>
            {severities.map(value => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="text-muted-foreground text-sm" aria-live="polite">
        Showing {visible.length} of {rows.length} pages
      </p>

      <div
        className="overflow-x-auto rounded-md border"
        role="region"
        aria-label="Tracked pages"
        tabIndex={0}
      >
        <table className="w-full min-w-[56rem] text-sm">
          <caption className="sr-only">Every tracked page</caption>
          <thead className="bg-muted/50">
            <tr className="text-left">
              <th scope="col" className="p-3">
                Page
              </th>
              <th scope="col" className="p-3">
                Group / type
              </th>
              <th scope="col" className="p-3">
                Severity
              </th>
              <th scope="col" className="p-3">
                Status
              </th>
              <th scope="col" className="p-3">
                Reasons
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="text-muted-foreground p-4 text-center"
                >
                  No pages match these filters
                </td>
              </tr>
            ) : (
              visible.map(row => {
                const [label, rowGroup, rowType, rowSeverity, rowStatus] = row
                const reasons = row[5]
                const blockedPrs = row[8]
                return (
                  <tr key={label} className="border-t align-top">
                    <td className="p-3 font-mono text-xs">{label}</td>
                    <td className="p-3">
                      {rowGroup}
                      <span className="text-muted-foreground text-xs">
                        {" "}
                        / {rowType}
                      </span>
                    </td>
                    <td className="p-3">{rowSeverity}</td>
                    <td className="p-3">
                      {STATUS_LABELS[rowStatus]}
                      {blockedPrs.length > 0 ? (
                        <div className="text-muted-foreground text-xs">
                          Waiting on {blockedPrs.map(n => `#${n}`).join(", ")}
                        </div>
                      ) : null}
                    </td>
                    <td className="p-3">
                      {reasons.length > 0
                        ? reasons.map(formatReason).join(", ")
                        : "—"}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
