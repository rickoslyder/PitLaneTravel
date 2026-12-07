import type { IndyCarScheduleDay } from "@/content/indycar-venues/types"
import { indyCarDate } from "./indycar-format"

/**
 * The schedule as one card per day. The dates are shown as the venue writes
 * them, or formatted from `date`.
 */
export function IndyCarScheduleDays({
  days
}: {
  days: readonly IndyCarScheduleDay[]
}) {
  const shown = days.filter(day => day.items.length > 0)
  if (shown.length === 0) return null
  return (
    <ul
      data-indycar-schedule=""
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
    >
      {shown.map(day => (
        <li key={day.date} className="bg-card min-w-0 rounded-lg border p-4">
          <p className="font-semibold">
            {day.dateText?.trim() || indyCarDate(day.date)}
          </p>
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
  )
}
