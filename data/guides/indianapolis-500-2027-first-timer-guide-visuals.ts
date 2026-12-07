/**
 * Facts behind the drawings in the Indianapolis 500 first-timer guide: the
 * buying timeline, the May calendar and the map key. The words around them
 * live in the guide file; tests check these against it.
 */

export const INDY_500_BUY_TIMELINE = [
  { date: "2026-10-28", label: "On sale" },
  { date: "2027-01-04", label: "Service fee waiver ends, prices rise" },
  { date: "2027-03-01", label: "Prices rise again" },
  { date: "2027-05-30", label: "Race day" }
] as const

export type Indy500MayEventKind =
  | "grand-prix"
  | "practice"
  | "qualifying"
  | "carb"
  | "legends"
  | "race"
  | "victory"

/** `price` is general admission as the guide prints it. */
export const INDY_500_MAY_EVENTS: Record<
  Indy500MayEventKind,
  { code: string; label: string; price: string }
> = {
  practice: { code: "P", label: "Practice", price: "US$25 a day" },
  qualifying: { code: "Q", label: "Qualifying", price: "US$30 a day" },
  carb: { code: "C", label: "Carb Day", price: "US$40" },
  legends: { code: "L", label: "Legends Day", price: "US$20" },
  race: { code: "500", label: "Race day", price: "US$55" },
  victory: { code: "V", label: "Victory Celebration", price: "US$400" },
  "grand-prix": {
    code: "GP",
    label: "Sonsio Grand Prix",
    price: "US$25 Friday, US$35 Saturday"
  }
}

/** Day of May 2027 to what runs that day. */
export const INDY_500_MAY_DAYS: Record<
  number,
  { kind: Indy500MayEventKind; label?: string }
> = {
  14: { kind: "grand-prix" },
  15: { kind: "grand-prix" },
  18: { kind: "practice" },
  19: { kind: "practice" },
  20: { kind: "practice" },
  21: { kind: "practice", label: "Fast Friday" },
  22: { kind: "qualifying" },
  23: { kind: "qualifying" },
  24: { kind: "practice" },
  28: { kind: "carb" },
  29: { kind: "legends" },
  30: { kind: "race" },
  31: { kind: "victory" }
}

/** Numbered as the pins on the speedway map. */
export const INDY_500_MAP_KEY = [
  {
    title: "Race-day shuttle: airport lot",
    detail:
      "Indianapolis International Airport (1904 S High School Road). Both lots open at 06:00 local time and cost US$20 a vehicle."
  },
  {
    title: "Race-day shuttle: downtown lot",
    detail:
      "Downtown (402 Kentucky Avenue). Both lots open at 06:00 local time and cost US$20 a vehicle."
  },
  {
    title: "Rideshare and taxi",
    detail:
      "On Race Day, drop-off and pick-up is at the corner of 10th and Polco Streets."
  }
] as const
