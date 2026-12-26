import Link from "next/link"
import {
  formatIsoCalendarDay,
  formatRaceCalendarDate,
  isSingleDayRange,
  type RaceDateInput
} from "@/lib/race-datetime"
import { httpsSourceUrl, type RaceFactsSession } from "@/lib/race-facts"
import { groupSessionsByDay } from "@/lib/race-weekend-days"

export interface OtherRaceOfWeekend {
  href: string
  name: string
}

const RACE_NAME = /^(race|main race|grand prix|feature race|sprint race \d?)$/i

/**
 * A session note that says another day's times are still to come, such as
 * "Thursday and Friday session times have not been published yet."
 */
export function noteSaysOtherDaysPending(
  note: string | null | undefined
): boolean {
  if (!note) return false
  return /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|other days|earlier days|remaining days|rest of the weekend)\b[^.]*\b(not (yet )?been published|not (yet )?published|unpublished|to be confirmed|to be announced|still to come|not announced|tbc|tba)\b/i.test(
    note
  )
}

function checkedLabel(checkedOn: string | null | undefined): string {
  const value = checkedOn?.trim()
  if (!value) return ""
  const date = formatIsoCalendarDay(value)
  return date ? ` · checked ${date}` : ""
}

/**
 * The weekend as a timeline of days, from the sessions the site holds. Each
 * session keeps its local time, its official source and a cancelled mark.
 * It says nothing about a day without sessions.
 */
export function RaceWeekendTimeline({
  sessions,
  note = null,
  otherRace = null,
  weekendStart = null,
  weekendEnd = null,
  timeZoneId = null,
  doubleHeader = null,
  circuitName = null
}: {
  sessions: readonly RaceFactsSession[]
  /** Wording for a race whose official source has not published session times. */
  note?: string | null
  otherRace?: OtherRaceOfWeekend | null
  /** The event's own first and last day, as stored on the race. */
  weekendStart?: RaceDateInput
  weekendEnd?: RaceDateInput
  timeZoneId?: string | null
  doubleHeader?: { part: number; of: number } | null
  circuitName?: string | null
}) {
  const days = groupSessionsByDay(sessions)
  const noteText = note?.trim()
  if (days.length === 0 && !otherRace && !noteText) return null
  // Only call it a one-day event when the event's own date range is a single
  // day and nothing says other days are still to come. The number of days
  // that have sessions listed says nothing about it: a timeline can list one
  // day of a three-day weekend, such as the second half of a double-header.
  // A race with no known start and end is left without the note.
  const oneDay =
    days.length === 1 &&
    isSingleDayRange(weekendStart, weekendEnd, timeZoneId) &&
    !noteSaysOtherDaysPending(noteText)
  return (
    <div className="space-y-4" data-race-weekend-timeline="">
      {doubleHeader ? (
        <p className="rg-small" data-double-header="">
          Race {doubleHeader.part} of {doubleHeader.of}
          {circuitName ? ` at ${circuitName}` : ""}.
        </p>
      ) : null}
      {days.length > 0 ? (
        <ol
          className="rg-timeline"
          style={{ ["--rg-days" as string]: String(Math.min(days.length, 4)) }}
        >
          {days.map(day => {
            const zone = day.sessions[0].tz
            const isRaceDay = day.sessions.some(session =>
              RACE_NAME.test(session.name.trim())
            )
            return (
              <li key={day.date} data-race={isRaceDay ? "" : undefined}>
                <span className="rg-knob" aria-hidden="true" />
                <p className="rg-day">
                  {formatRaceCalendarDate(
                    day.sessions[0].start_utc,
                    { weekday: "short", month: "short", day: "numeric" },
                    zone
                  )}
                  {isRaceDay ? " · Race day" : ""}
                </p>
                {day.sessions.map(session => {
                  const source = httpsSourceUrl(session.source_url)
                  const cancelled = session.status === "cancelled"
                  return (
                    <p
                      key={`${session.name}:${session.start_utc}`}
                      data-session-status={
                        cancelled ? "cancelled" : "scheduled"
                      }
                    >
                      <strong className="tabular-nums">
                        {formatRaceCalendarDate(
                          session.start_utc,
                          {
                            hour: "numeric",
                            minute: "2-digit",
                            timeZoneName: "short"
                          },
                          session.tz
                        )}
                      </strong>{" "}
                      {session.name}
                      {cancelled ? " (cancelled)" : ""}
                      {source ? (
                        <>
                          {" "}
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
                        </>
                      ) : null}
                    </p>
                  )
                })}
              </li>
            )
          })}
        </ol>
      ) : null}
      {oneDay && days.length > 0 ? (
        <p className="rg-small" data-single-day="">
          This is a one-day event. Plan to arrive the day before and leave the
          day after.
        </p>
      ) : null}
      {noteText ? <p className="rg-small">{noteText}</p> : null}
      {otherRace ? (
        <p className="rg-small" data-other-race="">
          Also this weekend:{" "}
          <Link href={otherRace.href} className="underline underline-offset-4">
            {otherRace.name}
          </Link>
          .
        </p>
      ) : null}
    </div>
  )
}
