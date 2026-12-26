import type { GuidePresentation } from "@/lib/guide-presentation"

/**
 * Sachsenring MotoGP 2027. Every figure is from the guide's own copy: the
 * organiser's ticket, camping and schedule pages, as cited there.
 *
 * The hero is the hub's photograph of the circuit. Until the hub has one, the
 * race card's photograph of the round stands in.
 */
export const sachsenring2027Presentation: GuidePresentation = {
  hero: {
    kind: "venue",
    photo: {
      circuitSlug: "sachsenring",
      raceSlug: "grand-prix-of-germany-2027-motogp-2027",
      alt: "A MotoGP bike on track at the Sachsenring"
    }
  },
  facts: [
    {
      label: "Dates",
      value: "July 9–11, 2027",
      note: "The German MotoGP at the Sachsenring",
      sources: [
        "The German MotoGP is at the Sachsenring from July 9 to 11, 2027"
      ]
    },
    {
      label: "Advance prices end",
      value: "January 31, 2027",
      note: "The later prices are not published yet",
      sources: [
        "The organiser's advance prices run until January 31, 2027",
        "the later prices are not published yet"
      ]
    },
    {
      label: "Tickets from",
      value: "€50",
      note: "A Friday ticket that opens every grandstand",
      sources: ["€50 for a Friday ticket that opens every grandstand"]
    },
    {
      label: "Three days",
      value: "€99 standing",
      note: "Main grandstands €199, T13 €189",
      sources: [
        "€99 for three days standing",
        "€199 for a three-day ticket in the main grandstands",
        "€189 on T13"
      ]
    },
    {
      label: "Children",
      value: "Free to age 13",
      note: "Standing areas, with a paying adult",
      sources: [
        "Children up to 13 enter standing areas free with a paying adult"
      ]
    }
  ],
  afterHeading: {
    "the-2027-weekend-at-a-glance": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "In 2026 the weekend drew 261,813 visitors and the Saturday and Sunday grandstands sold out. Tickets cannot be returned or exchanged."
      },
      {
        type: "cards",
        title: "Why buy early",
        columns: 3,
        cards: [
          {
            title: "100 years of the Sachsenring",
            eyebrow: "2027",
            rows: [
              { label: "Tickets", value: "Special-design tickets" },
              {
                label: "Stands",
                value:
                  "The T1 and T6 stands are enlarged, adding more than 1,500 seats"
              }
            ]
          },
          {
            title: "Last year's demand",
            eyebrow: "2026",
            rows: [
              { label: "Visitors", value: "261,813" },
              {
                label: "Sold out",
                value: "The Saturday and Sunday grandstands"
              }
            ],
            note: "That is last year's result, not a forecast."
          },
          {
            title: "Deadline",
            eyebrow: "Advance prices",
            badge: "January 31, 2027",
            rows: [
              {
                label: "After that",
                value: "The later prices are not published yet"
              }
            ]
          }
        ]
      }
    ],
    "sachsenring-2027-ticket-prices-advance-prices-valid-until-january-31-2027":
      [
        {
          type: "bars",
          title: "Advance prices in each category",
          caption:
            "In euros, valid until January 31, 2027, as the organiser's 2027 price flyer lists them. Checked December 7, 2026. Bars are scaled within each category.",
          groups: [
            {
              title: "Category 1 grandstands",
              bars: [
                { label: "Bronze, Friday", value: 50, display: "€50" },
                { label: "Star, Saturday", value: 130, display: "€130" },
                { label: "Silver, Sunday", value: 175, display: "€175" },
                {
                  label: "Gold, Saturday and Sunday",
                  value: 185,
                  display: "€185"
                },
                {
                  label: "Platinum, Friday to Sunday",
                  value: 199,
                  display: "€199",
                  emphasis: true
                }
              ]
            },
            {
              title: "Category 2 (T13)",
              bars: [
                { label: "Bronze, Friday", value: 50, display: "€50" },
                { label: "Star, Saturday", value: 120, display: "€120" },
                { label: "Silver, Sunday", value: 165, display: "€165" },
                {
                  label: "Gold, Saturday and Sunday",
                  value: 175,
                  display: "€175"
                },
                {
                  label: "Platinum, Friday to Sunday",
                  value: 189,
                  display: "€189",
                  emphasis: true
                }
              ]
            },
            {
              title: "Category 3 (standing)",
              bars: [
                { label: "Bronze, Friday", value: 50, display: "€50" },
                { label: "Star, Saturday", value: 80, display: "€80" },
                { label: "Silver, Sunday", value: 90, display: "€90" },
                { label: "Gold", value: 0, display: "Not offered" },
                {
                  label: "Platinum, Friday to Sunday",
                  value: 99,
                  display: "€99",
                  emphasis: true
                }
              ]
            }
          ]
        },
        {
          type: "cards",
          title: "Extras on the same flyer",
          columns: 3,
          cards: [
            {
              title: "Paddock and pit lane",
              rows: [
                { label: "Thursday pit lane", value: "€30" },
                { label: "One-hour paddock tour", value: "€120" },
                { label: "Wednesday charity run", value: "€30" }
              ],
              note: "The paddock tour is not an entry ticket."
            },
            {
              title: "Parking",
              rows: [
                { label: "Parking pass P11", value: "€60" },
                {
                  label: "Motorbike parking P3",
                  value: "€30"
                }
              ],
              note: "In 2026 the motorbike parking was sold on site only."
            },
            {
              title: "Staying and souvenirs",
              rows: [
                {
                  label: "Camping Village, Thursday to Monday",
                  value: "€459"
                },
                { label: "Plastic ticket", value: "+€5" },
                { label: "Pit-roof add-on", value: "€175" }
              ],
              note: "The Camping Village does not count as an entry ticket."
            }
          ]
        }
      ],
    "which-ticket-for-which-fan": [
      {
        type: "cards",
        title: "Which ticket for which fan",
        columns: 3,
        cards: [
          {
            title: "The cheapest way in",
            eyebrow: "Platinum standing",
            badge: "€99",
            rows: [
              {
                label: "Why",
                value: "Three days for less than a Saturday grandstand seat"
              },
              { label: "Check", value: "Standing means no reserved seat" }
            ]
          },
          {
            title: "Unsure about the whole weekend",
            eyebrow: "Bronze Friday",
            badge: "€50",
            rows: [
              {
                label: "Why",
                value:
                  "Opens every grandstand on the Friday, and costs less than the weekend standing ticket"
              },
              {
                label: "Check",
                value: "Friday is practice and qualifying, not the Grand Prix"
              }
            ]
          },
          {
            title: "A fixed seat and a view of the race",
            eyebrow: "Silver or Gold, Category 1",
            rows: [
              { label: "Sunday seat", value: "€175" },
              { label: "Saturday and Sunday", value: "€185" },
              { label: "Check", value: "T13 seats are unnumbered" }
            ]
          },
          {
            title: "The full weekend with a seat",
            eyebrow: "Platinum",
            rows: [
              { label: "Category 1", value: "€199" },
              { label: "T13", value: "€189" },
              { label: "Check", value: "Read the stand descriptions" }
            ]
          },
          {
            title: "Bringing children",
            eyebrow: "Standing",
            badge: "Free to age 13",
            rows: [
              {
                label: "Rule",
                value: "Free standing entry with a paying adult"
              },
              {
                label: "Check",
                value: "The child ticket price is not on the flyer"
              }
            ]
          },
          {
            title: "Wheelchair users",
            eyebrow: "Standing ticket",
            badge: "50% off",
            rows: [
              {
                label: "Rule",
                value:
                  "A wheelchair platform exists, but the grandstands are not wheelchair accessible"
              },
              { label: "Companion", value: "Also 50% off" }
            ]
          }
        ]
      }
    ],
    "how-to-buy-sachsenring-tickets": [
      {
        type: "cards",
        title: "Four ways to buy, from the organiser",
        columns: 2,
        cards: [
          {
            title: "Online",
            eyebrow: "adac.de/motogp",
            rows: [
              {
                label: "Tickets issued",
                value: "Through its ticket partner, Etix"
              }
            ]
          },
          {
            title: "By phone",
            eyebrow: "+49 3723 8099111",
            rows: []
          },
          {
            title: "By email",
            eyebrow: "info@sachsenring-event.de",
            rows: []
          },
          {
            title: "At the circuit",
            eyebrow: "The circuit's ticket offices",
            rows: [
              {
                label: "Hours",
                value: "The 2027 box-office hours are not published yet"
              }
            ]
          }
        ]
      },
      {
        type: "callout",
        tone: "note",
        title: "The organiser's terms",
        text: "No returns or exchanges, no replacement of lost tickets, and no refund if the event is cancelled for force majeure."
      }
    ],
    "which-sachsenring-grandstand": [
      {
        type: "cards",
        title: "The stands by what you look at",
        columns: 3,
        cards: [
          {
            title: "T1: the main grandstand",
            rows: [
              {
                label: "What you see",
                value: "Start-finish straight, pit lane and podium"
              },
              { label: "Also", value: "A video wall on the pit roof" }
            ]
          },
          {
            title: "T2: the first corner",
            eyebrow: "The circuit's largest stand",
            rows: [
              {
                label: "What you see",
                value: "The first corner and the link from corner 10 to 11"
              },
              { label: "Also", value: "A video wall" }
            ],
            note: "Uncovered, says the official MotoGP page for the round."
          },
          {
            title: "T3, T3/1 and T4: the Omega",
            rows: [
              { label: "What you see", value: "The exit of the Omega" },
              { label: "Also", value: "A video wall" }
            ]
          },
          {
            title: "T6 to T10: the kart hall",
            rows: [
              {
                label: "T6",
                value: "The fast downhill run towards the kart hall"
              },
              { label: "T7", value: "The fast kart-hall corner" },
              { label: "T8", value: "The apex of the kart-hall corner" },
              {
                label: "T9",
                value:
                  "From the small crest through the kart-hall corner to the footbridge"
              },
              { label: "T10", value: "In front of the kart hall" }
            ],
            note: "T7 is uncovered, says the official MotoGP page for the round."
          },
          {
            title: "T13: the Sachsenkurve",
            rows: [
              { label: "Seats", value: "Unnumbered seats" },
              { label: "Also", value: "The largest video wall opposite" }
            ]
          },
          {
            title: "T15: the last corner",
            rows: [
              {
                label: "What you see",
                value: "The last corner before the straight"
              },
              { label: "Video wall", value: "50 square metre" },
              {
                label: "Price",
                value:
                  "Not in the advance price categories, so it has no price here"
              }
            ]
          }
        ]
      }
    ],
    "how-a-sachsenring-race-weekend-works": [
      {
        type: "days",
        title: "The MotoGP sessions, day by day",
        days: [
          {
            id: "friday",
            label: "Friday",
            summary: "Practice and Sprint qualifying",
            sees: [
              { label: "MotoGP Free Practice 1", value: "12:00" },
              { label: "MotoGP Free Practice 2", value: "15:15" },
              { label: "MotoGP Sprint qualifying", value: "16:00" }
            ],
            pricesLabel: "Advance ticket for the day",
            prices: [{ label: "Bronze: opens every grandstand", value: "€50" }],
            note: "Times are local time at the Sachsenring; the UK is one hour behind in July."
          },
          {
            id: "saturday",
            label: "Saturday",
            summary: "Qualifying for the Grand Prix, then the Sprint",
            sees: [
              { label: "MotoGP Free Practice 3", value: "10:30" },
              { label: "MotoGP Qualifying 1", value: "11:00" },
              { label: "MotoGP Qualifying 2", value: "11:25" },
              { label: "MotoGP Sprint, 15 laps", value: "15:00" }
            ],
            pricesLabel: "Advance ticket for the day",
            prices: [
              { label: "Category 1 grandstands", value: "€130" },
              { label: "T13", value: "€120" },
              { label: "Standing", value: "€80" }
            ]
          },
          {
            id: "sunday",
            label: "Sunday",
            summary: "Moto3 and Moto2 races, then the Grand Prix",
            sees: [
              { label: "Moto3 race, 23 laps", value: "11:00" },
              { label: "Moto2 race, 25 laps", value: "12:20" },
              { label: "MotoGP Grand Prix, 30 laps", value: "14:00" }
            ],
            pricesLabel: "Advance ticket for the day",
            prices: [
              { label: "Category 1 grandstands", value: "€175" },
              { label: "T13", value: "€165" },
              { label: "Standing", value: "€90" }
            ]
          }
        ]
      }
    ],
    "getting-to-the-sachsenring-from-the-uk": [
      {
        type: "cards",
        title: "Rail, air and road",
        columns: 2,
        cards: [
          {
            title: "By rail",
            eyebrow: "Hohenstein-Ernstthal",
            rows: [
              {
                label: "Rail stop",
                value: "Hohenstein-Ernstthal is the rail stop"
              },
              {
                label: "Walk",
                value:
                  "The main entrance on Goldbachstraße is about a 15-minute walk from the station"
              }
            ],
            note: "The organiser publishes no train fare or journey time."
          },
          {
            title: "By air",
            eyebrow: "Dresden, then Leipzig/Halle",
            rows: [
              {
                label: "Nearest big airport",
                value: "Dresden, about 95 km (59 miles) away"
              },
              {
                label: "Then",
                value: "Leipzig/Halle, about 150 km (93 miles) away"
              }
            ]
          },
          {
            title: "By road",
            eyebrow: "2026 plan",
            rows: [
              {
                label: "From the west",
                value: "The free P12 car park from A4 exit Wüstenbrand"
              },
              {
                label: "From the south, north and north-east",
                value: "A72 exit Stollberg-Nord and the B180"
              },
              {
                label: "Shuttle",
                value: "A free shuttle ran from P12 to Goldbachstraße"
              }
            ]
          },
          {
            title: "Motorhomes and motorbikes",
            eyebrow: "2026 plan",
            rows: [
              {
                label: "Motorhomes",
                value: "The Camping Village via A4 exit Hohenstein-Ernstthal"
              },
              {
                label: "Motorbikes",
                value: "P3 (Am Sachsenring 1, Bernsdorf)"
              },
              {
                label: "Bike parks",
                value:
                  "Two free bike parks at P11 and the Goldbachstraße entrance"
              }
            ]
          }
        ]
      }
    ],
    "where-to-sleep-near-the-sachsenring": [
      {
        type: "cards",
        title: "Three places to sleep",
        columns: 3,
        cards: [
          {
            title: "Camping Village",
            eyebrow: "In the Sachsenkurve",
            badge: "€459",
            rows: [
              {
                label: "When",
                value: "From Thursday, July 8 to Monday, July 12"
              },
              { label: "Vehicles", value: "Motorhomes only, up to 7.5 m" },
              {
                label: "Availability",
                value: "2027 availability is not yet announced"
              }
            ],
            note: "It sold out in 2026."
          },
          {
            title: "Ankerberg Festival campsite",
            eyebrow: "Next to the circuit",
            rows: [
              { label: "2027", value: "Its own page lists 2027 camping" },
              { label: "Price", value: "We have not listed a price" }
            ],
            note: "Its website is due to be rebuilt after December 23, 2026."
          },
          {
            title: "Hotels and guesthouses",
            eyebrow: "Hohenstein-Ernstthal and Chemnitz",
            rows: [
              {
                label: "Listed by",
                value: "The Hohenstein-Ernstthal tourist office"
              },
              {
                label: "Nearest big city",
                value: "Chemnitz is the nearest big city"
              }
            ]
          }
        ]
      }
    ],
    "what-to-pack": [
      {
        type: "checklist",
        title: "In the bag, and not in the grounds",
        groups: [
          {
            heading: "Take",
            tone: "yes",
            items: [
              "Ear protection for children",
              "Sun cream",
              "A cap",
              "Sunglasses",
              "A refillable bottle"
            ]
          },
          {
            heading: "Not allowed",
            tone: "no",
            items: ["Dogs are not allowed in the grounds"]
          },
          {
            heading: "2026 fan notice",
            tone: "note",
            items: [
              "Up to 1.5 litres of non-alcoholic drinks in PET bottles a person",
              "A cap, sun cream and sunglasses"
            ]
          }
        ]
      }
    ]
  }
}
