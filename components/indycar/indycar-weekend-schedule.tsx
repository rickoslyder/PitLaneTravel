import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { INDYCAR_SECTION_IDS, hasItems, indyCarDate } from "./indycar-format"
import { IndyCarSection, SourceLink } from "./indycar-section"

/**
 * Weekend schedule as one card per day. Without session times the status line
 * stands alone, so the page never shows an empty timetable.
 */
export function IndyCarWeekendSchedule({ venue }: { venue: IndyCarVenue }) {
  const schedule = venue.weekendSchedule
  if (!schedule) return null
  const days = (hasItems(schedule.days) ? schedule.days : []).filter(
    day => day.items.length > 0
  )
  const status = schedule.scheduleStatusText?.trim() || null
  if (days.length === 0 && !status) return null

  return (
    <IndyCarSection id={INDYCAR_SECTION_IDS.schedule} title="Weekend schedule">
      {status ? (
        <p className="bg-muted/50 max-w-[70ch] rounded-lg border px-4 py-3 text-sm">
          {status}
        </p>
      ) : null}
      {days.length > 0 ? (
        <ul
          data-indycar-schedule=""
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {days.map(day => (
            <li
              key={day.date}
              className="bg-card min-w-0 rounded-lg border p-4"
            >
              <p className="font-semibold">{indyCarDate(day.date)}</p>
              {day.label ? (
                <p className="text-muted-foreground text-sm">{day.label}</p>
              ) : null}
              <ul className="mt-3 space-y-2">
                {day.items.map(item => (
                  <li
                    key={`${item.time ?? ""}-${item.text}`}
                    className="flex gap-3 text-sm"
                  >
                    {item.time ? (
                      <span className="w-20 shrink-0 font-medium tabular-nums">
                        {item.time}
                      </span>
                    ) : null}
                    <span className="min-w-0 break-words">{item.text}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : null}
      {schedule.sourceUrl ? <SourceLink href={schedule.sourceUrl} /> : null}
    </IndyCarSection>
  )
}
