import type { GuidePresentation } from "@/lib/guide-presentation"

const MONACO = "circuit-de-monaco"

/**
 * Monaco Grand Prix 2027. Every figure is from the guide's own copy: the
 * organiser's ticketing, programme, price and travel pages, and Formula 1's
 * weekend schedule, as cited there.
 */
export const monacoGp2027Presentation: GuidePresentation = {
  hero: {
    kind: "venue",
    photo: {
      circuitSlug: MONACO,
      alt: "Monte Carlo harbour packed with yachts, with the old town on the hill behind and a pool terrace in the foreground"
    },
    caption: "Monte Carlo harbour, beside the streets of the Circuit de Monaco."
  },
  facts: [
    {
      label: "Dates",
      value: "June 3–6, 2027",
      note: "The Grand Prix is on Sunday, June 6",
      sources: ["runs June 3–6, 2027, and for the first time it is a Sprint weekend"]
    },
    {
      label: "Thursday grandstand",
      value: "€40",
      note: "Any grandstand; support-series practice only",
      sources: ["€40 for any grandstand on Thursday"]
    },
    {
      label: "Sunday grandstand",
      value: "€800–€1,150",
      note: "Official full price per person",
      sources: ["€800–€1,150 for a Sunday seat"]
    },
    {
      label: "Saturday",
      value: "Sprint 12:00",
      note: "Grand Prix qualifying follows at 16:00",
      sources: ["the Sprint starts at 12:00 on Saturday, June 5, Grand Prix qualifying follows at 16:00"]
    },
    {
      label: "Rocher standing",
      value: "€50–€200",
      note: "Friday to Sunday only",
      sources: ["Rocher standing at €200 on Sunday"]
    },
    {
      label: "By train",
      value: "About 30 minutes",
      note: "From Nice and from Ventimiglia; 11 minutes from Menton",
      sources: [
        "about 30 minutes from Nice and from Ventimiglia, with trains every 15 minutes, and 11 minutes from Menton"
      ]
    }
  ],
  afterHeading: {
    "which-day-to-go-now-that-monaco-has-a-sprint": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "Thursday is the cheapest seat, Friday has Sprint Qualifying, Saturday has the Sprint at 12:00 and qualifying at 16:00, and Sunday has the Grand Prix at 15:00."
      }
    ],
    "monaco-grand-prix-2027-weekend-schedule": [
      {
        type: "timeline",
        title: "The weekend, day by day",
        caption:
          "Local time, from the organiser's 2027 programme, which is subject to change. Checked December 28, 2026.",
        stops: [
          {
            when: "Thursday, June 3",
            what: "Support-series free practice",
            detail: "No Formula 1 session; any grandstand €40"
          },
          {
            when: "Friday, June 4",
            what: "Formula 1 practice 1 and Sprint Qualifying",
            detail: "12:30–13:30 and 16:30–17:14"
          },
          {
            when: "Saturday, June 5",
            what: "Sprint at 12:00 and Grand Prix qualifying at 16:00"
          },
          {
            when: "Sunday, June 6",
            what: "The Monaco Grand Prix",
            detail: "15:00, 78 laps or 120 minutes maximum",
            highlight: true
          }
        ]
      }
    ],
    "what-to-bring": [
      {
        type: "checklist",
        title: "Not allowed in the grandstands",
        groups: [
          {
            heading: "Not allowed",
            tone: "no",
            items: [
              "Glass bottles and cans",
              "Pets",
              "Bulky items such as suitcases, pushchairs, bikes, scooters, helmets and camera tripods",
              "Weapons and blades"
            ]
          }
        ]
      }
    ]
  }
}
