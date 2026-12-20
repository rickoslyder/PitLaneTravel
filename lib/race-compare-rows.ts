/** How many races the compare tool holds at once. */
export const COMPARE_MAX = 3

/** The facts the compare tool shows for each race, in table order. */
export const COMPARE_ROW_LABELS = [
  "Series",
  "Date",
  "Circuit",
  "Location",
  "Round",
  "Sprint weekend",
  "Status"
] as const

export type CompareRowLabel = (typeof COMPARE_ROW_LABELS)[number]
