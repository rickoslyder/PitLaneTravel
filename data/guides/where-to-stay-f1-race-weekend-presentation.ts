import type { GuidePresentation } from "@/lib/guide-presentation"

/**
 * Where to stay for a Grand Prix weekend. Every figure is from the guide's
 * own copy: Citizens Advice, Booking.com's terms and the official F1
 * ticketing terms, as cited there. The hero pairs each kind of base with a
 * photograph the site already holds of such a place.
 */
export const whereToStayF1RaceWeekendPresentation: GuidePresentation = {
  hero: {
    kind: "venues",
    title: "Five kinds of base, five race-weekend places",
    caption:
      "Each photograph shows a campsite, a town, a city circuit or an airport from this site's circuit guides.",
    venues: [
      {
        photo: {
          guidePhoto: "camping-at-silverstone",
          alt: "Camping beside the Silverstone circuit"
        },
        title: "Camping on the circuit's own site",
        rows: [
          { label: "Best for", value: "Short walk, atmosphere, early start" }
        ],
        note: "Litchlake Farm camping grounds, beside the Silverstone circuit."
      },
      {
        photo: {
          guidePhoto: "town-at-sachsenring",
          alt: "A small town in Saxony"
        },
        title: "A village or small town near the circuit",
        rows: [{ label: "Best for", value: "Short transfer" }],
        note: "Hohenstein-Ernstthal, the Sachsenring's town."
      },
      {
        photo: {
          circuitSlug: "albert-park-circuit",
          slot: "photo-getting-there",
          alt: "A green and yellow tram on a street beside trees and a level crossing, in Albert Park, Melbourne"
        },
        title: "A larger nearby town with a station or shuttle",
        rows: [{ label: "Best for", value: "Most readers" }],
        note: "A tram on Canterbury Road, Albert Park, Melbourne."
      },
      {
        photo: {
          circuitSlug: "albert-park-circuit",
          alt: "Albert Park lake and circuit seen from a city tower, with Melbourne's rooftops in the foreground"
        },
        title: "The nearest big city",
        rows: [{ label: "Best for", value: "Food, flights home, flexibility" }],
        note: "Albert Park and its lake, seen from central Melbourne."
      },
      {
        photo: {
          circuitSlug: "autodromo-internacional-do-algarve",
          slot: "photo-getting-there",
          alt: "Passengers with luggage outside the curved glass front of an airport terminal"
        },
        title: "An airport hotel",
        rows: [{ label: "Best for", value: "A very early flight home" }],
        note: "Faro Airport, in the Algarve."
      }
    ]
  },
  facts: [
    {
      label: "Start with",
      value: "Your exit plan",
      note: "How you get in, how you get home, which nights you need",
      sources: ["Pick your base from your exit plan, not the map"]
    },
    {
      label: "Book",
      value: "A cancellable rate",
      note: "Until your dates, flights and tickets are certain",
      sources: ["Choose a cancellable rate"]
    },
    {
      label: "14-day cancellation right",
      value: "Does not apply",
      note: "To rooms booked for specific dates, says Citizens Advice",
      sources: [
        "you do not get a 14-day cancellation right for accommodation booked for specific dates"
      ]
    },
    {
      label: "Race cancelled",
      value: "The hotel's terms decide",
      note: "F1's ticketing company is not liable for accommodation",
      sources: ["Whether you get a hotel refund depends on the hotel"]
    },
    {
      label: "Through Booking.com",
      value: "Your contract is with the property",
      note: "Booking.com is not a contractual party",
      sources: ["Booking.com is not a contractual party"]
    }
  ],
  afterHeading: {
    "start-from-your-ticket-not-the-map": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "The useful question is not “which hotel looks nicest on a map”. It is how your ticket days, your way into the circuit and your way home after the race fit together."
      },
      {
        type: "cards",
        title: "The five kinds of base",
        columns: 3,
        cards: [
          {
            title: "Camping on the circuit's own site",
            eyebrow: "Base",
            rows: [
              {
                label: "Best for",
                value: "Short walk, atmosphere, early start"
              },
              {
                label: "Watch out for",
                value:
                  "Camping usually excludes the race ticket; pitch rules; weather"
              },
              { label: "How to check", value: "The circuit's own camping page" }
            ]
          },
          {
            title: "A village or small town near the circuit",
            eyebrow: "Base",
            rows: [
              { label: "Best for", value: "Short transfer" },
              {
                label: "Watch out for",
                value:
                  "Small stock sells out first; taxis scarce after the race"
              },
              {
                label: "How to check",
                value: "Distance and transport on the circuit's own page"
              }
            ]
          },
          {
            title: "A larger nearby town with a station or shuttle",
            eyebrow: "Base",
            rows: [
              { label: "Best for", value: "Most readers" },
              {
                label: "Watch out for",
                value: "A longer exit on race evening; last trains"
              },
              {
                label: "How to check",
                value: "Timetables and the circuit's shuttle page"
              }
            ]
          },
          {
            title: "The nearest big city",
            eyebrow: "Base",
            rows: [
              { label: "Best for", value: "Food, flights home, flexibility" },
              {
                label: "Watch out for",
                value: "Daily transport costs; long journeys on a busy day"
              },
              {
                label: "How to check",
                value: "A dated journey plan for race morning and evening"
              }
            ]
          },
          {
            title: "An airport hotel",
            eyebrow: "Base",
            rows: [
              { label: "Best for", value: "A very early flight home" },
              { label: "Watch out for", value: "The race-day journey in" },
              {
                label: "How to check",
                value: "The airport transfer time on race evening"
              }
            ]
          }
        ]
      }
    ],
    "five-questions-to-answer-before-you-book": [
      {
        type: "steps",
        title: "Five questions to answer before you book",
        steps: [
          {
            title: "Getting in",
            text: "How will I get in on each day I have a ticket?"
          },
          {
            title: "Getting home",
            text: "How will I get home after the race (not just in), and when is the last train, shuttle or coach?"
          },
          {
            title: "Which nights",
            text: "Which nights do I need (the night after the race is often the one that matters)?"
          },
          {
            title: "Cancellation",
            text: "What does the cancellation policy say, and until when?"
          },
          {
            title: "Total cost",
            text: "What does it cost in total with transport?"
          }
        ]
      }
    ],
    "book-safely": [
      {
        type: "steps",
        steps: [
          {
            title: "Choose a cancellable rate",
            text: "Until you are certain of your dates, flights and tickets. A cheaper non-refundable room only makes sense once those are fixed, and only if you can afford to lose the money."
          },
          {
            title: "Save the confirmation and the policy page",
            text: "Keep the booking reference, the cancellation deadline and a copy of the terms as they appeared when you booked, not just a screenshot of the price."
          },
          {
            title: "Re-check the price as the date nears",
            text: "Move if a cancellable booking can be replaced by a better one. That only works if your first booking really can be cancelled free before the deadline."
          },
          {
            title: "Keep screenshots",
            text: "Of the rate, the cancellation window and any message from the hotel or booking site. If plans change, you will need that record."
          }
        ]
      }
    ],
    "if-the-hotel-cancels": [
      {
        type: "steps",
        title: "What to do",
        steps: [
          {
            title: "Get the cancellation in writing",
            text: "And ask for a full refund."
          },
          {
            title: "Keep receipts",
            text: "For any extra costs you then have to incur, such as a replacement room."
          },
          {
            title: "Write directly to the hotel",
            text: "With your booking reference, a clear account of what happened and copies of your evidence."
          },
          {
            title: "Booked through Booking.com? Write to the hotel as well",
            text: "The booking is directly with the accommodation provider. Write to the hotel as well as to the platform."
          }
        ]
      }
    ],
    "if-the-race-is-cancelled-or-moved": [
      {
        type: "callout",
        tone: "note",
        title: "A cancelled race does not cancel your room",
        text: "A cancelled or postponed Grand Prix does not automatically cancel your hotel. Whether you get a hotel refund depends on the hotel's own cancellation policy. That is why a cancellable rate is your protection, not the ticket."
      }
    ],
    "ticket-plus-hotel-deals": [
      {
        type: "cards",
        title: "Package or separate bookings",
        columns: 2,
        cards: [
          {
            title: "A package",
            eyebrow: "Two or more travel services, booked together",
            rows: [
              {
                label: "Likely a package if",
                value:
                  "You book two or more types of travel service for the same trip at the same time from a travel organiser"
              },
              {
                label: "If the company cancels",
                value: "You are entitled to a refund"
              },
              {
                label: "When",
                value:
                  "If the company cancels on or after July 1, 2018 you should get your money within 14 days"
              }
            ]
          },
          {
            title: "An independent traveller",
            eyebrow: "Separate contracts, booked yourself",
            rows: [
              {
                label: "How it happens",
                value:
                  "Booking the ticket and the hotel yourself, from different companies at different times"
              },
              {
                label: "If something goes wrong",
                value: "Compensation is harder to get"
              }
            ],
            note: "Ask the seller in writing, before you pay, what protection applies."
          }
        ]
      }
    ]
  }
}
