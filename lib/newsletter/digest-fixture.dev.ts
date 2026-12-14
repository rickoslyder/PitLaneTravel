import {
  DEFAULT_SENDER_ADDRESS,
  DEFAULT_SENDER_NAME,
  type WeeklyDigestEmailProps,
  type WeeklyDigestItem
} from "@/components/emails/newsletter-weekly-digest"
import { NEWSLETTER_POSTAL_ADDRESS } from "@/config/newsletter"
import { SITE_ORIGIN } from "@/lib/site-metadata"

export const DEV_WEEKLY_DIGEST_ITEMS: readonly WeeklyDigestItem[] = [
  {
    id: "dev-item-wec-sale-ending",
    changeType: "sale-ending",
    seriesKey: "wec",
    circuitKey: "circuit-de-la-sarthe",
    raceKey: "24-hours-of-le-mans-2027-wec-2027",
    headline:
      "24 Hours of Le Mans 2027 ACO member ticket window closes March 18, 2027",
    body: "The Automobile Club de l'Ouest confirmed that the early member allocation for general admission and camping passes closes at 17:00 CET on March 18, 2027.",
    pagePath: "/races/24-hours-of-le-mans-2027-wec-2027",
    pageLabel: "24 Hours of Le Mans 2027 race guide",
    officialSourceName: "24 Hours of Le Mans official ticketing",
    officialSourceUrl: "https://www.24h-lemans.com/en/tickets",
    sourceCheckedAt: "2027-03-11T09:00:00Z"
  },
  {
    id: "dev-item-f1-transport",
    changeType: "transport",
    seriesKey: "f1",
    circuitKey: "circuit-de-spa-francorchamps",
    raceKey: "belgian-grand-prix-2027-f1-2027",
    headline:
      "Spa-Francorchamps adds Verviers station rail shuttle for July 23–25, 2027",
    body: "Official race weekend shuttles will run every 15 minutes from Verviers-Central station, about 18 km (11 miles) north-west of the circuit, with pre-booked return passes.",
    pagePath: "/circuits/circuit-de-spa-francorchamps",
    pageLabel: "Circuit de Spa-Francorchamps circuit guide",
    officialSourceName: "Spa Grand Prix official transport",
    officialSourceUrl: "https://www.spagrandprix.com/en/access",
    sourceCheckedAt: "2027-03-11T08:30:00Z"
  },
  {
    id: "dev-item-f1-on-sale",
    changeType: "on-sale",
    seriesKey: "f1",
    circuitKey: "circuit-de-spa-francorchamps",
    raceKey: "belgian-grand-prix-2027-f1-2027",
    headline:
      "Belgian Grand Prix 2027 additional Gold grandstand seats on sale",
    body: "A second release of three-day Gold 3 and Gold 7 covered grandstand tickets opened on March 10, 2027 through the circuit's official ticket office.",
    pagePath: "/races/belgian-grand-prix-2027-f1-2027",
    pageLabel: "Belgian Grand Prix 2027 race guide",
    officialSourceName: "Spa Grand Prix official tickets",
    officialSourceUrl: "https://www.spagrandprix.com/en/tickets",
    sourceCheckedAt: "2027-03-11T08:45:00Z"
  },
  {
    id: "dev-item-f1-grandstands",
    changeType: "grandstands",
    seriesKey: "f1",
    circuitKey: "silverstone-circuit",
    raceKey: "british-grand-prix-2027-f1-2027",
    headline: "Silverstone adds covered seating rows to Club Corner for 2027",
    body: "Silverstone confirmed an expanded roof canopy covering the upper twelve rows of Club Corner ahead of the July 2–4, 2027 race weekend.",
    pagePath: "/circuits/silverstone-circuit/grandstands",
    pageLabel: "Silverstone Circuit grandstand guide",
    officialSourceName: "Silverstone official grandstand map",
    officialSourceUrl:
      "https://www.silverstone.co.uk/events/formula-1-british-grand-prix",
    sourceCheckedAt: "2027-03-10T16:20:00Z"
  },
  {
    id: "dev-item-motogp-date-moved",
    changeType: "date-moved",
    seriesKey: "motogp",
    circuitKey: "silverstone-circuit",
    raceKey: "grand-prix-of-great-britain-2027-motogp-2027",
    headline:
      "MotoGP British Grand Prix 2027 Friday practice times adjusted by 30 minutes",
    body: "FIM and Dorna published an updated provisional timetable moving Friday practice start times 30 minutes earlier for fans travelling into the centre of the circuit.",
    pagePath: "/races/grand-prix-of-great-britain-2027-motogp-2027",
    pageLabel: "Grand Prix of Great Britain 2027 race guide",
    officialSourceName: "MotoGP official calendar",
    officialSourceUrl: "https://www.motogp.com/en/calendar",
    sourceCheckedAt: "2027-03-11T07:15:00Z"
  },
  {
    id: "dev-item-indycar-hospitality",
    changeType: "hospitality-price",
    seriesKey: "indycar",
    circuitKey: "indianapolis-motor-speedway",
    raceKey: "111th-running-of-the-indianapolis-500-2027-indycar-2027",
    headline:
      "Indianapolis 500 2027 Hulman Terrace Club hospitality tier pricing published",
    body: "Indianapolis Motor Speedway published 2027 renewal and public pricing for Hulman Terrace Club suites ahead of the May 30, 2027 race.",
    pagePath: "/races/111th-running-of-the-indianapolis-500-2027-indycar-2027",
    pageLabel: "Indianapolis 500 2027 race guide",
    officialSourceName: "Indianapolis Motor Speedway",
    officialSourceUrl:
      "https://www.indianapolismotorspeedway.com/events/indy500",
    sourceCheckedAt: "2027-03-10T20:00:00Z"
  }
] as const

export const DEV_WEEKLY_DIGEST_FIXTURE: WeeklyDigestEmailProps = {
  issueKey: "weekly-2027-03-11",
  sendDate: new Date("2027-03-11T15:00:00Z"),
  items: DEV_WEEKLY_DIGEST_ITEMS,
  preferencesUrl: `${SITE_ORIGIN}/n/preferences/dev-preview-preferences-token-not-real`,
  unsubscribeUrl: `${SITE_ORIGIN}/n/unsubscribe/dev-preview-unsubscribe-token-not-real`,
  reasonForReceiving:
    "You received this Thursday weekly roundup because you subscribed to Formula 1, MotoGP, IndyCar and WEC updates on PitLane Travel.",
  postalAddress: NEWSLETTER_POSTAL_ADDRESS,
  senderName: DEFAULT_SENDER_NAME,
  senderAddress: DEFAULT_SENDER_ADDRESS
}
