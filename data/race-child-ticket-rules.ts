/**
 * Children's ticket rules for races whose seller has not published them yet,
 * taken from a sourced guide. Keep the rule's year in the sentence so it is
 * not read as this season's rule.
 */

export type RaceChildTicketRule = {
  text: string
  guideHref: string
  guideLabel: string
}

const ABU_DHABI_WITH_KIDS = {
  guideHref: "/guides/abu-dhabi-grand-prix-travel-guide/with-kids",
  guideLabel: "Abu Dhabi GP with kids: tickets, ages and ear protection"
}

// Source: content/race-hub-subpages/with-kids.ts (organiser FAQ and 2026
// grandstand pages).
export const RACE_CHILD_TICKET_RULES: Record<string, RaceChildTicketRule> = {
  "abu-dhabi-grand-prix-2027-f1-2027": {
    text: "2027 rules are not published yet. In 2026, under-3s went free, and everyone aged 3 and over needed a ticket. The organiser highly recommended headphones for children.",
    ...ABU_DHABI_WITH_KIDS
  }
}
