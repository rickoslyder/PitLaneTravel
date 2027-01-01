import { loadPageScorecard } from "@/lib/page-quality"
import { latestDeltaKey } from "@/lib/page-quality-schema"
import type { PageScorecard } from "@/lib/page-quality-schema"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatUtcTimestamp } from "../coverage/_components/coverage-table"
import { PageQualityTable } from "./_components/page-quality-table"

function signed(value: number): string {
  return value > 0 ? `+${value}` : String(value)
}

function StatCard({
  title,
  value,
  detail
}: {
  title: string
  value: string
  detail?: string
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {detail ? (
          <p className="text-muted-foreground text-xs">{detail}</p>
        ) : null}
      </CardContent>
    </Card>
  )
}

function CountsTable({
  caption,
  rows
}: {
  caption: string
  rows: Array<{ name: string; rows: number; filled: number; thin: number }>
}) {
  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-muted/50">
          <tr className="text-left">
            <th scope="col" className="p-3">
              {caption}
            </th>
            <th scope="col" className="p-3 text-right">
              Pages
            </th>
            <th scope="col" className="p-3 text-right">
              Filled
            </th>
            <th scope="col" className="p-3 text-right">
              Thin
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.name} className="border-t">
              <td className="p-3 font-medium">{row.name}</td>
              <td className="p-3 text-right">{row.rows}</td>
              <td className="p-3 text-right">{row.filled}</td>
              <td className="p-3 text-right">{row.thin}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function prList(numbers: number[]): string {
  return numbers.map(n => `#${n}`).join(", ")
}

