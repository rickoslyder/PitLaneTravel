import type { GuidePresentation } from "@/lib/guide-presentation"

const DETROIT = "streets-of-detroit"

/**
 * Detroit Grand Prix 2027. Every figure is from the guide's own copy: the
 * organiser's ticket, price, schedule and parking pages, as cited there.
 */
export const detroitGp2027Presentation: GuidePresentation = {
  hero: {
    kind: "venue",
    photo: {
      circuitSlug: DETROIT,
      indycarSlot: "hero",
      alt: "The Detroit skyline and Renaissance Center beyond grass and the riverfront on a bright spring day"
    }
  },
  facts: [
    {
      label: "Dates",
      value: "June 4–6, 2027",
      note: "The IndyCar race is on Sunday, June 6",
      sources: ["runs June 4–6, 2027, on the downtown street circuit"]
    },
    {
      label: "Reserved grandstand seats",
      value: "From US$45",
      note: "Friday; from US$60 Saturday and US$70 Sunday",
      sources: ["reserved grandstand seats cost US$45–US$65 on Friday"]
    },
    {
      label: "Rooftop Viewing",
      value: "From US$30",
      note: "Friday; four rooftops, standing room, paddock access included",
      sources: ["Rooftop Viewing costs US$30 on Friday"]
    },
    {
      label: "Free Prix Day",
      value: "Friday, June 4",
      note: "Grandstands 1 and 9 free, first come, no paddock access",
      sources: ["Grandstands 1 and 9 are free general admission"]
    },
    {
      label: "Public sale",
      value: "Mid-January 2027",
      note: "Applications open now; prices held through January 18, 2027",
      sources: [
        "public online sales where you pick your own seat open in mid-January 2027"
      ]
    },
    {
      label: "Without a car",
      value: "People Mover",
      note: "Free; Financial District, Millender or Renaissance Center stations",
      sources: ["the People Mover and QLine are free ways into downtown"]
    }
  ],
  afterHeading: {
    "free-friday-seats-rooftop-or-grandstand-which-ticket-to-buy": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "For Friday only, the free seats in Grandstands 1 and 9 cost nothing but have no paddock access. For the Saturday IMSA race or Sunday IndyCar race, a reserved seat gives you a seat; rooftop viewing is standing room."
      }
    ],
    "detroit-grand-prix-2027-weekend-schedule": [
      {
        type: "timeline",
        title: "The weekend, day by day",
        caption:
          "From the organiser's 2027 schedule. Session times for 2027: Not listed yet. Checked December 28, 2026.",
        stops: [
          {
            when: "Friday, June 4",
            what: "Practice for all three series; Fifth Third Free Prix Day",
            detail: "Grandstands 1 and 9 free"
          },
          {
            when: "Saturday, June 5",
            what: "IMSA Chevrolet Sports Car Classic",
            detail: "IndyCar and INDY NXT qualifying"
          },
          {
            when: "Sunday, June 6",
            what: "The Chevrolet IndyCar Grand Prix",
            detail: "FOX coverage begins at 12:30 PM ET",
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
              "Weapons, drones, skateboards, scooters (mobility aid devices excepted) and bicycles",
              "Glass, alcohol, video cameras and tripods",
              "Large strollers, ladders, chairs, flags and banners",
              "Pets other than assistance dogs"
            ]
          }
        ]
      }
    ]
  }
}
