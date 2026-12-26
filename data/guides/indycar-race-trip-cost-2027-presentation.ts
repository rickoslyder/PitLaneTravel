import type { GuidePresentation } from "@/lib/guide-presentation"

/**
 * How much an IndyCar race trip costs in 2027. The hero cards are the six
 * cheapest ranked trips in the guide's comparison table, in its order. Every
 * figure is from the guide's own copy. This guide has its own template, which
 * draws the hero and its own at-a-glance cards.
 */
export const indycarRaceTripCost2027Presentation: GuidePresentation = {
  hero: {
    kind: "venues",
    title: "The six cheapest ranked trips from New York",
    caption:
      "Budget tier: an economy flight, a race-day or weekend ticket, getting to the circuit and one hotel night. Fares were checked December 7, 2026 and will change.",
    venues: [
      {
        photo: {
          circuitSlug: "streets-of-detroit",
          indycarSlot: "hero",
          alt: "Detroit"
        },
        eyebrow: "Budget trip from New York",
        title: "Detroit",
        badge: "US$459",
        rows: [
          { label: "Dates", value: "June 4–6, 2027" },
          { label: "Budget ground", value: "US$240" }
        ],
        href: "/races/detroit-grand-prix-2027-indycar-2027"
      },
      {
        photo: {
          circuitSlug: "mid-ohio-sports-car-course",
          indycarSlot: "hero",
          alt: "Mid-Ohio"
        },
        eyebrow: "Budget trip from New York",
        title: "Mid-Ohio",
        badge: "US$554",
        rows: [
          { label: "Dates", value: "July 2–4, 2027" },
          { label: "Budget ground", value: "US$185" }
        ],
        href: "/races/indy-at-mid-ohio-2027-indycar-2027"
      },
      {
        photo: {
          circuitSlug: "indianapolis-motor-speedway-road-course",
          indycarSlot: "hero",
          alt: "Indianapolis road course"
        },
        eyebrow: "Budget trip from New York",
        title: "Indianapolis road course",
        badge: "US$565",
        rows: [
          { label: "Dates", value: "May 14–15, 2027" },
          { label: "Budget ground", value: "US$206" }
        ],
        href: "/races/sonsio-grand-prix-2027-indycar-2027"
      },
      {
        photo: {
          circuitSlug: "phoenix-raceway",
          indycarSlot: "hero",
          alt: "Phoenix"
        },
        eyebrow: "Budget trip from New York",
        title: "Phoenix",
        badge: "from US$709.80",
        rows: [
          { label: "Dates", value: "March 12–14, 2027" },
          { label: "Budget ground", value: "from US$343" }
        ],
        href: "/races/indycar-at-phoenix-2027-indycar-2027"
      },
      {
        photo: {
          circuitSlug: "road-america",
          indycarSlot: "hero",
          alt: "Road America"
        },
        eyebrow: "Budget trip from New York",
        title: "Road America",
        badge: "US$735",
        rows: [
          { label: "Dates", value: "June 24–27, 2027" },
          { label: "Budget ground", value: "US$316" }
        ],
        href: "/races/grand-prix-at-road-america-2027-indycar-2027"
      },
      {
        photo: {
          circuitSlug: "streets-of-arlington",
          indycarSlot: "hero",
          alt: "Arlington"
        },
        eyebrow: "Budget trip from New York",
        title: "Arlington",
        badge: "from US$816",
        rows: [
          { label: "Dates", value: "March 19–21, 2027" },
          { label: "Budget ground", value: "from US$237" }
        ],
        href: "/races/grand-prix-of-arlington-2027-indycar-2027"
      }
    ]
  }
}