function Scorecard({ data }: { data: PageScorecard }) {
  const { totals } = data
  const deltaKey = latestDeltaKey(data.deltas)
  const delta = deltaKey ? data.deltas[deltaKey] : null
  const groups = Object.entries(data.by_group).map(([name, v]) => ({
    name,
    ...v
  }))
  const types = Object.entries(data.by_type).map(([name, v]) => ({
    name,
    ...v
  }))

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Filled"
          value={`${totals.filled} of ${totals.rows}`}
          detail={`${totals.filled_pct}% of tracked pages`}
        />
        <StatCard
          title="Thin"
          value={String(totals.thin)}
          detail={`${totals.in_progress} in progress, ${totals.thin_unchanged} unchanged`}
        />
        <StatCard
          title="Blocked / waiting"
          value={`${totals.blocked_on_open_pr} / ${totals.waiting_on_work}`}
          detail="Blocked on an open PR / waiting on work"
        />
        <StatCard
          title={delta ? `Change since ${deltaKey}` : "Change since last run"}
          value={delta ? `${signed(delta.filled_change)} filled` : "—"}
          detail={
            delta
              ? `${signed(delta.thin_change)} thin (${delta.filled_then} filled, ${delta.thin_then} thin then)`
              : "No earlier run recorded"
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="min-w-0 space-y-2">
          <h3 className="text-lg font-semibold">By group</h3>
          <CountsTable caption="Group" rows={groups} />
          <h3 className="pt-4 text-lg font-semibold">By page type</h3>
          <CountsTable caption="Type" rows={types} />
        </section>
        <section className="min-w-0 space-y-2">
          <h3 className="text-lg font-semibold">Thin reasons</h3>
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <caption className="sr-only">Thin reasons</caption>
              <thead className="bg-muted/50">
                <tr className="text-left">
                  <th scope="col" className="p-3">
                    Reason
                  </th>
                  <th scope="col" className="p-3 text-right">
                    Pages
                  </th>
                  <th scope="col" className="p-3 text-right">
                    Primary
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.thin_reasons.map(reason => (
                  <tr key={reason.code} className="border-t">
                    <td className="p-3">{reason.label}</td>
                    <td className="p-3 text-right">{reason.pages}</td>
                    <td className="p-3 text-right">{reason.primary_pages}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="min-w-0 space-y-2">
        <h3 className="text-lg font-semibold">Blocked</h3>
        <div
          className="overflow-x-auto rounded-md border"
          role="region"
          aria-label="Blocked work"
          tabIndex={0}
        >
          <table className="w-full min-w-[48rem] text-sm">
            <caption className="sr-only">Blocked work</caption>
            <thead className="bg-muted/50">
              <tr className="text-left">
                <th scope="col" className="p-3">
                  Work
                </th>
                <th scope="col" className="p-3 text-right">
                  Pages
                </th>
                <th scope="col" className="p-3">
                  Waiting on
                </th>
                <th scope="col" className="p-3">
                  Unblocks
                </th>
              </tr>
            </thead>
            <tbody>
              {data.blocked.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="text-muted-foreground p-4 text-center"
                  >
                    Nothing is blocked
                  </td>
                </tr>
              ) : (
                data.blocked.map(item => (
                  <tr key={item.label} className="border-t align-top">
                    <td className="p-3 font-medium">{item.label}</td>
                    <td className="p-3 text-right">{item.pages}</td>
                    <td className="p-3">
                      {item.waiting_on}
                      {item.prs.length > 0 ? (
                        <div className="text-muted-foreground text-xs">
                          {item.prs
                            .map(
                              pr =>
                                `#${pr.number} ${pr.state.toLowerCase()}${pr.draft ? " (draft)" : ""}`
                            )
                            .join(", ")}
                        </div>
                      ) : null}
                    </td>
                    <td className="p-3">{item.unblocks}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="min-w-0 space-y-2">
        <h3 className="text-lg font-semibold">Next 10 pages to fill</h3>
        <div
          className="overflow-x-auto rounded-md border"
          role="region"
          aria-label="Next pages to fill"
          tabIndex={0}
        >
          <table className="w-full min-w-[48rem] text-sm">
            <caption className="sr-only">Next 10 pages to fill</caption>
            <thead className="bg-muted/50">
              <tr className="text-left">
                <th scope="col" className="p-3">
                  Page
                </th>
                <th scope="col" className="p-3">
                  Severity
                </th>
                <th scope="col" className="p-3">
                  Type
                </th>
                <th scope="col" className="p-3">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {data.next10.map(item => (
                <tr key={item.label} className="border-t align-top">
                  <td className="p-3 font-mono text-xs">{item.label}</td>
                  <td className="p-3">{item.severity}</td>
                  <td className="p-3">{item.type}</td>
                  <td className="p-3">
                    {item.action}
                    {item.blocked_on_prs.length > 0 ? (
                      <div className="text-muted-foreground text-xs">
                        Waiting on {prList(item.blocked_on_prs)}
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="text-lg font-semibold">Other counts</h3>
        <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <li>
            Known issues open{" "}
            {data.known_issues.filter(issue => issue.open).length}
          </li>
          <li>No track map {data.no_track_map}</li>
          <li>
            Untracked pages {data.untracked.total} ({data.untracked.thin} thin)
          </li>
          <li>Wording watch {data.wording_watch}</li>
        </ul>
      </section>

      <section className="min-w-0 space-y-2">
        <h3 className="text-lg font-semibold">All tracked pages</h3>
        <PageQualityTable rows={data.pages} />
      </section>
    </>
  )
}

export default function PageQualityPage() {
  const result = loadPageScorecard()

  return (
    <div className="min-w-0 space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Page Quality</h2>
        <p className="text-muted-foreground">
          Scorecard for every tracked public page, as recorded in the latest
          committed run.
        </p>
        {result.isSuccess ? (
          <p className="mt-2 text-base font-semibold">
            Last updated{" "}
            <time dateTime={result.data.generated_at}>
              {formatUtcTimestamp(result.data.generated_at)}
            </time>
          </p>
        ) : null}
      </div>

      {!result.isSuccess ? (
        <div className="text-muted-foreground rounded-md border p-4 text-center">
          Failed to load the page scorecard
        </div>
      ) : (
        <Scorecard data={result.data} />
      )}
    </div>
  )
}
