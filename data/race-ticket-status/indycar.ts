import type { RaceTicketStatusEntry } from "./types"

const CHECKED_ON_INDY_2027 = "2026-12-07"
const CHECKED_ON_STORES = "2026-12-15"

export const INDYCAR_TICKET_STATUS: Record<string, RaceTicketStatusEntry> = {
  "111th-running-of-the-indianapolis-500-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.indianapolismotorspeedway.com",
    sellerName: "Indianapolis Motor Speedway"
  },
  "grand-prix-of-long-beach-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://gplb.com/tickets",
    sellerName: "Acura Grand Prix of Long Beach ticket office"
  },
  "grand-prix-of-st-petersburg-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: "2026-12-15",
    sellerUrl: "https://www.gpstpete.com/buy-tickets/ticket-options",
    sellerName: "Firestone Grand Prix of St. Petersburg ticket page",
    singleDayOnSaleDate: "2027-01-07",
    singleDayOnSaleSourceUrl:
      "https://www.gpstpete.com/buy-tickets/ticket-options"
  },
  "indy-grand-prix-at-barber-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.indyalabama.com/ticket-types/",
    sellerName: "Children's of Alabama Indy Grand Prix ticket page"
  },
  "grand-prix-of-barcelona-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://indycarbarcelona.circuitcat.com",
    sellerName: "Circuit de Barcelona-Catalunya official ticket site"
  },
  "indy-at-mid-ohio-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl:
      "https://www.midohio.com/tickets-m/the-honda-indy-200-at-mid-ohio-indycar",
    sellerName: "Mid-Ohio Sports Car Course ticket page"
  },
  "indycar-at-kansas-speedway-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.kansasspeedway.com/events/cup-spring/",
    sellerName: "Kansas Speedway"
  },
  "indycar-at-phoenix-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.phoenixraceway.com/events/spring-cup-race/",
    sellerName: "Phoenix Raceway spring weekend tickets"
  },
  "grand-prix-of-arlington-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.gparlington.com/buy-tickets/ticket-prices",
    sellerName: "Java House Grand Prix of Arlington ticket prices"
  },
  "grand-prix-at-road-america-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://roadamerica.tixonlinenow.com/indycar/",
    sellerName: "Road America"
  },
  "indy-at-world-wide-technology-raceway-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.wwtraceway.com/tickets",
    sellerName: "World Wide Technology Raceway"
  },
  "sonsio-grand-prix-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl:
      "https://www.indianapolismotorspeedway.com/events/grandprix/buy-tickets/ticket-prices",
    sellerName: "Indianapolis Motor Speedway"
  },
  "grand-prix-of-monterey-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://tickets.weathertechraceway.com/",
    sellerName: "WeatherTech Raceway Laguna Seca ticket office"
  },
  "detroit-grand-prix-2027-indycar-2027": {
    status: "register_interest",
    checkedOn: "2026-12-13",
    label: "Apply now (renewals closed, public sale mid-January 2027)",
    chipLabel: "Apply now",
    sellerUrl: "https://www.detroitgp.com/buy-tickets/renew",
    sellerName: "Chevrolet Detroit Grand Prix ticket applications"
  },
  "grand-prix-of-portland-2027-indycar-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON_STORES,
    label: "Not on sale yet",
    sellerUrl: "https://raceportland.com/indycar/tickets-2/indycar-pricing",
    sellerName: "Race Portland"
  },
  "indy-at-markham-2027-indycar-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON_STORES,
    label: "Not on sale yet",
    sellerUrl: "https://www.hondaindy.com/",
    sellerName: "Ontario Honda Dealers Indy at Markham"
  },
  "milwaukee-mile-race-1-2027-indycar-2027": {
    status: "coming_soon",
    checkedOn: "2026-12-21",
    label: "Not on sale yet (public sale opens February 19, 2027)",
    sellerUrl: "https://wistatefair.com/wsfp/indycar-weekend-ticket-schedule/",
    sellerName: "Wisconsin State Fair Park"
  },
  "milwaukee-mile-race-2-2027-indycar-2027": {
    status: "coming_soon",
    checkedOn: "2026-12-21",
    label: "Not on sale yet (public sale opens February 19, 2027)",
    sellerUrl: "https://wistatefair.com/wsfp/indycar-weekend-ticket-schedule/",
    sellerName: "Wisconsin State Fair Park"
  }
}
