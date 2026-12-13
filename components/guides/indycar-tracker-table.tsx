"use client"

/** The sortable table (768px and up) and the sortable cards below it. */

import { GuideTableScroll } from "@/components/guides/guide-table-scroll"
import { PendingNote, StatusChip } from "@/components/guides/indycar-status"
import { plainOfficialTicketHref } from "@/components/races/tickets/ticket-availability"
import type {
  IndycarTicketStatus,
  IndycarTrackerRow
} from "@/data/guides/indycar-2027-ticket-tracker"
import {
  INDYCAR_STATUS_LABELS,
  sortTrackerRows,
  trackerDateRange,
  trackerPriceCell,
  trackerRaceDay,
  trackerRaceDayLine,
  trackerShortDates,
  trackerStatusCounts,
  type TrackerSortDirection,
  type TrackerSortKey
} from "@/lib/indycar-tracker"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ExternalLink,
  Hourglass
} from "lucide-react"
import Link from "next/link"
import { useState } from "react"

const SORT_OPTIONS: ReadonlyArray<{ key: TrackerSortKey; label: string }> = [
  { key: "date", label: "Date" },
  { key: "price", label: "Lowest price" },
  { key: "status", label: "Status" },
  { key: "name", label: "Race name" }
]

export function TrackerPrice({ row }: { row: IndycarTrackerRow }) {
  const cell = trackerPriceCell(row)
  const raceDay = trackerRaceDayLine(row)
  const href = plainOfficialTicketHref(row.sellerUrl)
  return (
    <div className="icg-price">
      {cell.kind === "price" ? (
        <>
          <p>
            <span className="icg-amount">{cell.amount}</span>{" "}
            {cell.code ? (
              <span className="icg-code-iso">{cell.code}</span>
            ) : null}
          </p>
          {row.listingNote ? (
            <p className="icg-sub">({row.listingNote})</p>
          ) : null}
          {row.lowestBuys ? <p className="icg-sub">{row.lowestBuys}</p> : null}
        </>
      ) : null}
      {cell.kind === "sold_out" ? (
        <>
          {cell.amount ? (
            <p>
              <s>{cell.amount}</s>{" "}
              {cell.code ? (
                <span className="icg-code-iso">{cell.code}</span>
              ) : null}
            </p>
          ) : null}
          <p className="font-semibold">Sold out</p>
        </>
      ) : null}
      {cell.kind === "blank" ? (
        <div className="icg-pricepending" data-pending="">
          <p className="font-semibold">
            <Hourglass aria-hidden="true" className="size-4 shrink-0" />
            {cell.label}
          </p>
          {cell.note ? <p className="icg-sub">{cell.note}</p> : null}
        </div>
      ) : null}
      {raceDay ? <p className="icg-sub">{raceDay}</p> : null}
      {href ? (
        <a
          className="icg-ticketlink"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Official tickets for ${row.name} (opens in a new tab)`}
          data-official-ticket-store=""
        >
          Official tickets
          <ExternalLink aria-hidden="true" className="size-3.5" />
        </a>
      ) : null}
    </div>
  )
}

function Title({ row }: { row: IndycarTrackerRow }) {
  if (row.officialName) {
    return <p className="icg-sub">Official name: {row.officialName}</p>
  }
  return row.titleUnconfirmed ? (
    <p className="icg-sub">Title for 2027 not confirmed yet</p>
  ) : null
}

function Status({ row }: { row: IndycarTrackerRow }) {
  return (
    <>
      <StatusChip status={row.status} />
      {row.statusNote ? <p className="icg-sub">{row.statusNote}</p> : null}
    </>
  )
}

export function IndycarTrackerTable({
  rows
}: {
  rows: readonly IndycarTrackerRow[]
}) {
  const [filter, setFilter] = useState<IndycarTicketStatus | "all">("all")
  const [sort, setSort] = useState<{
    key: TrackerSortKey
    direction: TrackerSortDirection
  }>({ key: "date", direction: "ascending" })

  const visible = sortTrackerRows(
    rows.filter(row => filter === "all" || row.status === filter),
    sort.key,
    sort.direction
  )
  const filters = [
    { value: "all" as const, label: `All ${rows.length}` },
    ...trackerStatusCounts(rows).map(({ status }) => ({
      value: status,
      label: INDYCAR_STATUS_LABELS[status]
    }))
  ]

  const header = (key: TrackerSortKey, label: string) => {
    const active = sort.key === key
    const Icon = !active
      ? ArrowUpDown
      : sort.direction === "ascending"
        ? ArrowUp
        : ArrowDown
    return (
      <th scope="col" aria-sort={active ? sort.direction : "none"}>
        <button
          type="button"
          className="icg-sortbtn"
          onClick={() =>
            setSort({
              key,
              direction:
                active && sort.direction === "ascending"
                  ? "descending"
                  : "ascending"
            })
          }
        >
          {label}
          <Icon aria-hidden="true" className="size-3.5" />
        </button>
      </th>
    )
  }

  return (
    <>
      <div className="icg-filters" role="group" aria-label="Filter by status">
        {filters.map(option => (
          <button
            key={option.value}
            type="button"
            className="icg-filter"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {visible.length} of {rows.length} races
      </p>

      {visible.length === 0 ? (
        <PendingNote title="No races to show yet." />
      ) : null}

      <div className="icg-only-wide">
        <GuideTableScroll label="IndyCar 2027 ticket on-sale dates: All 18 races">
          <div className="icg-frame">
            <table className="icg-table icg-tracker">
              <caption className="sr-only">
                IndyCar 2027 races with dates, venues, ticket status and lowest
                published price. Column headers sort the table.
              </caption>
              <thead>
                <tr>
                  <th scope="col">#</th>
                  {header("name", "Race")}
                  {header("date", "Date")}
                  <th scope="col">Venue</th>
                  {header("status", "Status")}
                  {header("price", "Lowest price")}
                </tr>
              </thead>
              <tbody>
                {visible.map(row => (
                  <tr key={row.round} data-round={row.round}>
                    <td className="text-muted-foreground">{row.round}</td>
                    <th scope="row">
                      <Link
                        className="icg-racelink"
                        href={`/races/${row.raceSlug}`}
                      >
                        {row.name}
                      </Link>
                      <Title row={row} />
                    </th>
                    <td>
                      <p>{trackerDateRange(row)}</p>
                      <p className="icg-sub">
                        Race {trackerRaceDay(row.raceDay)}
                      </p>
                    </td>
                    <td>
                      <Link
                        className="icg-racelink icg-venuelink"
                        href={`/circuits/${row.circuitSlug}`}
                      >
                        {row.venue}
                      </Link>
                      <p className="icg-sub">{row.city}</p>
                    </td>
                    <td>
                      <Status row={row} />
                    </td>
                    <td>
                      <TrackerPrice row={row} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GuideTableScroll>
      </div>

      <div className="icg-only-narrow">
        <label className="icg-sortlabel">
          Sort by
          <select
            className="icg-select"
            value={sort.key}
            onChange={event =>
              setSort({
                key: event.target.value as TrackerSortKey,
                direction: "ascending"
              })
            }
          >
            {SORT_OPTIONS.map(option => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <ul className="icg-cards">
          {visible.map(row => (
            <li key={row.round} className="icg-card" data-round={row.round}>
              <div className="icg-cardtop">
                <p className="icg-eyebrow">{trackerShortDates(row)}</p>
                <StatusChip status={row.status} />
              </div>
              {row.statusNote ? (
                <p className="icg-sub">{row.statusNote}</p>
              ) : null}
              <h3 className="icg-cardtitle">
                <Link className="icg-racelink" href={`/races/${row.raceSlug}`}>
                  {row.name}
                </Link>
              </h3>
              <Title row={row} />
              <p className="icg-sub">
                {trackerDateRange(row)} · Race {trackerRaceDay(row.raceDay)}
              </p>
              <p className="icg-sub">
                <Link
                  className="icg-venuelink"
                  href={`/circuits/${row.circuitSlug}`}
                >
                  {row.venue}
                </Link>
                , {row.city}
              </p>
              <TrackerPrice row={row} />
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
