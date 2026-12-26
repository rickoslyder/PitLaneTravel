import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { seriesSessionSource } from "@/data/race-session-sources"
import {
  formatIsoCalendarDay,
  formatRaceCalendarDate
} from "@/lib/race-datetime"
import { httpsSourceUrl, type RaceFactsSession } from "@/lib/race-facts"

function checkedLabel(checkedOn: string | null | undefined): string {
  const value = checkedOn?.trim()
  if (!value) return ""
  const date = formatIsoCalendarDay(value)
  return date ? ` · checked ${date}` : ""
}

export function RaceSessionTable({
  sessions,
  caption,
  note,
  seriesSlug
}: {
  sessions: readonly RaceFactsSession[]
  caption?: string
  /** Wording for a race whose official source has not published session times. */
  note?: string | null
  seriesSlug?: string | null
}) {
  if (sessions.length > 0) {
    return (
      <Card className="shadow-none">
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-lg font-semibold tracking-tight">
            {caption ?? "Session times"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 pb-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                {caption ?? "Session times"}
              </caption>
              <thead>
                <tr className="text-muted-foreground border-b">
                  <th scope="col" className="px-4 py-2 font-medium">
                    Session
                  </th>
                  <th scope="col" className="px-4 py-2 font-medium">
                    Local time
                  </th>
                  <th scope="col" className="px-4 py-2 font-medium">
                    Source
                  </th>
                </tr>
              </thead>
              <tbody>
                {sessions.map(session => {
                  const source = httpsSourceUrl(session.source_url)
                  const cancelled = session.status === "cancelled"
                  const time = formatRaceCalendarDate(
                    session.start_utc,
                    {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                      timeZoneName: "short"
                    },
                    session.tz
                  )
                  return (
                    <tr
                      key={`${session.name}:${session.start_utc}`}
                      data-session-status={
                        cancelled ? "cancelled" : "scheduled"
                      }
                      className="border-b last:border-0"
                    >
                      <td className="px-4 py-2 font-medium">
                        {session.name}
                        {cancelled ? (
                          <span className="text-muted-foreground ml-2 text-xs font-semibold uppercase tracking-wide">
                            Cancelled
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-2">{time}</td>
                      <td className="px-4 py-2">
                        {source ? (
                          <span>
                            <a
                              href={source}
                              className="underline underline-offset-4"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Official source
                            </a>
                            <span className="text-muted-foreground">
                              {checkedLabel(session.checked_on)}
                            </span>
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {note?.trim() ? (
            <p className="text-muted-foreground px-4 py-2 text-sm">
              {note.trim()}
            </p>
          ) : null}
        </CardContent>
      </Card>
    )
  }

  const noteText = note?.trim()
  if (noteText) {
    return (
      <Card className="shadow-none">
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-lg font-semibold tracking-tight">
            {caption ?? "Session times"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-2">
          <p className="text-muted-foreground text-sm">{noteText}</p>
        </CardContent>
      </Card>
    )
  }

  const source = seriesSessionSource(seriesSlug)
  if (source) {
    return (
      <Card className="shadow-none">
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-lg font-semibold tracking-tight">
            {caption ?? "Session times"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-2">
          <p className="text-muted-foreground text-sm">
            Session times not announced yet (checked{" "}
            {formatIsoCalendarDay(source.checkedOn)}). They will be listed on
            the{" "}
            <a
              href={source.calendarUrl}
              className="underline underline-offset-4"
              target="_blank"
              rel="noopener noreferrer"
            >
              {source.name} calendar
            </a>
            .
          </p>
        </CardContent>
      </Card>
    )
  }

  return null
}
