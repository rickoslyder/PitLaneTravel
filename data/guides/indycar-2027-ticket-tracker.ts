/**
 * The 2027 IndyCar on-sale tracker, row by row, as checked on the official
 * sellers' pages on `INDYCAR_TRACKER_CHECKED_ON`.
 *
 * Every price, note and official name here is the wording published in
 * content/guides/indycar-2027-ticket-on-sale-dates.mdx, and a test keeps the
 * two in step. The race pages keep their own ticket status in
 * data/race-ticket-status.ts; this file adds the prices that status has no
 * room for. A price that neither the official pages
 * nor the ticket seller they link to shows stays null.
 */

export const INDYCAR_TICKET_STATUSES = [
  "on_sale",
  "renewals_or_presale_only",
  "coming_soon",
  "not_on_sale_yet",
  "sold_out"
] as const

export type IndycarTicketStatus = (typeof INDYCAR_TICKET_STATUSES)[number]

export type IndycarTicketCurrency = "USD" | "EUR" | "CAD"

/** Why a row has no price. `checkout_only`: on sale, no price published. */
export type IndycarPriceBlankReason = "checkout_only" | "not_on_sale"

export interface IndycarTrackerRow {
  round: number
  /** Short race name, as the tracker table writes it. */
  name: string
  /** Official event name from the guide. Absent where none is given. */
  officialName?: string
  /** True where the 2027 title is not confirmed. */
  titleUnconfirmed?: boolean
  raceSlug: string
  circuitSlug: string
  venue: string
  city: string
  /** ISO `YYYY-MM-DD` dates. */
  start: string
  end: string
  raceDay: string
  status: IndycarTicketStatus
  /** The guide's own status wording, where it says more than the chip. */
  statusNote?: string
  currency: IndycarTicketCurrency
  /** Face value. 0 means the seller says free. */
  lowestPrice: number | null
  /** True where the seller prints a "from" price. */
  lowestPriceFrom?: boolean
  /** How the guide qualifies a price read from a ticket listing. */
  listingNote?: string
  /** What the lowest price buys. */
  lowestBuys?: string
  lowestRaceDayPrice: number | null
  lowestRaceDayPriceFrom?: boolean
  /** Set where the race-day price buys more than race day, e.g. "three-day ticket". */
  lowestRaceDayPass?: string
  priceBlankReason?: IndycarPriceBlankReason
  priceBlankNote?: string
  raceDayBlankNote?: string
  sellerName: string
  sellerUrl: string
  checkedOn: string
}

export const INDYCAR_TRACKER_CHECKED_ON = "2026-12-13"

type Row = Omit<IndycarTrackerRow, "checkedOn">

