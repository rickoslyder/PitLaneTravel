import type { GuidePresentation } from "@/lib/guide-presentation"

const SILVERSTONE = "silverstone-circuit"
const SPA = "circuit-de-spa-francorchamps"
const RED_BULL_RING = "red-bull-ring"

/**
 * F1 tickets after you buy. Every figure is from the guide's own copy: the
 * official F1 ticket store's terms, Silverstone's terms, refund policy and
 * help pages, Spa-Francorchamps' terms of sale and the Red Bull Ring's
 * ticket terms, as cited there.
 */
export const f1TicketsAfterYouBuyPresentation: GuidePresentation = {
  hero: {
    kind: "venues",
    title: "Three circuits, three sets of terms",
    caption:
      "What the sellers' own pages say about passing a ticket on. Checked December 7, 2026.",
    venues: [
      {
        photo: {
          circuitSlug: SILVERSTONE,
          alt: "The Wing pit building at Silverstone, with a red Formula 1 car passing on the pit straight"
        },
        eyebrow: "Silverstone Tickets app",
        title: "Silverstone",
        badge: "Transfer in the app",
        rows: [
          { label: "Accept within", value: "48 hours" },
          { label: "Each ticket", value: "Can be transferred twice at most" }
        ],
        href: "/circuits/silverstone-circuit"
      },
      {
        photo: {
          circuitSlug: SPA,
          alt: "Aerial view of the Spa-Francorchamps paddock and pit buildings, with the track climbing towards Eau Rouge between grass banks and forest"
        },
        eyebrow: "Terms of sale",
        title: "Spa-Francorchamps",
        badge: "No transfer feature described",
        rows: [
          {
            label: "Checks",
            value: "The organiser may check the ID of a ticket holder"
          }
        ],
        href: "/circuits/circuit-de-spa-francorchamps"
      },
      {
        photo: {
          circuitSlug: RED_BULL_RING,
          alt: "An aerial view of the Red Bull Ring and its pit buildings, with forested hills behind"
        },
        eyebrow: "The official pages differ",
        title: "Red Bull Ring",
        badge: "Check with the promoter",
        rows: [],
        href: "/circuits/red-bull-ring"
      }
    ]
  },
  facts: [
    {
      label: "Change your mind",
      value: "Not refundable",
      note: "The F1 ticket store says all sales are final",
      sources: ["The F1 ticket store says all sales are final"]
    },
    {
      label: "Give a ticket to a friend",
      value: "Official transfer only",
      note: "Where it is switched on for your race",
      sources: [
        "Use the seller's official transfer feature, where it is switched on for your race, and charge no more than the price you paid"
      ]
    },
    {
      label: "Sell a ticket",
      value: "Official resale only",
      note: "A ticket sold elsewhere can be cancelled, with no refund",
      sources: [
        "Only through an official resale platform, if the seller has one",
        "they can cancel a ticket sold anywhere else, with no refund"
      ]
    },
    {
      label: "Race cancelled",
      value: "Cash refund",
      note: "Less payment processing costs and shipping fees",
      sources: [
        "The F1 ticket store's default is a cash refund of the total price, less payment processing costs and shipping fees"
      ]
    },
    {
      label: "Sunday at Silverstone",
      value: "Up to 100 per cent back",
      note: "By how far the race leader gets",
      sources: [
        "Sunday, by how far the race leader gets",
        "fewer than two laps without a safety car or virtual safety car, or no race: 100 per cent back"
      ]
    }
  ],
  afterHeading: {
    "at-a-glance": [
      {
        type: "cards",
        title: "If this happens",
        columns: 3,
        cards: [
          {
            title: "You can't go",
            rows: [
              { label: "Refund", value: "Not refundable" },
              { label: "Official terms", value: "All sales are final" }
            ]
          },
          {
            title: "You want to give a ticket to a friend",
            rows: [
              {
                label: "Route",
                value:
                  "The seller's official transfer feature, where it is switched on for your race"
              },
              { label: "Price", value: "No more than the price you paid" }
            ]
          },
          {
            title: "You want to sell a ticket",
            rows: [
              {
                label: "Route",
                value:
                  "Only through an official resale platform, if the seller has one"
              },
              {
                label: "Elsewhere",
                value: "The ticket can be cancelled, with no refund"
              }
            ]
          },
          {
            title: "The race is cancelled",
            rows: [
              {
                label: "Default",
                value:
                  "A cash refund of the total price, less payment processing costs and shipping fees"
              }
            ]
          },
          {
            title: "The programme changes",
            rows: [
              {
                label: "Refund",
                value:
                  "No refund unless the change fundamentally alters the event"
              }
            ]
          },
          {
            title: "A site offers tickets you can't trace",
            rows: [
              {
                label: "Treat it as",
                value: "A scam until proven otherwise"
              }
            ]
          }
        ]
      }
    ],
    "do-this-when-your-tickets-arrive": [
      {
        type: "steps",
        steps: [
          {
            title: "Check every ticket",
            text: "Tell the seller promptly about any error in the event, name, date, category or quantity."
          },
          {
            title: "Put the tickets on your phone",
            text: "You are responsible for having a compatible device to show at the gate."
          },
          {
            title: "Know who the named ticket holder is",
            text: "Each ticket lets one named person attend."
          },
          {
            title: "Keep your confirmation",
            text: "If a ticket is lost, deleted or compromised, contact customer support as soon as you can."
          },
          {
            title: "Read the promoter's terms for your race",
            text: "Breaking them can mean refused entry or removal without a refund."
          }
        ]
      }
    ],
    "if-you-cant-go": [
      {
        type: "steps",
        title: "If you can't go",
        steps: [
          {
            title: "Contact the seller that issued the ticket first",
            text: "Ask whether an official transfer or resale feature exists for your race."
          },
          {
            title: "Check the refund terms",
            text: "Do it before you pay for anything else."
          }
        ]
      }
    ],
    "giving-a-ticket-to-someone-else": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "Transfers are allowed, but only the official way. Passing a ticket on any other way breaks the terms."
      },
      {
        type: "cards",
        title: "Passing a ticket on, seller by seller",
        columns: 2,
        cards: [
          {
            title: "F1 ticket store",
            eyebrow: "Official transfer feature",
            rows: [
              {
                label: "Where",
                value:
                  "Where it's switched on for your race and the promoter allows it"
              },
              { label: "Price", value: "No more than the ticket's face value" },
              {
                label: "Packages",
                value: "Only with the whole package"
              },
              { label: "Cut-off", value: "Before any cut-off the event sets" }
            ]
          },
          {
            title: "Silverstone",
            eyebrow: "British Grand Prix",
            photo: {
              circuitSlug: SILVERSTONE,
              slot: "photo-overview",
              alt: "Fans on a grass bank at Silverstone watching cars on the circuit, with grandstands across the track"
            },
            rows: [
              {
                label: "How",
                value:
                  "Transfer in the Silverstone Tickets app, with the other person's email address"
              },
              {
                label: "To accept",
                value: "Under Transfers within 48 hours, or it goes back to you"
              },
              {
                label: "Keep",
                value:
                  "At least one ticket must stay in the account of the person who booked"
              }
            ]
          },
          {
            title: "Spa-Francorchamps",
            eyebrow: "Terms of sale",
            photo: {
              circuitSlug: SPA,
              slot: "photo-overview",
              alt: "Aerial view of Circuit de Spa-Francorchamps winding through the forests and fields of the Ardennes"
            },
            rows: [
              {
                label: "Transfer feature",
                value: "The terms don't describe one"
              },
              {
                label: "Forbidden",
                value:
                  "To resell tickets or get them from a third party for commercial reasons"
              }
            ]
          },
          {
            title: "Red Bull Ring",
            eyebrow: "Two official pages",
            photo: {
              circuitSlug: RED_BULL_RING,
              slot: "photo-overview",
              alt: "The Red Bull Ring's start-finish straight and grandstands seen from the hillside, with mountains behind"
            },
            rows: [
              {
                label: "2027 event terms",
                value:
                  "Tickets are strictly non-transferable and not for resale"
              },
              {
                label: "Ticket shop FAQ",
                value: '"Yes, you are welcome to pass on the tickets"'
              },
              {
                label: "Before you rely on it",
                value: "Check with the promoter"
              }
            ]
          }
        ]
      }
    ],
    "if-the-race-is-cancelled-moved-or-stopped-early": [
      {
        type: "bars",
        title: "Silverstone's refund ladder for a Sunday ticket",
        caption:
          "Silverstone's refund policy for the British Grand Prix, by how far the race leader gets. Bars are scaled to a full refund.",
        groups: [
          {
            title: "Sunday: percentage of the ticket refunded",
            bars: [
              {
                label: "No race, or fewer than two laps without a safety car",
                value: 100,
                display: "100 per cent back",
                emphasis: true
              },
              {
                label: "Two laps up to under 25 per cent of race distance",
                value: 75,
                display: "75 per cent back"
              },
              {
                label: "25 per cent up to under 50 per cent",
                value: 50,
                display: "50 per cent back"
              },
              {
                label: "50 per cent up to under 75 per cent",
                value: 25,
                display: "25 per cent back"
              },
              { label: "75 per cent or more", value: 0, display: "No refund" }
            ]
          },
          {
            title: "Share of the whole price, by day",
            bars: [
              {
                label: "Four-day ticket: Thursday",
                value: 12.5,
                display: "12.5 per cent"
              },
              {
                label: "Four-day ticket: Friday",
                value: 12.5,
                display: "12.5 per cent"
              },
              {
                label: "Four-day ticket: Saturday",
                value: 25,
                display: "25 per cent"
              },
              {
                label: "Four-day ticket: Sunday",
                value: 50,
                display: "50 per cent"
              },
              {
                label: "Three-day ticket: Friday",
                value: 15,
                display: "15 per cent"
              },
              {
                label: "Three-day ticket: Saturday",
                value: 30,
                display: "30 per cent"
              },
              {
                label: "Three-day ticket: Sunday",
                value: 55,
                display: "55 per cent"
              }
            ]
          }
        ]
      },
      {
        type: "cards",
        title: "If the race is cancelled, by seller",
        columns: 3,
        cards: [
          {
            title: "F1 ticket store",
            rows: [
              {
                label: "Default",
                value: "Cash back to your original payment method"
              },
              {
                label: "Not covered",
                value: "Your travel, accommodation or other costs"
              }
            ]
          },
          {
            title: "Silverstone",
            rows: [
              {
                label: "Date changes",
                value:
                  "Tickets are issued for the new date, with no refund or exchange for that reason"
              }
            ]
          },
          {
            title: "Spa-Francorchamps",
            rows: [
              {
                label: "Organiser cancels 40 days or more before",
                value: "It refunds the amount paid including VAT"
              },
              {
                label: "Within 40 days",
                value: "No refund can be demanded"
              }
            ]
          },
          {
            title: "Red Bull Ring",
            rows: [
              {
                label: "If it is cancelled",
                value:
                  "Tickets will only be exchanged or refunded if the event is cancelled"
              },
              {
                label: "Not refunded",
                value:
                  "The booking fee, and shipping if the tickets have already been sent"
              }
            ]
          }
        ]
      }
    ],
    "how-to-spot-a-ticket-scam": [
      {
        type: "checklist",
        title: "Red flags",
        groups: [
          {
            heading: "F1's red flags",
            tone: "no",
            items: [
              "Persistent or unsolicited sales emails, often from a site you don't remember registering with",
              "Heavily discounted race tickets",
              'A rush about the "last remaining tickets"',
              "Grammar mistakes on the website, email or social message",
              "Odd sender addresses, or free webmail addresses instead of business ones",
              "A request to chat on social media or WhatsApp and send money to a bank account",
              "Any claimed backing from the FIA. The FIA regulates the sport and doesn't sell tickets"
            ]
          },
          {
            heading: "Citizens Advice: don't buy if",
            tone: "no",
            items: [
              "The site is selling tickets that aren't officially on sale yet",
              "It would be hard to contact the company, for instance if all you can find is a PO Box and a mobile number",
              "The address doesn't start with https"
            ]
          },
          {
            heading: "Genuine tickets come from",
            tone: "yes",
            items: ["Formula1.com", "Race promoters", "Appointed agents"]
          }
        ]
      }
    ]
  }
}
