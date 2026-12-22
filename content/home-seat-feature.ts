/**
 * The home page's "Know your seat" example. Prices are Race Day reserved seats
 * from the speedway's 2027 price table, as listed on the race page's venue
 * content. They step up through the three sales windows.
 */
export const HOME_SEAT_FEATURE = {
  raceSlug: "111th-running-of-the-indianapolis-500-2027-indycar-2027",
  venueSlug: "indianapolis-motor-speedway",
  checkedAt: "2026-12-07",
  sourceUrl: "https://www.indianapolismotorspeedway.com",
  /** Last day of the first and second price windows. */
  windowEnds: ["2027-01-03", "2027-02-28"],
  picks: [
    {
      label: "First time",
      stand: "Tower Terrace",
      view: "Pit side, with benches that have backs. A rare comfort here.",
      prices: ["from US$134", "from US$139", "from US$144"]
    },
    {
      label: "Best value",
      stand: "North Vista",
      view: "Among the cheapest open stands, on the north short chute. No cover, no seat backs.",
      prices: ["from US$86", "from US$91", "from US$96"]
    },
    {
      label: "Pit stops",
      stand: "J Stand",
      view: "Faces pit lane, so the stops happen right in front of you.",
      prices: ["US$128", "from US$134", "US$139"]
    }
  ]
} as const
