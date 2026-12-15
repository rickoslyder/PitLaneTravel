import type { GuidePresentation } from "@/lib/guide-presentation"

const MID_OHIO = "mid-ohio-sports-car-course"

/**
 * Honda Indy 200 at Mid-Ohio 2027. Every figure is from the guide's own copy:
 * Mid-Ohio's ticket, camping and visitor pages and IndyCar's schedule
 * announcement, as cited there.
 */
export const midOhio2027PlannerPresentation: GuidePresentation = {
  hero: {
    kind: "venue",
    photo: {
      circuitSlug: MID_OHIO,
      indycarSlot: "hero",
      alt: "The timing tower and the main straight at Mid-Ohio Sports Car Course"
    }
  },
  facts: [
    {
      label: "Dates",
      value: "July 2–4, 2027",
      note: "The IndyCar race is on Sunday, July 4",
      sources: ["Friday, July 2 to Sunday, July 4, 2027"]
    },
    {
      label: "On sale",
      value: "On sale now",
      note: "Since December 1, 2026. Advance prices run until March 31, 2027",
      sources: [
        "Tickets went on sale on December 1, 2026",
        "advance prices run until March 31, 2027"
      ]
    },
    {
      label: "Tickets from",
      value: "US$55",
      note: "Advance: general admission, Friday or Saturday",
      sources: [
        "General admission, Friday | US$55",
        "General admission, Saturday | US$55"
      ]
    },
    {
      label: "Children",
      value: "12 and under free",
      note: "General admission, with a ticketed adult",
      sources: ["12 and under get free general admission with a ticketed adult"]
    },
    {
      label: "Camping, from",
      value: "US$305",
      note: "To US$480 in advance. A pass includes two weekend general admission tickets",
      sources: [
        "US$305 to US$480 in advance",
        "camping passes include two weekend general admission tickets"
      ]
    }
  ],
  afterHeading: {
    "key-facts": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "You need a general admission or grandstand ticket to get in, and a weekend ticket to camp on site."
      },
      {
        type: "timeline",
        title: "The weekend, day by day",
        caption:
          "Times are local time at the circuit, from Mid-Ohio's pages. Session times are not yet announced.",
        stops: [
          {
            when: "Thursday, July 1",
            what: "Fan activities begin",
            detail: "Campers can enter from 17:00 local time"
          },
          {
            when: "Friday and Saturday",
            what: "Grandstands open to general admission ticket holders"
          },
          {
            when: "Sunday, July 4",
            what: "The IndyCar race",
            detail: "Grandstands are reserved. Gates open at 07:00 local time",
            highlight: true
          },
          {
            when: "Monday, July 5",
            what: "Campers can stay until 10:00"
          }
        ]
      }
    ],
    "what-is-on-the-programme": [
      {
        type: "cards",
        title: "Who races, and what is still to come",
        columns: 2,
        cards: [
          {
            title: "On the programme",
            eyebrow: "Support series",
            rows: [
              { label: "USF Pro 2000", value: "A tripleheader" },
              { label: "USF2000", value: "A doubleheader" },
              { label: "USF Juniors", value: "Listed by the organiser" }
            ]
          },
          {
            title: "Not yet announced",
            eyebrow: "Watch for",
            rows: [
              { label: "Session times", value: "Not yet announced" },
              { label: "TV times", value: "All races air on FOX in the US" },
              { label: "Further support series", value: "Not yet announced" }
            ]
          }
        ]
      }
    ],
    "mid-ohio-tickets-2027-which-one-to-buy": [
      {
        type: "bars",
        title: "Advance prices against standard prices",
        caption:
          "In US dollars, per ticket, as Mid-Ohio's ticket page lists them. Checked December 7, 2026.",
        groups: [
          {
            title: "Advance, until March 31, 2027",
            bars: [
              { label: "Grandstand, weekend", value: 100, display: "US$100" },
              { label: "Grandstand, Sunday", value: 75, display: "US$75" },
              {
                label: "General admission, weekend",
                value: 90,
                display: "US$90",
                emphasis: true
              },
              {
                label: "General admission, Sunday",
                value: 65,
                display: "US$65"
              },
              {
                label: "General admission, Friday or Saturday",
                value: 55,
                display: "US$55"
              }
            ]
          },
          {
            title: "Standard",
            bars: [
              { label: "Grandstand, weekend", value: 110, display: "US$110" },
              { label: "Grandstand, Sunday", value: 85, display: "US$85" },
              {
                label: "General admission, weekend",
                value: 100,
                display: "US$100"
              },
              {
                label: "General admission, Sunday",
                value: 75,
                display: "US$75"
              },
              {
                label: "General admission, Friday or Saturday",
                value: 65,
                display: "US$65"
              }
            ]
          }
        ]
      },
      {
        type: "cards",
        title: "General admission or a grandstand seat",
        columns: 2,
        cards: [
          {
            title: "General admission",
            eyebrow: "Roam the circuit",
            photo: {
              circuitSlug: MID_OHIO,
              indycarSlot: "where-to-sit",
              alt: "Spectators on a grass bank at Mid-Ohio watching cars through the Esses"
            },
            rows: [
              {
                label: "Friday and Saturday",
                value:
                  "Grandstands are open to general admission ticket holders"
              },
              { label: "Sunday", value: "Grandstands are reserved" },
              {
                label: "Children",
                value:
                  "12 and under get free general admission with a ticketed adult"
              }
            ]
          },
          {
            title: "A grandstand ticket",
            eyebrow: "A reserved seat",
            photo: {
              circuitSlug: MID_OHIO,
              indycarSlot: "overview",
              alt: "The start/finish tower and pit lane at Mid-Ohio Sports Car Course"
            },
            rows: [
              {
                label: "Includes",
                value: "General admission and a reserved seat"
              },
              { label: "View", value: "From the Keyhole to the Esses" },
              {
                label: "Children",
                value:
                  "A child needs a grandstand ticket to enter the grandstand area"
              }
            ]
          }
        ]
      }
    ],
    "mid-ohio-camping-what-you-get-and-the-rules": [
      {
        type: "cards",
        title: "Camping or hotel, by the facts",
        columns: 2,
        cards: [
          {
            title: "Camping",
            badge: "On site",
            rows: [
              {
                label: "Ticket",
                value:
                  "The camping pass includes two weekend general admission tickets"
              },
              { label: "Price", value: "US$305 to US$480 in advance" }
            ],
            note: "A weekend ticket is required to enter the campground."
          },
          {
            title: "Hotel",
            rows: [
              {
                label: "Where",
                value:
                  "Mid-Ohio's preferred hotel is in Bellville, about 11.3 km (7 miles) away"
              },
              { label: "Ticket", value: "Admission bought separately" },
              { label: "Price", value: "Not listed yet" }
            ]
          }
        ]
      },
      {
        type: "checklist",
        title: "What you get, and the rules",
        groups: [
          {
            heading: "What you get",
            tone: "yes",
            items: [
              "Tent sites and motorhome or RV sites",
              "A family camping area at the front of the general campground",
              "Showers are free for campers, on the west side of the Maintenance Building",
              "Two weekend general admission tickets with every camping pass"
            ]
          },
          {
            heading: "The rules",
            tone: "no",
            items: [
              "There are no electric or water hookups",
              "No camping in the infield or the parking areas",
              "Tents may not go on the spectator mounds or be tied to fences",
              "Campfires are only allowed in grills or fire rings",
              "Quiet hours are 22:00 to 06:00"
            ]
          }
        ]
      }
    ],
    "race-day-checklist": [
      {
        type: "steps",
        steps: [
          {
            title: "Keep your ticket on you",
            text: "It is scanned on entry, and on exit if you plan to come back the same day. Otherwise you need a new ticket."
          },
          {
            title: "Bring plastic or aluminium containers",
            text: "There is no glass in the pit or paddock."
          },
          {
            title: "Leave drones, scaffolding and stadium seats at home",
            text: "Stadium seats are not allowed in the grandstands."
          },
          {
            title: "Bicycles",
            text: "Bicycles are allowed outside the paddock and pit."
          },
          {
            title: "Golf carts",
            text: "Golf carts can be rented on site through National Carts."
          },
          {
            title: "Shuttles",
            text: "Shuttles run at most events. The 2027 plan is not yet announced."
          },
          { title: "Weather", text: "Events usually continue in the rain." },
          { title: "Will Call", text: "Will Call needs photo ID." }
        ]
      }
    ],
    "getting-to-mid-ohio-sports-car-course": [
      {
        type: "cards",
        title: "Getting there",
        columns: 2,
        cards: [
          {
            title: "By road",
            eyebrow: "Lexington, Ohio",
            photo: {
              circuitSlug: MID_OHIO,
              indycarSlot: "getting-there",
              alt: "A sports racer on the Mid-Ohio circuit under autumn-coloured trees"
            },
            rows: [
              {
                label: "Address",
                value: "7721 Steam Corners Road, Lexington, Ohio 44904"
              },
              { label: "Motorway", value: "Off I-71 at exit 165" },
              { label: "Parking", value: "Free in the general lot" }
            ]
          },
          {
            title: "By air",
            eyebrow: "Then hire a car",
            rows: [
              {
                label: "Airports",
                value:
                  "John Glenn Columbus International (CMH) and Cleveland Hopkins International (CLE)"
              },
              { label: "Small planes", value: "Mansfield Lahm Airport" }
            ]
          },
          {
            title: "Columbus",
            eyebrow: "About 1 hour",
            rows: [{ label: "By road", value: "About 1 hour from Columbus" }]
          },
          {
            title: "Akron, Canton and Cleveland",
            eyebrow: "Longer",
            rows: [
              { label: "Akron and Canton", value: "About 1 hour 10 minutes" },
              { label: "Cleveland", value: "About 1 hour 20 minutes" }
            ]
          }
        ]
      }
    ],
    "flying-in-from-outside-the-us": [
      {
        type: "checklist",
        title: "Coming from abroad",
        groups: [
          {
            heading: "Before you book",
            tone: "yes",
            items: [
              "Fly into Columbus (CMH) or Cleveland (CLE), then hire a car",
              "Check US entry rules on the official US government sites",
              "Start with the ESTA page and the State Department visa pages"
            ]
          },
          {
            heading: "Book early",
            tone: "note",
            items: [
              "The race is on the Fourth of July weekend",
              "Book flights, a car and a room early"
            ]
          }
        ]
      }
    ],
    "pair-it-with-another-race": [
      {
        type: "timeline",
        title: "The rounds either side",
        stops: [
          {
            when: "Sunday, June 27, 2027",
            what: "Road America",
            detail: "The week before"
          },
          {
            when: "Sunday, July 4, 2027",
            what: "Mid-Ohio",
            highlight: true
          },
          { when: "July 18", what: "Barcelona", detail: "The next round" }
        ]
      }
    ]
  }
}
