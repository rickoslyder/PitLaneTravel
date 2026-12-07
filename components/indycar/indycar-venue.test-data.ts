import type { IndyCarVenue } from "@/content/indycar-venues/types"

/** A made-up venue for render tests. It is not in the registry. */
export const FIXTURE_SLUG = "fixture-speedway"

export const FIXTURE_VENUE: IndyCarVenue = {
  slug: FIXTURE_SLUG,
  name: "Fixture Speedway",
  status: "built",
  eventName: "Fixture 200 Presented by Example",
  weekend: { start: "2027-07-16", end: "2027-07-18" },
  raceDays: ["2027-07-17", "2027-07-18"],
  atAGlance: {
    trackType: {
      value: "road course",
      sourceUrl: "https://example.com/track"
    },
    lengthKm: { value: 5.807, sourceUrl: "https://example.com/length" },
    turns: { value: 14, sourceUrl: "https://example.com/turns" },
    laps: { value: 55, sourceUrl: "https://example.com/laps" },
    raceDistanceKm: {
      value: 321.9,
      sourceUrl: "https://example.com/distance"
    },
    firstIndyCarRace: { value: "1984", sourceUrl: "https://example.com/first" },
    capacityNote: {
      value: "About 60,000 on race day",
      sourceUrl: "https://example.com/capacity"
    },
    ticketsFromText: {
      value: "From $45 for a general admission day",
      sourceUrl: "https://example.com/tickets"
    },
    kidsPolicyText: {
      value: "Children 12 and under are free with an adult",
      sourceUrl: "https://example.com/kids"
    }
  },
  whereToWatch: [
    {
      name: "Turn 1 Grandstand",
      view: "Turn 1 and the start",
      cover: "covered",
      sun: "Shade in the afternoon",
      priceBandText: "$$",
      bestFor: "First-time fans",
      sourceUrl: "https://example.com/stands/turn-1"
    },
    {
      name: "Hillside Lawn",
      view: "Back straight",
      cover: "uncovered",
      sun: "Full sun",
      priceBandText: "$",
      bestFor: "Groups on a budget",
      sourceUrl: "https://example.com/stands/hillside"
    },
    {
      name: "Pit Straight Club",
      cover: "partly covered",
      sourceUrl: "https://example.com/stands/club"
    },
    {
      name: "Infield Walk-up",
      sourceUrl: "https://example.com/stands/infield"
    }
  ],
  weekendSchedule: {
    scheduleStatusText: "Session times not yet published",
    days: [
      {
        date: "2027-07-16",
        label: "Practice",
        items: [
          { time: "10:30 a.m.", text: "Practice 1" },
          { text: "Paddock open" }
        ]
      },
      {
        date: "2027-07-17",
        label: "Race 1",
        items: [{ time: "2:00 p.m.", text: "Race 1" }]
      }
    ],
    sourceUrl: "https://example.com/schedule"
  },
  whatToBring: {
    allowed: ["Ear protection", "Sunscreen", "Soft-sided cooler"],
    notAllowed: ["Glass bottles", "Drones"],
    bagRule: "Bags up to 12 x 12 x 6 inches",
    sourceUrl: "https://example.com/policies"
  },
  gettingThereHighlights: [
    {
      title: "Park and walk",
      text: "Lots open at 7 a.m. and are a 10 minute walk from the gates.",
      sourceUrl: "https://example.com/parking"
    }
  ],
  fanTips: [
    {
      text: "Arrive before 9 a.m. for the shortest gate queues.",
      sourceLabel: "Venue visitor guide",
      sourceUrl: "https://example.com/tips",
      dated: "2027-05-12"
    }
  ],
  faq: [
    {
      question: "Can I bring a cooler to the IndyCar race?",
      answer: "Yes, a soft-sided cooler that fits the bag rule."
    },
    {
      question: "Is there parking?",
      answer: "Yes, on site, on a first-come basis."
    }
  ],
  sources: [
    {
      label: "Fixture Speedway visitor guide",
      url: "https://example.com/guide",
      checkedOn: "2027-05-12"
    }
  ],
  photos: [
    {
      src: "/images/fixture.webp",
      srcSet: "/images/fixture-640.webp 640w, /images/fixture.webp 1280w",
      width: 1280,
      height: 720,
      alt: "Cars through the first corner",
      author: "Example Photographer",
      sourcePageUrl: "https://example.com/photo",
      credit: "Example Photographer, CC BY 4.0",
      creditHtml:
        '<a href="https://example.com/photo">Example Photographer</a>, CC BY 4.0',
      licence: "CC BY 4.0",
      licenceUrl: "https://creativecommons.org/licenses/by/4.0/"
    }
  ]
}

/** The same venue with nothing built. */
export const FIXTURE_PENDING: IndyCarVenue = {
  slug: FIXTURE_SLUG,
  name: "Fixture Speedway",
  status: "pending"
}
