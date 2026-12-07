/**
 * Roof and big-screen facts for a grandstand. The stored columns are yes or no
 * only, so a checked card override can also say "partly" or "not confirmed".
 */

export type RoofStatus = "yes" | "no" | "partly" | "unconfirmed"
export type ScreenStatus = "yes" | "no" | "unconfirmed"

export const NOT_CONFIRMED_LABEL = "Not confirmed"

/** The cover wording where the line has no "Cover" label beside it. */
export const ROOF_COVER_LABEL: Record<RoofStatus, string> = {
  yes: "Covered",
  no: "Uncovered",
  partly: "Partly covered",
  unconfirmed: "Roof not confirmed"
}

/** The comparison's "Covered" column. */
export const ROOF_CELL_LABEL: Record<RoofStatus, string> = {
  yes: "Yes",
  no: "No",
  partly: "Partly covered",
  unconfirmed: NOT_CONFIRMED_LABEL
}

/** The card's "Screen" fact. */
export const SCREEN_CARD_LABEL: Record<ScreenStatus, string> = {
  yes: "Big screen",
  no: "No big screen",
  unconfirmed: NOT_CONFIRMED_LABEL
}

/** The comparison's "Big screen" column. */
export const SCREEN_CELL_LABEL: Record<ScreenStatus, string> = {
  yes: "Yes",
  no: "No",
  unconfirmed: NOT_CONFIRMED_LABEL
}

export function roofStatus(stand: {
  covered: boolean
  roof?: RoofStatus
}): RoofStatus {
  return stand.roof ?? (stand.covered ? "yes" : "no")
}

export function screenStatus(stand: {
  hasBigScreen: boolean
  screen?: ScreenStatus
}): ScreenStatus {
  return stand.screen ?? (stand.hasBigScreen ? "yes" : "no")
}
