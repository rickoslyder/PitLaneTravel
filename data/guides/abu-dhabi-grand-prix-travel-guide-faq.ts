type FaqAnswer = {
  "@type": "Answer"
  text: string
}

type FaqQuestion = {
  "@type": "Question"
  name: string
  acceptedAnswer: FaqAnswer
}

type NineQuestions = readonly [
  FaqQuestion,
  FaqQuestion,
  FaqQuestion,
  FaqQuestion,
  FaqQuestion,
  FaqQuestion,
  FaqQuestion,
  FaqQuestion,
  FaqQuestion
]

/**
 * Schema.org FAQPage. The nine-question tuple is the stand-in for a
 * schema-dts FAQPage type: TypeScript rejects a different count or shape.
 */
export type AbuDhabiGuideFaqPage = {
  "@context": "https://schema.org"
  "@type": "FAQPage"
  mainEntity: NineQuestions
}

export const abuDhabiGrandPrixTravelGuideFaq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "When is the Abu Dhabi Grand Prix?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The 2027 Abu Dhabi Grand Prix is on December 10–12, 2027, at Yas Marina Circuit, and it will be a Sprint weekend. Session times haven't been announced yet. The 2026 race was held on Sunday, December 6, 2026, as the final round of the season. Dates checked against formula1.com on November 29, 2026; check there before you book."
      }
    },
    {
      "@type": "Question",
      name: "Where should I stay for the Abu Dhabi Grand Prix?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Stay on Yas Island if you can afford it and find a room. You were closest to the circuit and avoided the worst of the post-race traffic. Downtown Abu Dhabi is the middle option, with more choice and a taxi or bus 190 ride to Yas. Dubai usually has the most hotel choice, but it adds a much longer transfer each day, which matters after a late-finishing race."
      }
    },
    {
      "@type": "Question",
      name: "How do I get to Yas Marina Circuit?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "By taxi or ride-hail, by bus 190 from Abu Dhabi Bus Station, or by car to Yas Mall (paid parking) and then the race-weekend shuttle, which the transport authority ran from there in 2025. The 2027 plan hasn't been announced yet. From Dubai, take the bus from Al Ghubaiba to Abu Dhabi Bus Station, then route 190, or go by road."
      }
    },
    {
      "@type": "Question",
      name: "How much are Abu Dhabi GP tickets?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "2027 prices haven't been published yet. General admission is on a waitlist on the official F1 ticket store. For a guide to the price range: in 2026, most F1 Tickets grandstands had sold out by November 16, 2026, including West, North Straight, West Straight and Abu Dhabi Hill, and the official promoter site listed the South Grandstand from AED 2,095. Check prices on the official sites before you buy."
      }
    },
    {
      "@type": "Question",
      name: "Is the Abu Dhabi Grand Prix good for a first race?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "It can be, if you want an easy, warm-weather weekend where the hotels, circuit and evening concerts are close together on one island. The trade-offs are a long-haul flight from the UK, prices at the top end of the calendar, and a championship that is sometimes already settled by the final round. If you want a cheaper first race closer to home, see our guide to choosing your first race."
      }
    },
    {
      "@type": "Question",
      name: "Did the 2026 race go ahead?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. It was held as scheduled, on Sunday, December 6, 2026. The 2027 race is on the official F1 calendar for December 10–12, 2027."
      }
    },
    {
      "@type": "Question",
      name: "How do I get back from Yas Marina after the race?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Fan reports from 2024–2025 describe long waits at Yas Mall for taxis and ride-hail. Plan your exit in advance: stay for the concert, eat on the island, or agree a pick-up point away from the main gates."
      }
    },
    {
      "@type": "Question",
      name: "Can I do the Abu Dhabi GP as a day trip from Dubai?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Fans reported roughly 1 to 1.5 hours each way by car (2024–2025); we found no official time. Expect a late return, and keep bookings refundable."
      }
    },
    {
      "@type": "Question",
      name: "Can I go to Qatar and Abu Dhabi on one trip?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. In 2027 the races are back to back: Qatar on December 3–5 and Abu Dhabi on December 10–12. In 2026 they were a week apart (November 29 and December 6). Dates are subject to the official F1 calendar, so book flexible or refundable travel."
      }
    }
  ]
} as const satisfies AbuDhabiGuideFaqPage
