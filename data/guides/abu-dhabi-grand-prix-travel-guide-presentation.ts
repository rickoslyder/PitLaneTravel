import type { GuidePresentation } from "@/lib/guide-presentation"

/**
 * Abu Dhabi Grand Prix 2027. Every fact is from the guide's own copy: the
 * Formula 1 race pages, F1 Tickets and the promoter's pages, as cited there.
 *
 * The hero is the circuit hub's photograph of Yas Marina Circuit's empty
 * start and finish straight, credited as it is on the hub.
 */
export const abuDhabiGrandPrix2027Presentation: GuidePresentation = {
  hero: {
    kind: "venue",
    photo: {
      circuitSlug: "yas-marina-circuit",
      alt: "The empty start/finish straight and pit building at Yas Marina Circuit, with the start lights overhead and the Yas Marina hotel tower behind."
    }
  },
  facts: [
    {
      label: "Dates",
      value: "December 10–12, 2027",
      note: "Abu Dhabi's first Sprint weekend",
      sources: [
        "The 2027 Abu Dhabi Grand Prix is on December 10–12, 2027, at Yas Marina Circuit, and it will be Abu Dhabi's first Sprint weekend"
      ]
    },
    {
      label: "Circuit",
      value: "Yas Marina Circuit, Yas Island",
      note: "Local time is UTC+4, the same as UK time in December",
      sources: [
        "Friday, December 10 – Sunday, December 12, Yas Marina Circuit, Yas Island",
        "Local time is UTC+4 (Gulf Standard Time, no daylight saving), and the UK is on GMT in December, so UK time is the same as UTC"
      ]
    },
    {
      label: "Race",
      value: "17:00 local time, Sunday, December 12",
      note: "13:00 in the UK",
      sources: [
        "with the race starting at 17:00 local time on Sunday, December 12 (checked December 15, 2026)",
        "Formula 1 lists the race at 17:00 local time (13:00 in the UK) on Sunday, December 12, 2027"
      ]
    },
    {
      label: "Weekend",
      value: "Sprint weekend",
      note: "Practice 1 opens at 13:30 on Friday, December 10",
      sources: [
        "Sprint weekend.",
        "Practice 1 opening the weekend at 13:30 local time on Friday, December 10"
      ]
    },
    {
      label: "2027 tickets",
      value: "General admission waitlist",
      note: "2027 prices haven't been published yet",
      sources: [
        "general admission tickets are on a waitlist on the official F1 ticket store",
        "2027 prices haven't been published yet"
      ]
    },
    {
      label: "Where to stay",
      value: "Yas Island, Downtown Abu Dhabi or Dubai",
      note: "Stay on the island if you can afford it and find a room",
      sources: [
        "Where to stay: Yas Island vs downtown Abu Dhabi vs Dubai",
        "Stay on the island if you can afford it and find a room."
      ]
    }
  ]
}
