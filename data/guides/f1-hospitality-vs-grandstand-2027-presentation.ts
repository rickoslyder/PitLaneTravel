import type { GuidePresentation } from "@/lib/guide-presentation"

const SILVERSTONE = "silverstone-circuit"
const SPA = "circuit-de-spa-francorchamps"

/**
 * F1 hospitality vs a grandstand seat in 2027. Every figure is from the
 * guide's own copy: F1 Experiences' hospitality page, the official F1
 * ticketing terms and Silverstone's 2027 hospitality pages, as cited there.
 */
export const f1HospitalityVsGrandstand2027Presentation: GuidePresentation = {
  hero: {
    kind: "venues",
    title: "The three circuits the official pages name",
    caption:
      "Sample inclusions can change by race and package, says F1 Experiences. Silverstone's from-price is for 2027, checked November 28, 2026.",
    venues: [
      {
        photo: {
          circuitSlug: SILVERSTONE,
          alt: "The Wing pit building at Silverstone, with a red Formula 1 car passing on the pit straight"
        },
        eyebrow: "Circuit hospitality",
        title: "Silverstone",
        badge: "From £419",
        rows: [
          { label: "Per guest", value: "A single day in 2027" },
          { label: "Sold by", value: "The circuit" }
        ],
        href: "/circuits/silverstone-circuit"
      },
      {
        photo: {
          circuitSlug: SPA,
          alt: "Aerial view of the Spa-Francorchamps paddock and pit buildings, with the track climbing towards Eau Rouge between grass banks and forest"
        },
        eyebrow: "Champions Club, official sample",
        title: "Spa-Francorchamps",
        rows: [{ label: "Where", value: "The Business Tower at Spa" }],
        href: "/circuits/circuit-de-spa-francorchamps"
      },
      {
        photo: {
          circuitSlug: "circuit-de-monaco",
          alt: "Monaco harbour full of yachts, seen from above, with the swimming pool complex beside the circuit and the town climbing the hill behind"
        },
        eyebrow: "Champions Club, official sample",
        title: "Monaco",
        rows: [{ label: "Where", value: "A yacht at Monaco" }],
        href: "/circuits/circuit-de-monaco"
      }
    ]
  },
  facts: [
    {
      label: "Silverstone, from",
      value: "£419 a guest",
      note: "A single day in 2027, the cheapest overview from-price",
      sources: [
        "hospitality from £419 per guest for a single day",
        "The cheapest overview from-price was £419 per guest for a Friday at Racing Green"
      ]
    },
    {
      label: "Paddock Club prices",
      value: "Not listed yet",
      note: "F1 Experiences publishes none on its overview",
      sources: [
        "F1 Experiences does not publish Paddock Club or Champions Club prices on its hospitality overview"
      ]
    },
    {
      label: "Pit lane walk",
      value: "Paddock Club",
      note: "A sample inclusion. Not listed for Champions Club",
      sources: [
        'The Paddock Club sample list includes "Daily Aramco F1 Pit Lane Walks"'
      ]
    },
    {
      label: "Grid walk",
      value: "Champions Club",
      note: "A sample inclusion. Not listed for Paddock Club",
      sources: [
        "The Champions Club sample list includes a grid walk and a photo with the Formula 1 World Championship trophy"
      ]
    },
    {
      label: "Transfers",
      value: "Whole package only",
      note: "Through the official transfer function, where it is enabled",
      sources: [
        "A ticket that forms part of a hospitality or experience package can only be transferred if the entire package is transferred"
      ]
    }
  ],
  afterHeading: {
    "who-sells-official-f1-hospitality": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "There is no single official hospitality seller. Check which name is on the package page before you pay."
      },
      {
        type: "cards",
        title: "Three sellers, three kinds of package",
        columns: 3,
        cards: [
          {
            title: "F1 Experiences",
            eyebrow: "Official F1 packages",
            rows: [
              {
                label: "Sells",
                value:
                  "The F1 Paddock Club, the Champions Club and official team venues"
              },
              {
                label: "Prices",
                value: "Its hospitality overview does not publish prices"
              }
            ]
          },
          {
            title: "Circuits and promoters",
            eyebrow: "Their own lounges",
            rows: [
              {
                label: "Sells",
                value:
                  "Their own lounges. Silverstone publishes 2027 from-prices on its own site"
              }
            ]
          },
          {
            title: "The official F1 ticketing platform",
            eyebrow: "ticketing.formula1.com",
            rows: [
              {
                label: "Sells",
                value:
                  "Grandstand tickets, general admission tickets and promoter-operated hospitality packages"
              }
            ]
          }
        ]
      }
    ],
    "the-three-words-people-mix-up-pit-lane-paddock-and-grid": [
      {
        type: "cards",
        title: "What each F1 Experiences club lists",
        columns: 2,
        cards: [
          {
            title: "F1 Paddock Club",
            eyebrow: "Official sample inclusions",
            rows: [
              {
                label: "Pit lane walk",
                value: '"Daily Aramco F1 Pit Lane Walks"'
              },
              {
                label: "Paddock",
                value: '"Access to the F1 Paddock and F1 Podium Celebration"'
              },
              { label: "Grid walk", value: "Not listed" },
              { label: "Insiders", value: '"Appearance by key F1 Insider"' },
              {
                label: "Place to watch",
                value:
                  "Above the team garages, overlooking the grid, or at a corner"
              },
              {
                label: "Food and drink",
                value: "World-class cuisine and premium open bars"
              }
            ]
          },
          {
            title: "F1 Champions Club",
            eyebrow: "Official sample inclusions",
            rows: [
              { label: "Pit lane walk", value: "Not listed" },
              { label: "Paddock", value: '"Guided Tour of the F1 Paddock"' },
              {
                label: "Grid walk",
                value:
                  '"Grid Walk and Photo with the Formula 1 World Championship trophy"'
              },
              { label: "Insiders", value: '"F1 Insider Appearances"' },
              {
                label: "Place to watch",
                value:
                  "Varies by race: for example a yacht at Monaco, the Business Tower at Spa"
              },
              {
                label: "Food and drink",
                value: "All-day hospitality, food and premium drinks"
              }
            ]
          }
        ]
      },
      {
        type: "callout",
        tone: "note",
        title: "Sample inclusions",
        text: '"Programming and Experiences are subject to change. These are sample inclusions and can change depending on the Grand Prix or package you select."'
      }
    ],
    "what-you-pay-for-at-each-level": [
      {
        type: "cards",
        title: "The cheapest three levels, side by side",
        columns: 3,
        cards: [
          {
            title: "General admission",
            rows: [
              {
                label: "A place to watch",
                value: "Standing or sitting on open ground"
              },
              { label: "Food and drink", value: "Buy on site" },
              { label: "Pit lane, paddock, grid", value: "No" }
            ]
          },
          {
            title: "A grandstand seat",
            rows: [
              { label: "A place to watch", value: "A reserved seat" },
              { label: "Food and drink", value: "Buy on site" },
              { label: "Pit lane, paddock, grid", value: "No" }
            ]
          },
          {
            title: "Circuit hospitality",
            eyebrow: "For example Silverstone",
            rows: [
              {
                label: "A place to watch",
                value: "Lounge or suite (check the view)"
              },
              { label: "Food and drink", value: "Per package (check)" },
              { label: "Pit lane, paddock, grid", value: "Per package (check)" }
            ]
          }
        ]
      }
    ],
    "circuit-hospitality-at-silverstone-in-2027": [
      {
        type: "bars",
        title: "Silverstone lounge from-prices, low to high",
        caption:
          "Per guest, including VAT, as listed on Silverstone's hospitality overview on November 28, 2026. For most lounges the from-price is the cheapest single day, usually Friday. Bars are scaled to the highest from-price.",
        groups: [
          {
            title: "Silverstone lounges",
            bars: [
              { label: "Racing Green", value: 419, display: "£419" },
              { label: "Torque Terrace", value: 469, display: "£469" },
              { label: "Legends Club", value: 539, display: "£539" },
              { label: "Heritage Club", value: 559, display: "£559" },
              { label: "Torque Club", value: 599, display: "£599" },
              { label: "Fusion Lounge", value: 739, display: "£739" },
              { label: "Octane Terrace", value: 799, display: "£799" },
              { label: "Moët & Chandon Club", value: 889, display: "£889" },
              { label: "Starting Grid", value: 999, display: "£999" },
              {
                label: "Red Bull Pole Position",
                value: 1049,
                display: "£1,049"
              },
              {
                label: "Sprint Explorer, two days",
                value: 1159,
                display: "£1,159",
                emphasis: true
              }
            ]
          }
        ]
      },
      {
        type: "cards",
        title: "What each Silverstone lounge looks at",
        columns: 3,
        cards: [
          {
            title: "Racing Green",
            rows: [
              {
                label: "You see",
                value:
                  "Grandstand views over Wellington Straight, Aintree, The Loop and Village"
              }
            ]
          },
          {
            title: "Torque Club",
            rows: [
              {
                label: "You see",
                value: "Six high-speed corners just metres in front of you"
              },
              {
                label: "Torque Terrace",
                value: "A more casual option listed for 2027"
              }
            ]
          },
          {
            title: "Legends Club",
            rows: [
              {
                label: "You see",
                value: "Wellington Straight through Brooklands"
              }
            ]
          },
          {
            title: "Heritage Club",
            rows: [
              {
                label: "You see",
                value:
                  "National Pits Straight, Silverstone's original starting line"
              }
            ]
          },
          {
            title: "Fusion Lounge",
            rows: [{ label: "You see", value: "Views from Stowe into Vale" }]
          },
          {
            title: "Octane Terrace",
            rows: [{ label: "You see", value: "Hangar Straight" }]
          },
          {
            title: "Moët & Chandon Club",
            rows: [
              { label: "Where", value: "A private space within Fusion Lounge" },
              {
                label: "How to book",
                value: "Listed for enquiry rather than an instant buy"
              }
            ]
          },
          {
            title: "Starting Grid",
            rows: [
              {
                label: "You see",
                value: "Overlooking the start/finish line, with the grid below"
              }
            ]
          },
          {
            title: "Red Bull Pole Position",
            rows: [{ label: "You see", value: "Start/finish line" }]
          }
        ]
      }
    ],
    "what-is-not-published-officially": [
      {
        type: "checklist",
        title: "Check your package page for",
        groups: [
          {
            heading: "Not published on November 28, 2026",
            tone: "note",
            items: [
              "A dress code",
              "A child-ticket rule",
              "A clear policy on parking, hotels or transport as part of the package"
            ]
          },
          {
            heading: "Do not assume",
            tone: "no",
            items: [
              "That a lounge ticket includes a hotel",
              "A transfer",
              "A parking pass",
              "A child discount"
            ]
          }
        ]
      }
    ],
    "how-to-decide-whether-it-is-worth-the-money": [
      {
        type: "steps",
        title: "Our suggested way to decide",
        steps: [
          {
            title: "Name the one thing",
            text: "Write down the one thing you are actually paying for: the view, the comfort, the food and drink, the access, or the day itself."
          },
          {
            title: "Find the cheapest option that gives it",
            text: "Compare it with a grandstand seat plus your own food and drink, using official grandstand prices for that circuit."
          },
          {
            title: "If it is access",
            text: "Check which of the three terms your package lists; if it does not name the access you want, it is not in the sale you are looking at."
          },
          {
            title: "If it is the view",
            text: "Compare stands on the grandstands guide."
          }
        ]
      },
      {
        type: "cards",
        title: "What a grandstand seat buys, at Silverstone",
        columns: 3,
        cards: [
          {
            title: "Abbey",
            eyebrow: "Silverstone grandstand",
            photo: {
              circuitSlug: SILVERSTONE,
              slot: "photo-stand-abbey-a-b",
              alt: "Fans on the grass in front of the Abbey grandstand at Silverstone, a long steel-framed stand"
            },
            rows: [
              { label: "A place to watch", value: "A reserved seat" },
              { label: "Food and drink", value: "Buy on site" }
            ]
          },
          {
            title: "Becketts",
            eyebrow: "Silverstone grandstand",
            photo: {
              circuitSlug: SILVERSTONE,
              slot: "photo-stand-becketts",
              alt: "The Becketts grandstand at Silverstone, a long steel-framed stand, with fans walking up the gravel path beside it"
            },
            rows: [
              { label: "A place to watch", value: "A reserved seat" },
              { label: "Food and drink", value: "Buy on site" }
            ]
          },
          {
            title: "Copse A, B and C",
            eyebrow: "Silverstone grandstand",
            photo: {
              circuitSlug: SILVERSTONE,
              slot: "photo-stand-copse-a-b-c",
              alt: "Fans on the grass and the path in front of the Copse A grandstand at Silverstone, a long covered stand"
            },
            rows: [
              { label: "A place to watch", value: "A reserved seat" },
              { label: "Food and drink", value: "Buy on site" }
            ]
          }
        ]
      }
    ],
    "rules-after-you-buy": [
      {
        type: "cards",
        title: "Moving a package on, by seller",
        columns: 2,
        cards: [
          {
            title: "Official F1 ticketing terms",
            eyebrow: "Packages on the official F1 platform",
            rows: [
              {
                label: "Transfer",
                value:
                  "Through the official transfer function, where it is enabled for that event"
              },
              { label: "Price", value: "At no more than face value" },
              {
                label: "Packages",
                value:
                  "A package can only be transferred if the entire package is transferred"
              }
            ]
          },
          {
            title: "Silverstone's own terms",
            eyebrow: "Circuit packages",
            rows: [
              {
                label: "Resale or transfer",
                value:
                  "Generally prohibit any resale, exchange or transfer of a hospitality package, except provision to a guest or where Silverstone Circuits Limited agrees"
              },
              { label: "Checked", value: "November 28, 2026" }
            ]
          }
        ]
      }
    ]
  }
}
