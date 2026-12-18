/**
 * What a venue's own pages say about one 2027 Cup weekend, read on the day in
 * each `source.checkedOn`. A field the venue has not published is null or an
 * empty list, and the page then says so with the check date. Nothing here is
 * estimated: prices, start times, camping statuses and distances are copied as
 * the venue or the series writes them.
 *
 * One entry per weekend, keyed by the feed id of its Cup race. Add the next
 * venue by copying the Nashville entry and re-reading that venue's pages.
 */
import nashvilleHub from "@/content/circuit-hubs/nashville-superspeedway.json"
import type { NascarVenueGuide } from "@/lib/nascar/types"

const NASHVILLE_CHECKED_ON = "2026-12-15"
const NASHVILLE_SITE = "https://www.nashvillesuperspeedway.com"

// The Nashville circuit page already names the nearest airport and cites the
// weekend announcement. The airport card reads that entry, so the two pages
// cannot say different things.
const hubAirport = nashvilleHub.keyFacts.nearestAirports[0]
const hubAirportKm = Number(
  /(\d+(?:\.\d+)?)\s*km/.exec(hubAirport.distance)?.[1]
)

const nashvilleSource = (path: string, label = "Nashville Superspeedway") => ({
  url: `${NASHVILLE_SITE}${path}`,
  checkedOn: NASHVILLE_CHECKED_ON,
  label
})

