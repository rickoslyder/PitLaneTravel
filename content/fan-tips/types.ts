export const FAN_TIP_SLOT_IDS = [
  "getting-out",
  "queues",
  "what-you-can-bring",
  "heat-shade-weather",
  "seat-and-view",
  "what-people-paid",
  "fixed-or-got-worse"
] as const

export type FanTipSlotId = (typeof FAN_TIP_SLOT_IDS)[number]

export type FanTipSource = {
  label: string
  href: string
}

/** Plain text, or an external link, inside an authored status sentence. */
export type FanTipStatusPart =
  | string
  | {
      text: string
      href: string
    }

/**
 * Official source for a slot, shown as a linked source line under the
 * slot heading. Never part of the heading text.
 */
export type FanTipSlotSource = {
  /** Link text, for example "abudhabigp.com 2026 FAQ". */
  label: string
  /** Official page the slot was checked against. */
  href: string
  /** Optional sentence after the link, such as a checked date or a caveat. */
  detail?: string
}

export type FanTipSlot = {
  id: FanTipSlotId
  title: string
  /** Official source, shown under the slot title. */
  source?: FanTipSlotSource
  bullets: string[]
  /** Note that belongs to the slot, such as a rules-can-change line. */
  note?: string
}

type FanTipsBoxBase = {
  raceSlug: string
  heading: string
  /** ISO date the race was last checked on the official F1 calendar. */
  calendarVerifiedOn: string
  /** Optional line shown under the standard fan-report note. */
  reportsNote?: string
  leads: string[]
  slots: FanTipSlot[]
  footer: string
  sources: FanTipSource[]
}

/**
 * Composed status: "On the official F1 calendar as of <date>. <statusLine>".
 * The date is formatted at render time from `calendarVerifiedOn`.
 */
type FanTipsComposedStatus = {
  statusLine: string
  status?: undefined
}

/**
 * Full visible status, in order. Use this when the sentence is not the
 * composed "On the official F1 calendar as of <date>." line, or when the
 * date phrase must stay as written.
 */
type FanTipsAuthoredStatus = {
  status: readonly FanTipStatusPart[]
  statusLine?: undefined
}

export type FanTipsBox = FanTipsBoxBase &
  (FanTipsComposedStatus | FanTipsAuthoredStatus)

export function fanTipSlotHasContent(slot: FanTipSlot): boolean {
  return slot.bullets.some(bullet => bullet.trim().length > 0)
}

/** Empty slots are left out. A title, source, or note with no bullets is not a slot. */
export function visibleFanTipSlots(slots: readonly FanTipSlot[]): FanTipSlot[] {
  return slots.filter(fanTipSlotHasContent)
}
