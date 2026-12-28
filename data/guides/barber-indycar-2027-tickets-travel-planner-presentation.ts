import type { GuidePresentation } from "@/lib/guide-presentation"

const BARBER = "barber-motorsports-park"

/**
 * Barber IndyCar 2027. Every figure is from the guide's own copy: the
 * organiser's ticket store, ticket types, parking, fan information and event
 * map pages, as cited there.
 */
export const barberIndycar2027Presentation: GuidePresentation = {
  hero: {
    kind: "venue",
    photo: {
      circuitSlug: BARBER,
      indycarSlot: "hero",
      alt: "Aerial view of Barber Motorsports Park, with the museum building, car park and road course in forest"
    }
  },
  facts: [
    {
      label: "Dates",
      value: "April 2–4, 2027",
      note: "The IndyCar race is on Sunday, April 4",
      sources: ["runs April 2–4, 2027"]
    },
    {
      label: "General admission",
      value: "From US$34",
      note: "Friday US$34, Saturday US$62.33, Sunday US$73.67, including fees",
      sources: [
        "General admission costs US$34 for Friday, US$62.33 for Saturday and US$73.67 for Sunday"
      ]
    },
    {
      label: "Holiday Package",
      value: "US$136",
      note: "All three days, including fees; prices increase on January 1",
      sources: ["or US$136 for all three days with the Holiday Package"]
    },
    {
      label: "Children",
      value: "15 and under free",
      note: "With general admission",
      sources: ["children 15 and under get in free"]
    },
    {
      label: "Parking",
      value: "Free on-site pass",
      note: "One per ticket order, reserved at checkout",
      sources: ["each ticket order includes one free on-site parking pass"]
    },
    {
      label: "Gates",
      value: "8:00 AM CT",
      note: "Each day; close 1 hour after the last race of the day",
      sources: ["Gates open at 8:00 AM CT each day"]
    }
  ],
  afterHeading: {
    "barber-indycar-2027-tickets-and-prices": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "Going all three days? The Holiday Package at US$136 costs less than three single days at US$170. Buying before January 1, 2027 avoids the announced price rise."
      }
    ],
    "which-day-to-go": [
      {
        type: "timeline",
        title: "The weekend, day by day",
        caption:
          "Central Time. The 2027 session-by-session timetable is not listed yet. Checked December 28, 2026.",
        stops: [
          {
            when: "Friday, April 2",
            what: "The cheapest day, with the Indy 5K on the track",
            detail: "General admission US$34; gates open 8:00 AM CT"
          },
          {
            when: "Saturday, April 3",
            what: "IndyCar qualifying",
            detail: "General admission US$62.33"
          },
          {
            when: "Sunday, April 4",
            what: "The IndyCar race, round 4",
            detail: "Listed at 1:00 PM ET, 12:00 PM Central at the track",
            highlight: true
          }
        ]
      }
    ],
    "what-to-bring": [
      {
        type: "checklist",
        title: "Allowed and not allowed",
        groups: [
          {
            heading: "Allowed",
            tone: "yes",
            items: [
              "Coolers, subject to inspection, with no glass",
              "Lawn chairs and blankets",
              "Cameras",
              "Leashed dogs, under the park's animal policy"
            ]
          },
          {
            heading: "Not allowed",
            tone: "no",
            items: [
              "Drones",
              "Glass containers",
              "Fireworks and weapons",
              "Skateboards, scooters and similar items",
              "Balls, frisbees and similar items"
            ]
          }
        ]
      }
    ]
  }
}
