import type { GuidePresentation } from "@/lib/guide-presentation"

const LONG_BEACH = "streets-of-long-beach"

/**
 * Acura Grand Prix of Long Beach 2027. Every figure is from the guide's own
 * copy: the organiser's ticket, schedule, map and parking pages, as cited there.
 */
export const longBeachGp2027Presentation: GuidePresentation = {
  hero: {
    kind: "venue",
    photo: {
      circuitSlug: LONG_BEACH,
      indycarSlot: "hero",
      alt: "IndyCars race along a Long Beach street, with a grandstand and palm trees behind"
    }
  },
  facts: [
    {
      label: "Dates",
      value: "April 16–18, 2027",
      note: "The IndyCar race is on Sunday, April 18",
      sources: ["runs April 16–18, 2027, on the downtown street circuit"]
    },
    {
      label: "3-day general admission",
      value: "US$154",
      note: "Unreserved seating Friday and Saturday; no seating Sunday",
      sources: ["General admission costs US$154 for three days"]
    },
    {
      label: "Weekend reserved seats",
      value: "US$184–US$232",
      note: "3-day admission with a reserved seat Saturday and Sunday",
      sources: ["weekend reserved seats cost US$184–US$232"]
    },
    {
      label: "Children",
      value: "12 and under free",
      note: "One junior per ticketed adult, on general admission",
      sources: [
        "one junior aged 12 or under goes free with each ticketed adult on general admission"
      ]
    },
    {
      label: "Without a car",
      value: "Metro A Line",
      note: "To Downtown Long Beach, a short walk from the circuit",
      sources: [
        "the Metro A Line to Downtown Long Beach, a short walk from the circuit"
      ]
    },
    {
      label: "Gates",
      value: "7:30 AM",
      note: "Friday to Sunday, Pacific Time, tentative",
      sources: ["Spectator gates open 7:30 AM"]
    }
  ],
  afterHeading: {
    "general-admission-grandstand-or-paddock-which-ticket-to-buy": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "Decide first whether you want a seat for the Sunday race. If yes, buy a reserved ticket; if you are happy to walk and stand, general admission costs less."
      }
    ],
    "long-beach-grand-prix-2027-weekend-schedule": [
      {
        type: "timeline",
        title: "The weekend, day by day",
        caption:
          "Pacific Time, from the organiser's 2027 weekend schedule, which is tentative and subject to change. Checked December 24, 2026.",
        stops: [
          {
            when: "Friday, April 16",
            what: "IndyCar practice 1",
            detail: "Spectator gates open 7:30 AM"
          },
          {
            when: "Saturday, April 17",
            what: "IndyCar qualifying and the IMSA SportsCar Grand Prix",
            detail: "Gates 7:30 AM"
          },
          {
            when: "Sunday, April 18",
            what: "The IndyCar race, round 5",
            detail: "2:45 PM–5:00 PM, tentative",
            highlight: true
          }
        ]
      }
    ],
    "what-to-bring": [
      {
        type: "checklist",
        title: "Not allowed in",
        groups: [
          {
            heading: "Not allowed",
            tone: "no",
            items: [
              "Alcohol, glass bottles and cans",
              "Ice chests larger than 14 inches",
              "Seat cushions larger than 11 x 14 inches",
              "Folding stadium seats, lawn furniture, large umbrellas, ladders and step stools",
              "Tripods (monopods are allowed), drones, bikes, scooters, e-bikes and wagons",
              "Pets, except service animals"
            ]
          }
        ]
      }
    ]
  }
}
