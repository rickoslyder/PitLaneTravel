import type { GuidePresentation } from "@/lib/guide-presentation"

const KANSAS = "kansas-speedway"

/**
 * Kansas Speedway May 2027: the IndyCar and NASCAR spring weekend. Every
 * figure is from the guide's own copy: Kansas Speedway's ticket, FAQ,
 * transportation and camping pages, NASCAR's announcement and IndyCar's
 * broadcast times, as cited there.
 */
export const kansasSpeedway2027WeekendPresentation: GuidePresentation = {
  hero: {
    kind: "venue",
    photo: {
      circuitSlug: KANSAS,
      indycarSlot: "hero",
      alt: "The front stretch and grandstands at Kansas Speedway during the 2010 IndyCar weekend"
    }
  },
  facts: [
    {
      label: "Weekend",
      value: "May 7–9, 2027",
      note: "Four series: ARCA, IndyCar, Truck Series and Cup",
      sources: ["Kansas Speedway hosts a four-series weekend on May 7–9, 2027"]
    },
    {
      label: "IndyCar",
      value: "Saturday, May 8",
      note: "Back after 17 years, in a doubleheader with the Truck Series",
      sources: [
        "IndyCar's return after 17 years in a Saturday, May 8 doubleheader with the NASCAR FedEx Freight Truck Series"
      ]
    },
    {
      label: "2-day package",
      value: "From $90",
      note: "Saturday and Sunday, as listed on the home page",
      sources: [
        "its home page lists a 2-day package covering Saturday and Sunday from $90"
      ]
    },
    {
      label: "Parking",
      value: "Free general parking",
      note: "Grass lots, first come, first served",
      sources: [
        "General parking at Kansas Speedway is free, in grass lots on a first come, first served basis"
      ]
    },
    {
      label: "IndyCar broadcast",
      value: "3 p.m. Eastern",
      note: "2 p.m. Central, 8 p.m. UK. FOX broadcast start",
      sources: [
        "IndyCar lists the FOX broadcast start for Saturday, May 8 as 3 p.m. Eastern"
      ]
    }
  ],
  afterHeading: {
    "kansas-speedways-four-series-weekend-day-by-day": [
      {
        type: "timeline",
        title: "Four series over three days",
        caption:
          "The spring weekend of May 7–9, 2027. Only the IndyCar broadcast start is published.",
        stops: [
          {
            when: "Friday, May 7",
            what: "ARCA Menards Series",
            detail: "Friday single-day ticket. Start time not listed yet"
          },
          {
            when: "Saturday, May 8",
            what: "NTT IndyCar Series and NASCAR FedEx Freight Truck Series doubleheader",
            detail: "IndyCar FOX broadcast starts 3 p.m. Eastern",
            highlight: true
          },
          {
            when: "Sunday, May 9",
            what: "NASCAR Cup Series AdventHealth 400",
            detail: "11th race of the Cup season. Start time not listed yet"
          }
        ]
      }
    ],
    "tickets-friday-saturday-sunday-or-weekend": [
      {
        type: "cards",
        title: "Which ticket covers which day",
        columns: 2,
        cards: [
          {
            title: "Friday single-day ticket",
            eyebrow: "Friday, May 7",
            badge: "Not listed yet",
            rows: [
              { label: "Covers", value: "ARCA Menards Series" },
              { label: "Price", value: "Not listed yet" }
            ]
          },
          {
            title: "Saturday single-day ticket",
            eyebrow: "Saturday, May 8",
            rows: [
              {
                label: "Covers",
                value: "IndyCar and Truck Series doubleheader"
              },
              { label: "Price", value: "Not listed yet" },
              { label: "Add-on", value: "FanWalk" }
            ]
          },
          {
            title: "Sunday single-day ticket",
            eyebrow: "Sunday, May 9",
            rows: [
              { label: "Covers", value: "AdventHealth 400" },
              { label: "Price", value: "Not listed yet" },
              { label: "Add-on", value: "Pre-Race Pass" }
            ]
          },
          {
            title: "2-day race package",
            eyebrow: "Saturday and Sunday",
            badge: "From $90",
            rows: [
              {
                label: "Covers",
                value:
                  "Saturday's IndyCar and Truck races plus Sunday's Cup race"
              },
              { label: "Price", value: "From $90 (home page)" },
              {
                label: "Kids",
                value: "Kids 12 and under from $10 for the May 9 Cup race"
              }
            ]
          }
        ]
      },
      {
        type: "steps",
        title: "Plan it in six steps",
        steps: [
          { title: "Pick your days", text: "Use the day-by-day table." },
          {
            title: "Buy tickets",
            text: "Friday, Saturday, Sunday or weekend tickets from Kansas Speedway, or call 866-460-7223."
          },
          {
            title: "Add infield access",
            text: "FanWalk for Saturday or a Pre-Race Pass for Sunday, if you want it."
          },
          {
            title: "Choose parking",
            text: "Free general parking or a physical preferred lot pass, ordered early because passes are mailed."
          },
          {
            title: "Check camping",
            text: "See which campgrounds are still available. Every camper needs an admission ticket."
          },
          {
            title: "Check start times",
            text: "Look at the speedway's calendar before you travel."
          }
        ]
      }
    ],
    "parking-at-kansas-speedway": [
      {
        type: "cards",
        title: "Parking and drop-off",
        columns: 3,
        cards: [
          {
            title: "General parking",
            badge: "Free",
            rows: [
              { label: "Where", value: "Grass lots" },
              { label: "Spaces", value: "First come, first served" }
            ]
          },
          {
            title: "Preferred Lot Parking Passes",
            eyebrow: "Saturday or Sunday",
            rows: [
              {
                label: "Where",
                value: "Grass lots closest to the grandstands"
              },
              {
                label: "Pass",
                value: "Physical pass needed; no digital parking passes"
              },
              { label: "Premium parking", value: "$35 (FAQ)" }
            ]
          },
          {
            title: "Taxis, shuttles and rideshare",
            rows: [
              {
                label: "Where",
                value: "Transportation Plaza near Gate C"
              }
            ]
          }
        ]
      }
    ],
    "what-to-bring": [
      {
        type: "checklist",
        title: "Grandstand rules",
        groups: [
          {
            heading: "Allowed",
            tone: "yes",
            items: [
              "Up to two bags per person, each up to 18 x 18 x 14 inches",
              "One soft-sided cooler per person, up to 14 x 14 x 14 inches"
            ]
          },
          {
            heading: "Not allowed",
            tone: "no",
            items: ["Glass", "Foam or hard-sided coolers", "Collapsible chairs"]
          },
          {
            heading: "Our suggestions",
            tone: "note",
            items: ["Ear protection", "Sun protection"]
          }
        ]
      }
    ]
  }
}
