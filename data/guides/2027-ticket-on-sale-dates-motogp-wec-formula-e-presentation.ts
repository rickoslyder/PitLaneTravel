import type { GuidePresentation } from "@/lib/guide-presentation"

const REGISTER_INTEREST = {
  label: "Official page",
  value: "No date on the official page, Dec 13, 2026"
} as const

/**
 * 2027 ticket on-sale dates: MotoGP, WEC and Formula E. Every figure is from
 * the guide's own copy: each series' official ticket page and each
 * organiser's page, as cited there. Dates are written as the guide writes
 * them, without the year.
 */
export const motogpWecFormulaETicketSalesPresentation: GuidePresentation = {
  hero: {
    kind: "venues",
    title: "Six rounds to know, and where they race",
    caption:
      "Dates and ticket status as read on each organiser's page on December 13, 2026.",
    venues: [
      {
        photo: {
          circuitSlug: "chang-international-circuit",
          alt: "View from under a grandstand roof over the empty main straight and infield at Chang International Circuit in Buriram"
        },
        eyebrow: "MotoGP",
        title: "Thailand",
        badge: "On sale",
        rows: [
          { label: "Dates", value: "Mar 5–7" },
          { label: "Opened", value: "November 9" }
        ],
        href: "/races/grand-prix-of-thailand-2027-motogp-2027"
      },
      {
        photo: {
          circuitSlug: "lusail-international-circuit",
          slot: "photo-overview",
          alt: "Spectators in a roofed grandstand look along the floodlit straight and pit lane of Lusail International Circuit at night"
        },
        eyebrow: "MotoGP",
        title: "Qatar",
        badge: "On sale",
        rows: [
          { label: "Dates", value: "Mar 12–14" },
          { label: "Opened", value: "November 10" }
        ],
        href: "/races/grand-prix-of-qatar-2027-motogp-2027"
      },
      {
        photo: {
          circuitSlug: "autodromo-enzo-e-dino-ferrari",
          alt: "The pit lane and pit building at the Autodromo Enzo e Dino Ferrari in Imola, with a covered grandstand and green hills behind"
        },
        eyebrow: "WEC",
        title: "Imola",
        badge: "Second-phase prices",
        rows: [
          { label: "Dates", value: "Apr 9–11" },
          { label: "Prices rise", value: "April 5, 2027" }
        ],
        href: "/circuits/autodromo-enzo-e-dino-ferrari"
      },
      {
        photo: {
          circuitSlug: "circuit-de-la-sarthe",
          alt: "Light trails tracing an S-bend at the Circuit de la Sarthe during the 24 Hours of Le Mans at night"
        },
        eyebrow: "WEC",
        title: "Le Mans 24 Hours",
        badge: "On sale",
        rows: [{ label: "Dates", value: "Jun 6 and 8–13" }],
        href: "/races/24-hours-of-le-mans-2027-wec-2027"
      },
      {
        photo: {
          circuitSlug: "circuit-de-monaco",
          alt: "Monaco harbour full of yachts, seen from above, with the swimming pool complex beside the circuit and the town climbing the hill behind"
        },
        eyebrow: "Formula E",
        title: "Monaco",
        badge: "On sale",
        rows: [
          { label: "Dates", value: "May 1–2" },
          { label: "General sale", value: "December 9, 2026" }
        ],
        href: "/races/monaco-e-prix-2027-race-1-formula-e-2027"
      },
      {
        photo: {
          circuitSlug: "brands-hatch",
          alt: "Sheene Curve at Brands Hatch seen from the grandstand, the track sweeping between grass banks and trees while spectators watch from the hillside"
        },
        eyebrow: "Formula E",
        title: "Great Britain",
        badge: "On sale",
        rows: [{ label: "Dates", value: "May 29–30" }],
        href: "/circuits/brands-hatch"
      }
    ]
  },
  facts: [
    {
      label: "Newest on sale",
      value: "Thailand and Qatar MotoGP",
      note: "Opened November 9 and 10",
      sources: ["Thailand and Qatar MotoGP opened on November 9 and 10"]
    },
    {
      label: "Next deadline",
      value: "Mexico City E-Prix",
      note: "Formula E prices rise on January 11, 2027",
      sources: ["Mexico City E-Prix ticket prices rise on January 11, 2027"]
    },
    {
      label: "Monaco E-Prix",
      value: "On sale now",
      note: "General sale opened December 9, 2026",
      sources: [
        "went on general sale on December 9, 2026 (16:00 CET)",
        "is now on sale to everyone"
      ]
    },
    {
      label: "Formula E on sale",
      value: "Eight rounds",
      note: "Five more are register interest only",
      sources: [
        "Mexico City, Austin, Miami, São Paulo, Jeddah, Great Britain at Brands Hatch and Madrid as on sale",
        "Sanya, Berlin, Zandvoort, Shanghai and Tokyo as register interest only"
      ]
    },
    {
      label: "MotoGP sign-up only",
      value: "Seven rounds",
      note: "The store takes your details but isn't selling yet",
      sources: [
        '"Sign up" means the store takes your details but isn\'t selling yet',
        "[Spain](",
        "[Portugal](",
        "[Japan](",
        "[Malaysia](",
        "[Indonesia](",
        "[Australia, Adelaide](",
        "[Valencia]("
      ]
    }
  ],
  afterHeading: {
    "formula-e-2027-status-by-round": [
      {
        type: "cards",
        title: "Formula E rounds by status",
        columns: 2,
        cards: [
          {
            title: "On sale",
            eyebrow: "Eight rounds",
            rows: [
              { label: "Mexico City", value: "Jan 16" },
              { label: "Austin", value: "Feb 6" },
              { label: "Miami", value: "Feb 20" },
              { label: "São Paulo", value: "Mar 13" },
              { label: "Jeddah (double-header)", value: "Apr 16–17" },
              { label: "Monaco (double-header)", value: "May 1–2" },
              {
                label: "Great Britain, Brands Hatch (double-header)",
                value: "May 29–30"
              },
              { label: "Madrid (double-header)", value: "Jun 26–27" }
            ]
          },
          {
            title: "Register interest",
            eyebrow: "Five rounds",
            rows: [
              { label: "Sanya", value: "Apr 3" },
              { label: "Berlin (double-header)", value: "May 8–9" },
              { label: "Zandvoort (double-header)", value: "Jun 18–19" },
              { label: "Shanghai (double-header)", value: "Jul 10–11" },
              { label: "Tokyo (double-header)", value: "Jul 24–25" },
              REGISTER_INTEREST
            ]
          }
        ]
      }
    ],
    "wec-2027-status-by-round": [
      {
        type: "cards",
        title: "WEC rounds by status",
        columns: 2,
        cards: [
          {
            title: "On sale",
            eyebrow: "Eight rounds",
            rows: [
              { label: "Qatar 1812 km", value: "Mar 25–27" },
              { label: "Imola, second-phase prices", value: "Apr 9–11" },
              { label: "Silverstone", value: "Apr 23–25" },
              { label: "Spa-Francorchamps", value: "May 13–15" },
              { label: "Le Mans 24 Hours", value: "Jun 6 and 8–13" },
              { label: "São Paulo", value: "Jul 9–11" },
              { label: "Lone Star Le Mans, Austin", value: "Sep 10–12" },
              { label: "Fuji, Super Early Bird", value: "Sep 24–26" }
            ]
          },
          {
            title: "Not on sale yet",
            eyebrow: "One round",
            rows: [{ label: "Bahrain", value: "Nov 4–6" }, REGISTER_INTEREST],
            note: "FIA WEC lists no buy link for Bahrain."
          }
        ]
      }
    ],
    "motogp-2027-status-by-round": [
      {
        type: "cards",
        title: "MotoGP rounds by status",
        columns: 2,
        cards: [
          {
            title: "On sale",
            eyebrow: "Fifteen rounds",
            rows: [
              { label: "Thailand", value: "Mar 5–7" },
              { label: "Qatar", value: "Mar 12–14" },
              { label: "Brazil", value: "Apr 2–4" },
              { label: "Argentina", value: "Apr 9–11" },
              { label: "United States", value: "Apr 23–25" },
              { label: "France", value: "May 14–16" },
              { label: "Italy", value: "May 28–30" },
              { label: "Catalonia", value: "Jun 11–13" },
              { label: "Netherlands", value: "Jun 25–27" },
              { label: "Germany", value: "Jul 9–11" },
              { label: "Czechia", value: "Jul 16–18" },
              { label: "Great Britain", value: "Aug 13–15" },
              { label: "Austria", value: "Aug 27–29" },
              { label: "San Marino", value: "Sep 10–12" },
              { label: "Aragon", value: "Sep 17–19" }
            ]
          },
          {
            title: "Sign up",
            eyebrow: "Seven rounds",
            rows: [
              { label: "Spain", value: "May 7–9" },
              { label: "Portugal", value: "Oct 1–3" },
              { label: "Japan", value: "Oct 15–17" },
              { label: "Malaysia", value: "Oct 22–24" },
              { label: "Indonesia", value: "Oct 29–31" },
              { label: "Australia, Adelaide", value: "Nov 12–14" },
              { label: "Valencia", value: "Nov 26–28" },
              REGISTER_INTEREST
            ],
            note: "The store takes your details but isn't selling yet."
          }
        ]
      }
    ],
    "how-the-sales-phases-work": [
      {
        type: "cards",
        title: "Three kinds of sale",
        columns: 3,
        cards: [
          {
            title: "Presale and general sale",
            eyebrow: "Monaco E-Prix",
            rows: [
              {
                label: "Presale",
                value: "For club members and past buyers"
              },
              {
                label: "General sale",
                value: "Opened on December 9, 2026 at 16:00 CET"
              }
            ]
          },
          {
            title: "Early-bird windows",
            eyebrow: "Imola and Fuji",
            rows: [
              {
                label: "How it works",
                value: "Discounted early prices before the regular price"
              },
              {
                label: "To do",
                value: "Check the end date on the seller's page"
              }
            ]
          },
          {
            title: "Sign-up and register-interest lists",
            eyebrow: "MotoGP and Formula E",
            rows: [
              {
                label: "How it works",
                value: "The store and the form take your details"
              },
              {
                label: "Not given",
                value: "Neither shows when sales will open"
              }
            ]
          }
        ]
      }
    ],
    "before-a-round-opens": [
      {
        type: "steps",
        title: "Before a round opens",
        steps: [
          {
            title: "Sign up",
            text: "Sign up on the official page for the round you want."
          },
          {
            title: "Save the date",
            text: "Save the date in your calendar, using the dates in the tables above."
          },
          {
            title: "Pick your day and seat",
            text: "Decide which day you want to go, and which kind of seat."
          },
          {
            title: "Decide where you'll stay",
            text: "Decide where you'll stay, and check the cancellation terms before you book."
          }
        ]
      }
    ],
    "the-next-dates-to-watch": [
      {
        type: "timeline",
        title: "Dates to watch",
        stops: [
          {
            when: "Wednesday, December 9, 2026, 16:00 CET",
            what: "Monaco E-Prix general sale opened"
          },
          {
            when: "December 31, 2026",
            what: "Imola's first early-bird prices ended",
            detail: "The second phase started on January 1, 2027",
            highlight: false
          },
          {
            when: "January 11, 2027",
            what: "Mexico City E-Prix ticket prices rise",
            detail: "According to Formula E's page",
            highlight: true
          },
          {
            when: "April 5, 2027",
            what: "Imola WEC prices rise again"
          }
        ]
      }
    ]
  }
}