const ROWS: readonly Row[] = [
  {
    round: 1,
    name: "St. Petersburg",
    officialName: "Firestone Grand Prix of St. Petersburg",
    raceSlug: "grand-prix-of-st-petersburg-2027-indycar-2027",
    circuitSlug: "streets-of-st-petersburg",
    venue: "Streets of St. Petersburg",
    city: "St. Petersburg, Florida",
    start: "2027-03-05",
    end: "2027-03-07",
    raceDay: "2027-03-07",
    status: "on_sale",
    currency: "USD",
    lowestPrice: 95,
    lowestBuys:
      "three-day general admission for an adult (Friday to Sunday, no reserved seat)",
    lowestRaceDayPrice: 95,
    lowestRaceDayPass: "three-day ticket",
    sellerName: "Official St. Petersburg ticket page",
    sellerUrl: "https://gpstpete.com/buy-tickets/ticket-options"
  },
  {
    round: 2,
    name: "Phoenix",
    officialName: "Würth 250",
    raceSlug: "indycar-at-phoenix-2027-indycar-2027",
    circuitSlug: "phoenix-raceway",
    venue: "Phoenix Raceway",
    city: "Avondale, Arizona",
    start: "2027-03-12",
    end: "2027-03-13",
    raceDay: "2027-03-13",
    status: "on_sale",
    currency: "USD",
    lowestPrice: 89,
    lowestBuys:
      "a two-day ticket: Saturday's NASCAR O'Reilly Series race and the IndyCar race, plus Sunday's NASCAR Cup race. This is a holiday offer until January 4, 2027.",
    lowestRaceDayPrice: null,
    raceDayBlankNote: "The Saturday-only price isn't on the track's page.",
    sellerName: "Official Phoenix ticket page",
    sellerUrl: "https://www.phoenixraceway.com/events/spring-cup-race/"
  },
  {
    round: 3,
    name: "Arlington",
    officialName: "Java House Grand Prix of Arlington",
    raceSlug: "grand-prix-of-arlington-2027-indycar-2027",
    circuitSlug: "streets-of-arlington",
    venue: "Streets of Arlington",
    city: "Arlington, Texas",
    start: "2027-03-19",
    end: "2027-03-21",
    raceDay: "2027-03-21",
    status: "on_sale",
    currency: "USD",
    lowestPrice: 20,
    lowestPriceFrom: true,
    lowestBuys: "Friday (March 19) general admission",
    lowestRaceDayPrice: 100,
    lowestRaceDayPriceFrom: true,
    sellerName: "Official Arlington ticket page",
    sellerUrl: "https://www.gparlington.com/buy-tickets/tickets-weekend"
  },
  {
    round: 4,
    name: "Barber Motorsports Park",
    officialName: "Children's of Alabama Indy Grand Prix",
    raceSlug: "indy-grand-prix-at-barber-2027-indycar-2027",
    circuitSlug: "barber-motorsports-park",
    venue: "Barber Motorsports Park",
    city: "Birmingham, Alabama",
    start: "2027-04-02",
    end: "2027-04-04",
    raceDay: "2027-04-04",
    status: "on_sale",
    currency: "USD",
    lowestPrice: null,
    lowestRaceDayPrice: null,
    priceBlankReason: "checkout_only",
    priceBlankNote:
      "Prices are inside the organiser's ticket store, which couldn't be read.",
    sellerName: "Official Barber ticket page",
    sellerUrl: "https://www.indyalabama.com/tickets/"
  },
  {
    round: 5,
    name: "Long Beach",
    officialName: "Acura Grand Prix of Long Beach",
    raceSlug: "grand-prix-of-long-beach-2027-indycar-2027",
    circuitSlug: "streets-of-long-beach",
    venue: "Streets of Long Beach",
    city: "Long Beach, California",
    start: "2027-04-16",
    end: "2027-04-18",
    raceDay: "2027-04-18",
    status: "on_sale",
    currency: "USD",
    lowestPrice: 59,
    lowestBuys: "Friday general admission with unreserved seating",
    lowestRaceDayPrice: 115,
    sellerName: "Official Long Beach ticket page",
    sellerUrl: "https://www.gplb.com/tickets"
  },
  {
    round: 6,
    name: "Kansas",
    titleUnconfirmed: true,
    raceSlug: "indycar-at-kansas-speedway-2027-indycar-2027",
    circuitSlug: "kansas-speedway",
    venue: "Kansas Speedway",
    city: "Kansas City, Kansas",
    start: "2027-05-07",
    end: "2027-05-08",
    raceDay: "2027-05-08",
    status: "on_sale",
    currency: "USD",
    lowestPrice: null,
    lowestRaceDayPrice: null,
    priceBlankReason: "checkout_only",
    priceBlankNote:
      "The track's pages don't show prices, and the ticket store couldn't be read.",
    sellerName: "Official Kansas ticket page",
    sellerUrl: "https://www.kansasspeedway.com/events/cup-spring/"
  },
  {
    round: 7,
    name: "Indianapolis road course",
    officialName: "Sonsio Grand Prix",
    raceSlug: "sonsio-grand-prix-2027-indycar-2027",
    circuitSlug: "indianapolis-motor-speedway-road-course",
    venue: "Indianapolis Motor Speedway road course",
    city: "Speedway, Indiana",
    start: "2027-05-14",
    end: "2027-05-15",
    raceDay: "2027-05-15",
    status: "on_sale",
    currency: "USD",
    lowestPrice: 25,
    lowestBuys:
      "Friday (May 14) general admission, for practice and qualifying",
    lowestRaceDayPrice: 35,
    sellerName: "Official Indianapolis road course ticket page",
    sellerUrl:
      "https://www.indianapolismotorspeedway.com/events/grandprix/buy-tickets/tickets-race-day"
  },
  {
    round: 8,
    name: "Indianapolis 500",
    officialName:
      "111th Running of the Indianapolis 500 presented by Gainbridge",
    raceSlug: "111th-running-of-the-indianapolis-500-2027-indycar-2027",
    circuitSlug: "indianapolis-motor-speedway",
    venue: "Indianapolis Motor Speedway",
    city: "Speedway, Indiana",
    start: "2027-05-18",
    end: "2027-05-30",
    raceDay: "2027-05-30",
    status: "on_sale",
    currency: "USD",
    lowestPrice: 20,
    lowestBuys: "Legends Day (Saturday, May 29) general admission",
    lowestRaceDayPrice: 55,
    sellerName: "Official Indianapolis 500 ticket page",
    sellerUrl:
      "https://www.indianapolismotorspeedway.com/events/indy500/buy-tickets/tickets-race-day"
  },
  {
    round: 9,
    name: "Detroit",
    officialName: "Chevrolet Detroit Grand Prix presented by Lear",
    raceSlug: "detroit-grand-prix-2027-indycar-2027",
    circuitSlug: "streets-of-detroit",
    venue: "Streets of Detroit",
    city: "Detroit, Michigan",
    start: "2027-06-04",
    end: "2027-06-06",
    raceDay: "2027-06-06",
    status: "renewals_or_presale_only",
    statusNote: "Applications only (renewals closed)",
    currency: "USD",
    lowestPrice: 0,
    lowestBuys:
      "Friday general admission seating in Grandstands 1 and 9 only, with no ticket and no paddock access",
    lowestRaceDayPrice: 70,
    sellerName: "Official Detroit ticket page",
    sellerUrl: "https://www.detroitgp.com/buy-tickets/tickets"
  },
  {
    round: 10,
    name: "Gateway (World Wide Technology Raceway)",
    titleUnconfirmed: true,
    raceSlug: "indy-at-world-wide-technology-raceway-2027-indycar-2027",
    circuitSlug: "world-wide-technology-raceway-gateway",
    venue: "World Wide Technology Raceway",
    city: "Madison, Illinois",
    start: "2027-06-12",
    end: "2027-06-13",
    raceDay: "2027-06-13",
    status: "on_sale",
    currency: "USD",
    lowestPrice: 45,
    lowestPriceFrom: true,
    listingNote: "current listing",
    lowestBuys:
      "The raceway's own pages don't print a price, but its \"Buy tickets now\" button goes to its official ticket seller.",
    lowestRaceDayPrice: null,
    raceDayBlankNote:
      "The listing doesn't say which days the US$45 ticket covers",
    sellerName: "Official Gateway ticket page",
    sellerUrl: "https://wwtraceway.com/"
  },
  {
    round: 11,
    name: "Road America",
    officialName: "XPEL Grand Prix INDYCAR Weekend",
    raceSlug: "grand-prix-at-road-america-2027-indycar-2027",
    circuitSlug: "road-america",
    venue: "Road America",
    city: "Elkhart Lake, Wisconsin",
    start: "2027-06-25",
    end: "2027-06-27",
    raceDay: "2027-06-27",
    status: "on_sale",
    currency: "USD",
    lowestPrice: 35,
    lowestBuys:
      "Thursday (June 24) general admission, with general parking, 7:00 AM–7:00 PM",
    lowestRaceDayPrice: 85,
    sellerName: "Official Road America ticket page",
    sellerUrl: "https://roadamerica.tixonlinenow.com/indycar/"
  },
  {
    round: 12,
    name: "Mid-Ohio",
    officialName: "The Honda Indy 200 at Mid-Ohio",
    raceSlug: "indy-at-mid-ohio-2027-indycar-2027",
    circuitSlug: "mid-ohio-sports-car-course",
    venue: "Mid-Ohio Sports Car Course",
    city: "Lexington, Ohio",
    start: "2027-07-02",
    end: "2027-07-04",
    raceDay: "2027-07-04",
    status: "on_sale",
    currency: "USD",
    lowestPrice: 55,
    lowestBuys:
      "Friday or Saturday general admission, advance price (standard US$65)",
    lowestRaceDayPrice: 65,
    sellerName: "Official Mid-Ohio ticket page",
    sellerUrl:
      "https://midohio.com/tickets/indycar/the-honda-indy-200-at-mid-ohio-indycar-tickets"
  },
  {
    round: 13,
    name: "Barcelona",
    raceSlug: "grand-prix-of-barcelona-2027-indycar-2027",
    circuitSlug: "circuit-de-barcelona-catalunya",
    venue: "Circuit de Barcelona-Catalunya",
    city: "Montmeló (Barcelona), Spain",
    start: "2027-07-16",
    end: "2027-07-18",
    raceDay: "2027-07-18",
    status: "on_sale",
    currency: "EUR",
    lowestPrice: 95,
    lowestBuys: "a three-day ticket for El Mirador",
    lowestRaceDayPrice: null,
    raceDayBlankNote: "Only three-day tickets are priced.",
    sellerName: "Official IndyCar Barcelona ticket site",
    sellerUrl: "https://indycarbarcelona.circuitcat.com/en/home/"
  },
  {
    round: 14,
    name: "Portland",
    officialName: "OnlyBulls Grand Prix of Portland",
    raceSlug: "grand-prix-of-portland-2027-indycar-2027",
    circuitSlug: "portland-international-raceway",
    venue: "Portland International Raceway",
    city: "Portland, Oregon",
    start: "2027-07-30",
    end: "2027-08-01",
    raceDay: "2027-08-01",
    status: "not_on_sale_yet",
    currency: "USD",
    lowestPrice: null,
    lowestRaceDayPrice: null,
    priceBlankReason: "not_on_sale",
    priceBlankNote: "No date is published.",
    sellerName: "Official Portland ticket page",
    sellerUrl: "https://raceportland.com/indycar/tickets-2/indycar-pricing"
  },
  {
    round: 15,
    name: "Markham",
    officialName: "Ontario Honda Dealers Indy at Markham",
    raceSlug: "indy-at-markham-2027-indycar-2027",
    circuitSlug: "streets-of-markham",
    venue: "Streets of Markham",
    city: "Markham, Ontario",
    start: "2027-08-13",
    end: "2027-08-15",
    raceDay: "2027-08-15",
    status: "not_on_sale_yet",
    currency: "CAD",
    lowestPrice: null,
    lowestRaceDayPrice: null,
    priceBlankReason: "not_on_sale",
    priceBlankNote: "All prices will be in Canadian dollars.",
    sellerName: "Official Markham ticket page",
    sellerUrl: "https://www.hondaindy.com/tickets/"
  },
  {
    round: 16,
    name: "Milwaukee, race 1",
    officialName: "Snap-on INDYCAR Weekend",
    raceSlug: "milwaukee-mile-race-1-2027-indycar-2027",
    circuitSlug: "milwaukee-mile",
    venue: "Milwaukee Mile",
    city: "West Allis, Wisconsin",
    start: "2027-08-27",
    end: "2027-08-29",
    raceDay: "2027-08-28",
    status: "not_on_sale_yet",
    currency: "USD",
    lowestPrice: null,
    lowestRaceDayPrice: null,
    priceBlankReason: "not_on_sale",
    priceBlankNote:
      "Anyone can buy weekend passes and single-day tickets from February 19, 2027 at 10:00 AM Central Time.",
    sellerName: "Official Milwaukee ticket page",
    sellerUrl: "https://wistatefair.com/wsfp/indycar-landing-page"
  },
  {
    round: 17,
    name: "Milwaukee, race 2",
    officialName: "Snap-on INDYCAR Weekend",
    raceSlug: "milwaukee-mile-race-2-2027-indycar-2027",
    circuitSlug: "milwaukee-mile",
    venue: "Milwaukee Mile",
    city: "West Allis, Wisconsin",
    start: "2027-08-27",
    end: "2027-08-29",
    raceDay: "2027-08-29",
    status: "not_on_sale_yet",
    currency: "USD",
    lowestPrice: null,
    lowestRaceDayPrice: null,
    priceBlankReason: "not_on_sale",
    priceBlankNote:
      "Renewals run February 12–18, 2027, and anyone can buy from February 19, 2027 at 10:00 AM Central Time.",
    sellerName: "Official Milwaukee ticket page",
    sellerUrl: "https://wistatefair.com/wsfp/indycar-landing-page"
  },
  {
    round: 18,
    name: "Monterey (Laguna Seca)",
    raceSlug: "grand-prix-of-monterey-2027-indycar-2027",
    circuitSlug: "weathertech-raceway-laguna-seca",
    venue: "WeatherTech Raceway Laguna Seca",
    city: "Monterey, California",
    start: "2027-09-03",
    end: "2027-09-05",
    raceDay: "2027-09-05",
    status: "on_sale",
    currency: "USD",
    lowestPrice: 40,
    lowestBuys: "a Friday (September 3) grounds and paddock pass for an adult",
    lowestRaceDayPrice: 110,
    sellerName: "Official Laguna Seca ticket page",
    sellerUrl: "https://tickets.weathertechraceway.com/categories/indycar"
  }
]

export const INDYCAR_2027_TRACKER: readonly IndycarTrackerRow[] = ROWS.map(
  row => ({ ...row, checkedOn: INDYCAR_TRACKER_CHECKED_ON })
)
