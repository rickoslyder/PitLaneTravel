import { Flag } from "lucide-react"
import type { IndyCarScheduleDay } from "@/content/indycar-venues/types"
import { splitAttendanceDays } from "@/lib/race-weekend-days"
import { cn } from "@/lib/utils"
import { indyCarDate } from "./indycar-format"

export const INDYCAR_TIMES_PENDING = "2027 times not published yet"

/**
 * The schedule as one card per day, with the race days marked. The dates are
 * shown as the venue writes them, or formatted from `date`.
 */
export function IndyCarScheduleDays({
  days,
  raceDays
}: {
  days: readonly IndyCarScheduleDay[]
  raceDays?: readonly string[] | null
}) {
  if (days.length === 0) return null
  const { attendance, split } = splitAttendanceDays(days, raceDays)
  if (!split) return <DayCards days={days} raceDays={raceDays} />
  return (
    <div className="space-y-4" data-indycar-schedule-split="">
      <DayCards days={attendance} raceDays={raceDays} />
      <details className="rg-more" data-indycar-whole-month="">
        <summary>The whole month: {days.length} dates</summary>
        <div className="pt-3">
          <DayCards days={days} raceDays={raceDays} />
        </div>
      </details>
    </div>
  )
}

function DayCards({
  days,
  raceDays
}: {
  days: readonly IndyCarScheduleDay[]
  raceDays?: readonly string[] | null
}) {
  return (
    <ul
      data-indycar-schedule=""
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      {days.map(day => {
        const raceDay = raceDays?.includes(day.date) ?? false
        return (
          <li
            key={day.date}
            className={cn(
              "bg-card min-w-0 rounded-lg border p-4",
              raceDay && "border-brand bg-brand-tint"
            )}
          >
            {raceDay ? (
              <p className="text-brand-text flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide">
                <Flag aria-hidden="true" className="size-3.5" />
                Race day
              </p>
            ) : null}
            <p className="font-semibold">
              {day.dateText?.trim() || indyCarDate(day.date)}
            </p>
            {day.label ? (
              <p className="text-muted-foreground text-sm">{day.label}</p>
            ) : null}
            {day.items.length > 0 ? (
              <ul className="mt-2 space-y-2">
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
            ) : (
              <p className="text-muted-foreground mt-2 text-sm">
                {INDYCAR_TIMES_PENDING}
              </p>
            )}
          </li>
        )
      })}
    </ul>
  )
}
