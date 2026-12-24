import type { GuidePresentation } from "@/lib/guide-presentation"

/**
 * Chinese Grand Prix 2027. Every figure is from the guide's own copy: the
 * Formula 1 calendar and schedule, the F1 ticket store and the promoter's
 * pages, as cited there.
 *
 * The hero is the race card's photograph of the round, the same credited
 * picture the race page shows.
 */
export const chineseGrandPrix2027Presentation: GuidePresentation = {
  hero: {
    kind: "venue",
    photo: {
      circuitSlug: "shanghai-international-circuit",
      raceSlug: "chinese-grand-prix-2027-f1-2027",
      raceCard: true,
      alt: "Two Formula 1 cars on the grid at Shanghai International Circuit"
    }
  },
  facts: [
    {
      label: "Dates",
      value: "April 16–18, 2027",
      note: "Round 5 of the season",
      sources: ["from April 16–18, 2027, as round 5 of the Formula 1 season"]
    },
    {
      label: "Race",
      value: "Sunday, April 18, 15:00",
      note: "Local time. A standard weekend with no Sprint",
      sources: [
        "with the race on Sunday, April 18 at 15:00 local time",
        "It is a standard weekend with no Sprint"
      ]
    },
    {
      label: "Tickets",
      value: "Waitlist open",
      note: "No 2027 sale date or prices",
      sources: [
        "the official F1 ticket store is taking waitlist sign-ups",
        "has not published a 2027 sale date or prices"
      ]
    },
    {
      label: "Promoter",
      value: "Juss Sports",
      note: "Each ticket is registered to a visitor's passport",
      sources: [
        "the promoter, Juss Sports",
        "with each ticket registered to a visitor's passport"
      ]
    },
    {
      label: "2027 rules",
      value: "Not published",
      note: "The 2026 rules are shown, labelled as 2026",
      sources: [
        "The 2027 terms have not been published (checked December 23, 2026)",
        "the promoter's ticketing guidelines said"
      ]
    },
    {
      label: "Circuit",
      value: "5.451 km, 16 turns",
      note: "About 3.4 miles, in Jiading District",
      sources: [
        "The circuit is 5.451 km (about 3.4 miles) long with 16 turns",
        "Shanghai International Circuit in Jiading District"
      ]
    }
  ]
}