export const NASCAR_VENUE_GUIDES: readonly NascarVenueGuide[] = [
  {
    // Cracker Barrel 400, Nashville Superspeedway, June 4–6, 2027.
    cupFeedId: 5714,
    startTimes: { cup: "6:00 PM Central Time", oreilly: null, truck: null },
    startTimeSource: nashvilleSource("/events/cracker-barrel-400/tickets/"),
    raceNames: {
      truck: "NASCAR CRAFTSMAN Truck Series Race",
      oreilly: "Sports Illustrated Resorts 250"
    },
    ticketsOnSale: true,
    ticketSource: nashvilleSource("/events/cracker-barrel-400/tickets/"),
    priceTable: {
      columns: ["Adult ticket", "Kids 12 and under", "Offers and extras"],
      rows: [
        {
          label: "Friday: CRAFTSMAN Truck Series race",
          dateText: "Friday, June 4",
          cells: [
            null,
            "Free with a ticketed adult. Limit 2 per adult, grandstands.",
            "Practice and qualifying, then the race."
          ],
          status: "on_sale"
        },
        {
          label: "Saturday: O'Reilly Auto Parts Series race",
          dateText: "Saturday, June 5",
          cells: [
            null,
            "Free with a ticketed adult. Limit 2 per adult, grandstands.",
            "Cup and O'Reilly practice and qualifying, then the Sports Illustrated Resorts 250."
          ],
          status: "on_sale"
        },
        {
          label: "Sunday: Cup Series race",
          dateText: "Sunday, June 6",
          cells: [
            null,
            "$10 with a ticketed adult. Limit 2 per adult, grandstands.",
            "College ticket $35 with a school-issued .edu email, including the Infield Honky Tonk. Family 4-Pack $150 for four mobile tickets."
          ],
          status: "on_sale"
        },
        {
          label: "Weekend package",
          dateText: "Friday to Sunday, June 4–6",
          cells: [
            null,
            null,
            "Friday, Saturday and Sunday races, plus practice and qualifying for all three series. Special pricing for military, first responders, teachers and other government service through GOVX."
          ],
          status: "on_sale"
        },
        {
          label: "Premium Plus",
          dateText: "Friday to Sunday, June 4–6",
          cells: [
            null,
            null,
            "Elevated grandstand over the start/finish line, with reserved parking, tip-up seats, elevator and restroom access, and food and drink options."
          ],
          status: "on_sale"
        }
      ],
      note: "The track lists adult prices at checkout, not on the page. Kids, college and family offers are as the track writes them.",
      source: nashvilleSource("/events/cracker-barrel-400/tickets/")
    },
    campingSource: nashvilleSource("/events/cracker-barrel-400/camping/"),
    campingNote:
      "Most areas open Wednesday, June 2 at 8 a.m. and close Monday, June 7 at 12 p.m.",
    positions: [
      { id: "frontstretch", label: "Frontstretch", note: "Past start/finish" },
      { id: "turn-1", label: "Turn 1", note: "Inside and outside the bend" },
      { id: "turn-2", label: "Turn 2", note: "Inside the bend" },
      { id: "backstretch", label: "Backstretch", note: "Along the fence" },
      { id: "turn-3", label: "Turn 3", note: "Inside the bend" },
      { id: "turn-4", label: "Turn 4", note: "Just outside the track" },
      { id: "bluff", label: "The Bluff", note: "Above the track" },
      { id: "main-gate", label: "Main gate", note: "Near the infield tunnel" }
    ],
    areas: [
      {
        id: "broadway",
        name: "Broadway Camping (Frontstretch)",
        positionId: "frontstretch",
        kind: "camping",
        availability: "limited",
        availabilityNote: "Front row sold out. Waitlist open.",
        facts: [
          "Electric only",
          "RV, 5th wheel, travel trailer or popup",
          "Site 25 feet by 50 feet",
          "Paved and gravel",
          "Power, water, pump-out, showers, ice"
        ],
        includes: "Four weekend tickets and four premium RV wristbands.",
        viewText: "Just past the start/finish line, with a view of the race."
      },
      {
        id: "trackside-honky-tonk",
        name: "Trackside Honky Tonk",
        positionId: "frontstretch",
        kind: "camping",
        availability: "waitlist",
        availabilityNote: "Waitlist only.",
        facts: [
          "Electric only",
          "RV, 5th wheel, travel trailer or popup",
          "Site 25 feet by 50 feet",
          "Gravel",
          "Power, water, pump-out, showers, ice",
          "Opens Friday, May 28 at 8 a.m."
        ],
        includes: "Four weekend tickets.",
        viewText: "Overlooks the track just past Turn 4."
      },
      {
        id: "turn-1-infield",
        name: "Turn 1 Infield Camping",
        positionId: "turn-1",
        kind: "camping",
        availability: "limited",
        availabilityNote: "Limited availability.",
        facts: [
          "Electric only",
          "RV, 5th wheel, travel trailer or popup",
          "Site 25 feet by 50 feet",
          "Gravel",
          "Power, water, pump-out, showers"
        ],
        includes:
          "Two weekend garage and pit passes, four premium RV wristbands and a welcome gift.",
        viewText: "Inside the Turn 1 bend, trackside."
      },
      {
        id: "fiddler-flats",
        name: "Fiddler Flats Camping (Turns 1 and 2)",
        positionId: "turn-1",
        kind: "camping",
        availability: "limited",
        availabilityNote: "Front row sold out. Waitlist open.",
        facts: [
          "Dry",
          "RV, 5th wheel, travel trailer or popup",
          "Site 25 feet by 50 feet",
          "Grass",
          "Showers, exclusive activities. Water, pump-out and ice cost extra.",
          "Opens Friday, May 28 at 8 a.m."
        ],
        viewText:
          "Views of the frontstretch and backstretch, close to the fan zone and main gate."
      },
      {
        id: "turn-2-infield",
        name: "Turn 2 Infield Camping",
        positionId: "turn-2",
        kind: "camping",
        availability: "limited",
        availabilityNote: "Limited availability.",
        facts: [
          "Dry",
          "RV, 5th wheel, travel trailer or popup",
          "Site 25 feet by 50 feet",
          "Grass",
          "Water, pump-out, showers"
        ],
        includes: "Four premium RV wristbands and a welcome gift.",
        viewText: "Inside the Turn 2 bend, trackside."
      },
      {
        id: "music-row",
        name: "Music Row Camping (Backstretch)",
        positionId: "backstretch",
        kind: "camping",
        availability: "limited",
        availabilityNote: "Front row sold out. Waitlist open.",
        facts: [
          "Dry",
          "RV, 5th wheel, travel trailer or popup",
          "Site 25 feet by 50 feet",
          "Gravel",
          "Water, pump-out, showers, ice"
        ],
        includes: "Four premium RV wristbands and a welcome gift.",
        viewText:
          "First row is close to the fence with an uninterrupted view. The second row has partial views of the whole track."
      },
      {
        id: "turn-3-infield",
        name: "Turn 3 Infield Camping",
        positionId: "turn-3",
        kind: "camping",
        availability: "limited",
        availabilityNote: "Limited availability.",
        facts: [
          "Electric only",
          "RV, 5th wheel, travel trailer or popup",
          "Site 25 feet by 50 feet",
          "Grass",
          "Water hookups, generator power, pump-out"
        ],
        includes:
          "One pump-out, two ice vouchers a day, one shower voucher, four pre-race track passes for Sunday and four premium RV wristbands.",
        viewText: "Inside the Turn 3 bend."
      },
      {
        id: "tent-camping",
        name: "Tent Camping",
        positionId: "turn-4",
        kind: "camping",
        availability: "on_sale",
        facts: [
          "Dry",
          "Tent",
          "Site 25 feet by 50 feet",
          "Grass",
          "Showers, exclusive activities"
        ],
        includes:
          "Unreserved sites in the Glade Family Campground, with a tow vehicle pass.",
        viewText: "Just outside the track near Turn 4 and the shower trailers."
      },
      {
        id: "lower-bluff",
        name: "Lower Bluff Camping",
        positionId: "bluff",
        kind: "camping",
        availability: "on_sale",
        availabilityNote: "New for 2027.",
        facts: [
          "Dry",
          "RV, 5th wheel, travel trailer or popup",
          "Site 25 feet by 50 feet",
          "Gravel",
          "Water, pump-out, showers, ice"
        ],
        includes: "Four premium RV wristbands and a welcome gift.",
        viewText: "Views of the whole track from atop “The Rock”."
      },
      {
        id: "bluff",
        name: "Bluff Camping",
        positionId: "bluff",
        kind: "camping",
        availability: "limited",
        availabilityNote: "Limited availability.",
        facts: [
          "Dry",
          "RV, 5th wheel, travel trailer or popup",
          "Site 25 feet by 50 feet",
          "Grass",
          "Water, pump-out, showers, ice"
        ],
        includes: "Four premium RV wristbands and a welcome gift.",
        viewText: "Views of the whole track from atop “The Rock”."
      },
      {
        id: "glade-1",
        name: "Glade Campground 1",
        positionId: "main-gate",
        kind: "camping",
        availability: "on_sale",
        facts: [
          "Dry",
          "RV, 5th wheel, travel trailer or popup",
          "Site 25 feet by 50 feet",
          "Grass",
          "Showers, exclusive activities. Water, pump-out and ice cost extra."
        ],
        includes:
          "The largest camping lot, near the infield tunnel and main gate.",
        viewText: null
      },
      {
        id: "glade-family",
        name: "Glade Family Campground",
        positionId: "main-gate",
        kind: "camping",
        availability: "on_sale",
        facts: [
          "Dry",
          "RV, 5th wheel, travel trailer or popup",
          "Site 25 feet by 50 feet",
          "Grass",
          "Showers, exclusive activities. Water, pump-out and ice cost extra."
        ],
        includes:
          "A family camping area near the infield tunnel and main gate, with a view of the haulers entering the infield.",
        viewText: null
      }
    ],
    airports: [
      {
        code: hubAirport.code,
        name: hubAirport.name,
        distanceKm: Number.isFinite(hubAirportKm) ? hubAirportKm : null,
        driveTimeText: null,
        note: "Hire a car or take a rideshare. Allow longer on race days.",
        source: {
          url: "https://www.nashvillesuperspeedway.com/fans/directions/",
          checkedOn: NASHVILLE_CHECKED_ON,
          label: "Nashville Superspeedway directions"
        }
      }
    ],
    tailgating: [
      {
        title: "Tailgate parking on The Bluff",
        body: "Park in a prime spot and set up your tailgate on The Bluff with a view of the track. The spaces are oversized and limited, and the track says to book early. Sold with an event ticket.",
        facts: [
          "June 4–6, 2027",
          "Space 25 feet by 40 feet",
          "Sold with an event ticket"
        ]
      },
      {
        title: "Weekend and daily reserved parking",
        body: "A reserved space close to the track for quick access to the gate. Sold with an event ticket and limited.",
        facts: ["June 4–6, 2027", "Sold with an event ticket"]
      },
      {
        title: "General parking and traffic plan",
        body: "The track's traffic plan lists no at-track parking charge. After the race, the I-840 ramps to State Route 452 close for an hour and infield traffic is held for at least an hour. Rideshare drop-off is outside Turn 2 at 400 Victory Lane Drive.",
        facts: [
          "No at-track parking charge",
          "Use I-840 exit 65, not exit 61",
          "Rideshare to 400 Victory Lane Drive"
        ]
      }
    ],
    gettingThereSource: {
      url: "https://www.nashvillesuperspeedway.com/fans/directions/",
      checkedOn: NASHVILLE_CHECKED_ON,
      label: "Nashville Superspeedway directions"
    }
  }
]
