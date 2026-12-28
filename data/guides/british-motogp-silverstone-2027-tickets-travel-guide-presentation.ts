import type { GuidePresentation } from "@/lib/guide-presentation"

/**
 * British MotoGP 2027 at Silverstone. Every figure is from the guide's own
 * copy: Silverstone's ticket, camping and getting here pages, and MotoGP's
 * 2027 series schedule, as cited there.
 */
export const britishMotogpSilverstone2027Presentation: GuidePresentation = {
  hero: {
    kind: "venue",
    photo: {
      circuitSlug: "silverstone-circuit",
      raceSlug: "grand-prix-of-great-britain-2027-motogp-2027",
      alt: "The Silverstone Wing building seen across the infield under a blue sky"
    }
  },
  facts: [
    {
      label: "Dates",
      value: "August 13–15, 2027",
      note: "Listed by Silverstone and MotoGP; dates can change",
      sources: ["The British MotoGP 2027 runs August 13–15, 2027 at Silverstone"]
    },
    {
      label: "3-day general admission",
      value: "£109",
      note: "Friday £29, Saturday £49, Sunday £89",
      sources: ["£109 for three days"]
    },
    {
      label: "Grandstands from",
      value: "£115 Sunday",
      note: "3 days from £135",
      sources: ["grandstand seats from £115 for Sunday or £135 for three days"]
    },
    {
      label: "Prices increase",
      value: "January 25, 2027",
      note: "Silverstone does not say by how much",
      sources: ["ticket prices increase on January 25, 2027"]
    },
    {
      label: "Camping",
      value: "Woodcote Fields",
      note: "£180 for up to two, £340 for up to four",
      sources: ["Woodcote Fields, the official campsite"]
    },
    {
      label: "Without a car",
      value: "Milton Keynes bus",
      note: "Saturday and Sunday, booked online in advance",
      sources: [
        "the official bus transfer runs from Milton Keynes train station on Saturday and Sunday"
      ]
    }
  ],
  afterHeading: {
    "general-admission-or-grandstand-which-ticket-to-buy": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "If you want a reserved seat for Saturday qualifying and the Sunday races, buy a grandstand ticket. If you are happy to walk between viewing areas, general admission costs less, and under-11s go free."
      }
    ],
    "british-motogp-2027-weekend-schedule": [
      {
        type: "timeline",
        title: "The weekend, day by day",
        caption:
          "Local time, from MotoGP's 2027 series schedule. A round's own timetable can differ. Checked December 28, 2026.",
        stops: [
          {
            when: "Friday, August 13",
            what: "MotoGP practice and Sprint Qualifying",
            detail: "Track action begins 12:00; Sprint Qualifying 16:00"
          },
          {
            when: "Saturday, August 14",
            what: "MotoGP Qualifying and the Sprint",
            detail: "Qualifying 12:00; Sprint 16:00"
          },
          {
            when: "Sunday, August 15",
            what: "MotoGP Grand Prix",
            detail: "15:00, after the Moto3 race at 12:00 and Moto2 at 13:20",
            highlight: true
          }
        ]
      }
    ],
    "what-to-bring": [
      {
        type: "checklist",
        title: "In the bag, and not allowed in",
        groups: [
          {
            heading: "Take",
            tone: "yes",
            items: [
              "A charged phone, for tickets in the Silverstone Tickets app",
              "Food and soft drinks for personal use, in a bag of 20 litres or less"
            ]
          },
          {
            heading: "Not allowed",
            tone: "no",
            items: [
              "Alcohol and glass",
              "Bags over 20 litres",
              "BBQs, drones, fireworks and flares, and lasers",
              "E-scooters and hoverboards (mobility scooters are fine)",
              "Tents, shelters and sun parasols",
              "Step ladders",
              "Four-wheeled carts, except empty child carts"
            ]
          }
        ]
      }
    ]
  }
}
