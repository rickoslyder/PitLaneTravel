import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import { httpsSourceUrl, type RaceFactsSession } from "@/lib/race-facts"

export function RaceSessionTable({
  sessions,
  caption
}: {
  sessions: readonly RaceFactsSession[]
  caption?: string
}) {
  if (sessions.length === 0) return null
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
            <caption className="sr-only">{caption ?? "Session times"}</caption>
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
                    data-session-status={cancelled ? "cancelled" : "scheduled"}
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
                        <a
                          href={source}
                          className="underline underline-offset-4"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Official source
                        </a>
                      ) : null}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
