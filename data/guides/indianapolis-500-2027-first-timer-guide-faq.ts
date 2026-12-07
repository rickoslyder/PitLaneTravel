import { INDY_500_FIRST_TIMER_FACTS } from "@/data/guides/indianapolis-500-2027-first-timer-guide-facts"

export const indianapolis5002027FirstTimerFaq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What time should I arrive for the Indianapolis 500?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Be at the gate nearest your seat before 10:00 local time. Allow at least 45 minutes to get through the gate and to your seat."
      }
    },
    {
      "@type": "Question",
      name: "What time does the race start?",
      acceptedAnswer: {
        "@type": "Answer",
        text: 'The speedway says "around 12:30" local time. The 2027 start time isn\'t confirmed. In 2026 it was scheduled for 12:30 and the green flag came at 12:45.'
      }
    },
    {
      "@type": "Question",
      name: "Can I buy parking?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The parking page shows a banner saying 2027 Race Day parking is sold out. In the same table, some lots (Lot 1C, the bus lot and motorcycle parking) still showed Buy Now. Check the official parking page. Checked December 7, 2026. Paid shuttles run from the airport and a downtown lot, and those passes are on sale."
      }
    },
    {
      "@type": "Question",
      name: "Can I bring a cooler?",
      acceptedAnswer: {
        "@type": "Answer",
        text: `Yes, up to ${INDY_500_FIRST_TIMER_FACTS["indy-500-cooler-size"]}. No glass.`
      }
    },
    {
      "@type": "Question",
      name: "Can I bring beer?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Beer and wine in non-glass containers are allowed in a permitted cooler. Whether spirits are allowed isn't stated."
      }
    },
    {
      "@type": "Question",
      name: "Can I leave and come back in?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Not listed yet. The speedway doesn't state a re-entry rule."
      }
    },
    {
      "@type": "Question",
      name: "How much are tickets?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "General admission on Race Day is US$55 now and US$70 at event-day pricing. It covers the infield mounds only. Reserved seats start at US$86."
      }
    },
    {
      "@type": "Question",
      name: "Are children free?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Children 15 and under are free in general admission with a paying adult. Reserved seats need a ticket at any age."
      }
    }
  ]
} as const
