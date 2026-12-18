import type { SiteCopy } from "@/config/site-copy"
import { SERIES } from "@/config/series"
import {
  SERIES_FACTS_CHECKED_ON,
  seriesSeason
} from "@/data/series-season-facts"
import { COMPARE_MAX, COMPARE_ROW_LABELS } from "@/lib/race-compare-rows"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import { TICKET_TILE_LABELS } from "@/lib/race-tile"

export type SiteFaqLink = { href: string; label: string }

export type SiteFaqItem = {
  question: string
  /** Plain text, so the page and its FAQ markup say the same thing. */
  answer: string
  links?: readonly SiteFaqLink[]
}

export type SiteFaqSection = {
  id: string
  title: string
  blurb: string
  items: readonly SiteFaqItem[]
}

/** What each ticket label on a race page means. */
export const TICKET_LABEL_MEANINGS: readonly {
  label: string
  meaning: string
}[] = [
  {
    label: TICKET_TILE_LABELS.on_sale,
    meaning: "The official seller is selling tickets for this race."
  },
  {
    label: TICKET_TILE_LABELS.waitlist,
    meaning: "The seller is taking names, but tickets are not on general sale."
  },
  {
    label: TICKET_TILE_LABELS.register_interest,
    meaning:
      "The seller has a sign-up page for news of the sale. Tickets are not on general sale."
  },
  {
    label: TICKET_TILE_LABELS.renewals_or_presale_only,
    meaning:
      "Only existing ticket holders, or buyers in a presale, can buy right now."
  },
  {
    label: TICKET_TILE_LABELS.coming_soon,
    meaning: "The seller has not opened sales for this race yet."
  },
  {
    label: TICKET_TILE_LABELS.sold_out,
    meaning: "The official seller shows no tickets left."
  }
]

function joinList(items: readonly string[]): string {
  if (items.length <= 2) return items.join(" and ")
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`
}

function seasonSizes(): string {
  return joinList(
    SERIES.flatMap(entry => {
      const season = seriesSeason(entry.slug)
      return season
        ? [`${entry.name} has ${season.count} ${season.countNoun}`]
        : []
    })
  )
}

/**
 * Every question on the FAQ page. Questions that already live in the site
 * copy are reused as they are, so the answers cannot drift apart.
 */
export function buildSiteFaq(copy: SiteCopy): SiteFaqSection[] {
  const checked = formatIsoCalendarDay(SERIES_FACTS_CHECKED_ON)
  const byQuestion = (
    items: readonly { question: string; answer: string }[],
    question: string
  ): SiteFaqItem => {
    const item = items.find(entry => entry.question === question)
    if (!item) throw new Error(`Missing site copy question: ${question}`)
    return item
  }
  const planning = copy.faqPlanning
  const coverage = copy.faqCoverage

  return [
    {
      id: "coverage",
      title: "Coverage",
      blurb:
        "Which series and seasons are on the site, and what a circuit page holds.",
      items: [
        {
          ...byQuestion(coverage, "Which championships do you cover?"),
          links: [{ href: "/series", label: "All five series" }]
        },
        {
          question: "Which seasons are on the site?",
          answer: `The 2027 calendars for all five series, as each series publishes them (checked ${checked}): ${seasonSizes()}. Each series page lists its venues and dates.`,
          links: [{ href: "/series", label: "Series and their 2027 seasons" }]
        },
        {
          ...byQuestion(
            coverage,
            "Can I see what a grandstand is like before I buy?"
          ),
          links: [{ href: "/circuits", label: "Circuit guides" }]
        },
        {
          question: "What is on a circuit page?",
          answer:
            "Getting there, the nearest airports, where to stay and what to know before you go, one circuit at a time. Where there is a grandstand guide for the circuit, it links from the page.",
          links: [{ href: "/circuits", label: "Browse circuits" }]
        }
      ]
    },
    {
      id: "tickets",
      title: "Tickets and ticket status",
      blurb: "Who sells the tickets, and what the labels and dates mean.",
      items: [
        byQuestion(planning, "Where do I get tickets?"),
        byQuestion(planning, "Who am I buying from?"),
        {
          question: "What do the ticket labels mean?",
          answer: `${TICKET_LABEL_MEANINGS.map(entry => `${entry.label}: ${entry.meaning}`).join(" ")} The label is the one the official seller showed on the day it was checked.`,
          links: [
            {
              href: "/guides/f1-2027-ticket-on-sale-dates",
              label: "F1 2027 on-sale dates"
            }
          ]
        },
        {
          question: "How current is a ticket status?",
          answer:
            "A status is what the official seller's own page showed on the date written beside it. Sellers can change it at any time, so confirm on the seller's page before you pay."
        },
        {
          question: "Does the site say when a status was checked?",
          answer:
            'Yes. The ticket line on a race page ends with the date the status was checked, such as "checked November 28, 2026".'
        },
        byQuestion(planning, "Is my ticket real?"),
        byQuestion(planning, "What if the race is moved or cancelled?")
      ]
    },
    {
      id: "sources",
      title: "Sources, dates and photographs",
      blurb:
        "Where the facts and pictures come from, and how they are written.",
      items: [
        {
          question: "Where do the dates, prices and facts come from?",
          answer:
            "From the official series calendar, the circuit, or the ticket seller's own page. Pages name the source and the date it was checked. The 2027 season figures on the series pages come from each series' own calendar.",
          links: [{ href: "/series", label: "See the season sources" }]
        },
        {
          question: "Why can a price differ from what I see at the seller?",
          answer:
            "Prices are the \"from\" price the seller showed on the date checked, in the seller's own currency. They change, so the seller's page is the price that counts."
        },
        {
          question: "How are dates and distances written?",
          answer:
            "Dates are month first, such as May 15, 2027, and ranges read July 9–11, 2027. Distances give miles with kilometres beside them."
        },
        {
          question: "Where do the photographs come from?",
          answer:
            "From Wikimedia Commons and other sources, and only where the file page shows a licence that allows reuse. Each photograph is credited under the picture with its photographer and licence, and the photographs are listed on the image credits page.",
          links: [{ href: "/image-credits", label: "Image credits" }]
        },
        {
          question:
            "Why does a circuit page sometimes show a map, not a photograph?",
          answer:
            "A photograph has to show the actual venue and carry a licence we can use. Where none has been found, the page shows a locator map instead of a picture of a different place."
        }
      ]
    },
    {
      id: "planning",
      title: "Planning tools and your trips",
      blurb: "What the tools do and when you need an account.",
      items: [
        byQuestion(planning, "What can I do on PitLane Travel?"),
        {
          question: "How does Compare races work?",
          answer: `Add up to ${COMPARE_MAX} races and the table shows ${joinList(COMPARE_ROW_LABELS.map(label => label.toLowerCase()))} side by side.`,
          links: [{ href: "/races/compare", label: "Compare races" }]
        },
        {
          question: "Do I need an account?",
          answer:
            "Not to read the calendar, circuit pages, guides or the compare tool. Saving trips and the trip budget need you to sign in.",
          links: [{ href: "/plan", label: "Plan your trip" }]
        },
        byQuestion(planning, "How do I contact someone?")
      ]
    },
    {
      id: "travel",
      title: copy.faqTravelCategory,
      blurb: "Flights, hotels and getting to the circuit.",
      items: copy.faqTravel
    }
  ]
}

/** schema.org FAQPage markup for the same questions and answers. */
export function buildFaqJsonLd(sections: readonly SiteFaqSection[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: sections.flatMap(section =>
      section.items.map(item => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer }
      }))
    )
  }
}
