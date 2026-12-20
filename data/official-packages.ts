/**
 * Official travel and hospitality packages for each 2027 Formula 1 race.
 *
 * Every entry comes from the seller's own page: F1 Experiences (the official
 * Formula 1 experience programme), the circuit or promoter, or the official
 * F1 hospitality store. Prices are the "from" price exactly as each seller
 * showed it on the date below, in the seller's currency. Links are plain
 * https links to the seller, with no affiliate or tracking parameters.
 */

export const PACKAGES_CHECKED_ON = "Nov 28, 2026"
export const PACKAGES_CHECKED_ON_ISO = "2026-11-28"

export type PackageAccess = "on-sale" | "deposit-only" | "waitlist-only"

export interface OfficialPackageOffer {
  seller: string
  name: string
  includes: string[]
  /** As shown by the seller, in its currency; null when no price is public. */
  priceFrom: string | null
  url: string
  /** Packages this seller lists for the race with a public price. */
  count?: number
}

export interface OfficialPackageRace {
  round: number
  name: string
  country: string
  circuit: string
  city: string
  dates: string
  /**
   * Circuit slug used for the venue photograph. The grandstand comparison
   * link shows only where the circuit has a grandstand guide.
   */
  circuitSlug: string | null
  /** F1 Experiences sale state for this race. */
  access: PackageAccess
  f1Experiences: {
    /** Priced packages listed for this race. */
    count: number
    /** The lowest-priced package, then the lowest-priced hospitality one. */
    offers: OfficialPackageOffer[]
    /** The race's page on F1 Experiences. */
    url: string | null
  }
  /** The circuit's or promoter's own packages with a public price. */
  circuitOffers: OfficialPackageOffer[]
  f1Hospitality:
    | (OfficialPackageOffer & { status: "on-sale" })
    | { status: "waitlist"; seller: string; name: string; url: string }
    | null
}

export const OFFICIAL_PACKAGE_RACES: readonly OfficialPackageRace[] = [
  {
    round: 1,
    name: "Bahrain Grand Prix",
    country: "Bahrain",
    circuit: "Bahrain International Circuit",
    city: "Sakhir",
    dates: "Mar 12–14, 2027",
    circuitSlug: "bahrain-international-circuit",
    access: "on-sale",
    f1Experiences: {
      count: 7,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Starter | Victory",
          includes: [
            "Thursday to Sunday",
            "Victory Grandstand",
            "Exclusive Aramco F1 Pit Lane Walk",
            "Guided Track Tour",
            "Championship Trophy Photo",
            "F1 Experiences Gift"
          ],
          priceFrom: "US$769",
          url: "https://f1experiences.com/2027-bahrain-grand-prix/starter-victory"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club | Beyon",
          includes: [
            "Friday to Sunday",
            "Beyon Grandstand",
            "Champions Club Hospitality",
            "Grid Walk + Championship Trophy Photo",
            "F1 Insider Appearances",
            "Guided F1 Paddock Tour"
          ],
          priceFrom: "US$3,519",
          url: "https://f1experiences.com/2027-bahrain-grand-prix/champions-club-beyon"
        }
      ],
      url: "https://f1experiences.com/2027-bahrain-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      status: "waitlist",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/bahrain/hospitality-f1-sakhir-waitlist",
      name: "Paddock Club and hospitality",
      seller: "F1 Hospitality (official F1 store)"
    }
  },
  {
    round: 2,
    name: "Saudi Arabian Grand Prix",
    country: "Saudi Arabia",
    circuit: "Jeddah Corniche Circuit",
    city: "Jeddah",
    dates: "Mar 19–21, 2027",
    circuitSlug: "jeddah-corniche-circuit",
    access: "on-sale",
    f1Experiences: {
      count: 5,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Starter",
          includes: [
            "Thursday to Sunday",
            "Choose Your Grandstand",
            "Main Grandstand A",
            "Central Grandstand B",
            "Exclusive Aramco F1 Pit Lane Walk",
            "Guided Track Tour"
          ],
          priceFrom: "US$1,149",
          url: "https://f1experiences.com/2027-saudi-arabian-grand-prix/starter"
        },
        {
          seller: "F1 Experiences",
          name: "Paddock Club | F1 Experiences Suite",
          includes: [
            "Friday to Sunday",
            "F1 Experiences Paddock Club",
            "F1 Experiences Paddock Club Hospitality",
            "Aramco F1 Pit Lane Walk",
            "Guided F1 Paddock Tour",
            "F1 Insider Appearance"
          ],
          priceFrom: "US$10,579",
          url: "https://f1experiences.com/2027-saudi-arabian-grand-prix/paddock-club-f1-experiences-suite"
        }
      ],
      url: "https://f1experiences.com/2027-saudi-arabian-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      seller: "F1 Hospitality (official F1 store)",
      name: "F1 Paddock Club",
      includes: [
        "Friday to Sunday pass",
        "Pit lane walk and guided track tour where offered"
      ],
      priceFrom: "US$8,912.50",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/saudi-arabia/hospitality-f1-jeddah-corniche-circuit-by-f1",
      status: "on-sale"
    }
  },
  {
    round: 3,
    name: "Australian Grand Prix",
    country: "Australia",
    circuit: "Albert Park Circuit",
    city: "Melbourne",
    dates: "Apr 2–4, 2027",
    circuitSlug: "albert-park-circuit",
    access: "on-sale",
    f1Experiences: {
      count: 5,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Pit Entry | Rising Stars",
          includes: [
            "Friday to Sunday",
            "Pit Entry Viewing",
            "Pit Entry Hospitality",
            "3-Day F2/F3 Paddock Pass",
            "Support Race Garage Tour",
            "Support Race Grid Walk"
          ],
          priceFrom: "US$4,699",
          url: "https://f1experiences.com/2027-australian-grand-prix/pit-entry-rising-stars"
        }
      ],
      url: "https://f1experiences.com/2027-australian-grand-prix"
    },
    circuitOffers: [
      {
        seller: "Australian Grand Prix Corporation",
        name: "Lakeside Studio at Carousel",
        includes: ["Silver-tier hospitality, Friday to Sunday"],
        priceFrom: "A$2,450",
        url: "https://am.ticketmaster.com/f1au/buy/lakesidestudioatcarousel",
        count: 14
      },
      {
        seller: "AGPC Travel (official travel partner)",
        name: "Park Pass | Fox Classic Car Collection Package",
        includes: [
          "4-Day Park Pass (general admission)",
          "Entry to the Fox Classic Car Collection",
          "Central Melbourne hotel, 3 or 4 nights"
        ],
        priceFrom: "US$509.43",
        url: "https://travel.grandprix.com.au/park-pass/fox-classic-car-collection-package",
        count: 14
      }
    ],
    f1Hospitality: {
      status: "waitlist",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/australia/hospitality-f1-albert-park-waitlist",
      name: "Paddock Club and hospitality",
      seller: "F1 Hospitality (official F1 store)"
    }
  },
  {
    round: 4,
    name: "Japanese Grand Prix",
    country: "Japan",
    circuit: "Suzuka Circuit",
    city: "Suzuka",
    dates: "Apr 9–11, 2027",
    circuitSlug: "suzuka-international-racing-course",
    access: "on-sale",
    f1Experiences: {
      count: 5,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Hero",
          includes: [
            "Thursday to Sunday",
            "Multiple Grandstand Options",
            "Main Grandstand V2 or Grandstand B2",
            "Exclusive Aramco F1 Pit Lane Walk",
            "Guided Track Tour",
            "Championship Trophy Photo"
          ],
          priceFrom: "US$2,419",
          url: "https://f1experiences.com/2027-japanese-grand-prix/hero"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club",
          includes: [
            "Friday to Sunday",
            "Champions Club Viewing",
            "Champions Club Hospitality",
            "F1 Insider Appearances",
            "Grid Walk + Championship Trophy Photo",
            "Guided F1 Paddock Tour"
          ],
          priceFrom: "US$5,699",
          url: "https://f1experiences.com/2027-japanese-grand-prix/champions-club"
        }
      ],
      url: "https://f1experiences.com/2027-japanese-grand-prix"
    },
    circuitOffers: [
      {
        seller: "Suzuka Circuit",
        name: "Ferris Wheel Lounge",
        includes: ["Inside Ferris Wheel Fanzone, includes R seat ticket (T18)"],
        priceFrom: "¥600,000",
        url: "https://www.suzukacircuit.jp/f1/ticket/index.html",
        count: 4
      }
    ],
    f1Hospitality: {
      seller: "F1 Hospitality (official F1 store)",
      name: "House 44 at F1 Paddock Club",
      includes: [
        "Friday to Sunday pass",
        "Pit lane walk and guided track tour where offered"
      ],
      priceFrom: "US$16,775",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/japan/hospitality-f1-suzuka-by-f1",
      status: "on-sale"
    }
  },
  {
    round: 5,
    name: "Chinese Grand Prix",
    country: "China",
    circuit: "Shanghai International Circuit",
    city: "Shanghai",
    dates: "Apr 16–18, 2027",
    circuitSlug: "shanghai-international-circuit",
    access: "on-sale",
    f1Experiences: {
      count: 3,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Paddock Club | Audi Revolut F1 Team Suite",
          includes: [
            "Friday to Sunday",
            "Audi Revolut F1 Team Paddock Club",
            "Audi Revolut F1 Team Paddock Club Hospitality",
            "Pit Lane Walk",
            "Audi Revolut F1 Team Appearances",
            "Audi Revolut F1 Team Garage Tour"
          ],
          priceFrom: "US$9,790",
          url: "https://f1experiences.com/2027-chinese-grand-prix/paddock-club-audi-revolut-f1-team-suite"
        }
      ],
      url: "https://f1experiences.com/2027-chinese-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      seller: "F1 Hospitality (official F1 store)",
      name: "F1 Paddock Club",
      includes: [
        "Friday to Sunday pass",
        "Pit lane walk and guided track tour where offered"
      ],
      priceFrom: "US$6,000",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/china/hospitality-f1-shanghai-by-f1",
      status: "on-sale"
    }
  },
  {
    round: 6,
    name: "Miami Grand Prix",
    country: "United States",
    circuit: "Miami International Autodrome",
    city: "Miami Gardens",
    dates: "Apr 30–May 2, 2027",
    circuitSlug: "miami-international-autodrome",
    access: "on-sale",
    f1Experiences: {
      count: 8,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Miami Adventure Pass",
          includes: [
            "Friday to Sunday",
            "Multiple Grandstand Options",
            "Start/Finish 18-19 Grandstand",
            "Beach Grandstand",
            "Go City Essentials Pass",
            "Optional hotel: 4-night hotel (check-in Thursday, check-out Monday)"
          ],
          priceFrom: "US$1,499",
          url: "https://f1experiences.com/2027-miami-grand-prix/miami-adventure-pass"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club",
          includes: [
            "Friday to Sunday",
            "Champions Club",
            "Champions Club Hospitality",
            "Grid Walk + Championship Trophy Photo",
            "Guided F1 Paddock Tour",
            "F1 Experiences Gift"
          ],
          priceFrom: "US$6,999",
          url: "https://f1experiences.com/2027-miami-grand-prix/champions-club"
        }
      ],
      url: "https://f1experiences.com/2027-miami-grand-prix"
    },
    circuitOffers: [
      {
        seller: "Miami Grand Prix",
        name: "Hard Rock Beach Club Deck",
        includes: ["3-day hospitality ticket", "Turns 11-14"],
        priceFrom: "US$1,500",
        url: "https://f1miamigp.com/tickets/club",
        count: 6
      }
    ],
    f1Hospitality: {
      status: "waitlist",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/miami/hospitality-f1-miami-international-autodrome-waitlist",
      name: "Paddock Club and hospitality",
      seller: "F1 Hospitality (official F1 store)"
    }
  },
  {
    round: 7,
    name: "Canadian Grand Prix",
    country: "Canada",
    circuit: "Circuit Gilles Villeneuve",
    city: "Montréal",
    dates: "May 21–23, 2027",
    circuitSlug: "circuit-gilles-villeneuve",
    access: "on-sale",
    f1Experiences: {
      count: 11,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Flyer",
          includes: [
            "Friday to Sunday",
            "Multiple Grandstand Options",
            "Saint-Laurent Circuit Helicopter Tour",
            "Optional hotel: 4-night hotel (check-in Thursday, check-out Monday)",
            "Daily ground transfers with hotel packages"
          ],
          priceFrom: "US$1,499",
          url: "https://f1experiences.com/2027-canadian-grand-prix/flyer"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club 3-Days | Rouge",
          includes: [
            "Friday to Sunday",
            "Champions Club Rouge Viewing",
            "Champions Club Rouge Hospitality",
            "F1 Insider Appearances",
            "Grid Walk + Championship Trophy Photo",
            "Guided F1 Paddock Tour"
          ],
          priceFrom: "US$6,999",
          url: "https://f1experiences.com/2027-canadian-grand-prix/champions-club-3-days-rouge"
        }
      ],
      url: "https://f1experiences.com/2027-canadian-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      seller: "F1 Hospitality (official F1 store)",
      name: "House 44 at F1 Paddock Club",
      includes: [
        "Friday to Sunday pass",
        "Pit lane walk and guided track tour where offered"
      ],
      priceFrom: "US$14,000",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/canada/hospitality-f1-montreal-by-f1",
      status: "on-sale"
    }
  },
  {
    round: 8,
    name: "Monaco Grand Prix",
    country: "Monaco",
    circuit: "Circuit de Monaco",
    city: "Monte Carlo",
    dates: "Jun 4–6, 2027",
    circuitSlug: "circuit-de-monaco",
    access: "on-sale",
    f1Experiences: {
      count: 13,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Grandstand V & Trackside Yacht Access",
          includes: [
            "Friday to Sunday",
            "Grandstand V",
            "Trackside Yacht",
            "F1 Insider Appearance",
            "Optional hotel: 4-night hotel (check-in Thursday, check-out Monday)",
            "Daily ground transfers with hotel packages"
          ],
          priceFrom: "US$3,599",
          url: "https://f1experiences.com/2027-monaco-grand-prix/grandstand-v-trackside-yacht-access"
        }
      ],
      url: "https://f1experiences.com/2027-monaco-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      seller: "F1 Hospitality (official F1 store)",
      name: "Panoramic Fan's Club Terrace - Friday Pass",
      includes: [
        "Friday Pass",
        "Penthouse terrace, 15th floor of the Panorama building"
      ],
      priceFrom: "US$914.02",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/monaco/hospitality-f1-monte-carlo",
      status: "on-sale"
    }
  },
  {
    round: 9,
    name: "Portuguese Grand Prix",
    country: "Portugal",
    circuit: "Algarve International Circuit",
    city: "Portimão",
    dates: "Jun 18–20, 2027",
    circuitSlug: "autodromo-internacional-do-algarve",
    access: "on-sale",
    f1Experiences: {
      count: 10,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Starter",
          includes: [
            "Thursday to Sunday",
            "Multiple Grandstand Options",
            "Portimão Grandstand",
            "South Stand",
            "Exclusive Aramco F1 Pit Lane Walk",
            "Guided Track Tour"
          ],
          priceFrom: "US$1,349",
          url: "https://f1experiences.com/2027-portuguese-grand-prix/starter"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club",
          includes: [
            "Friday to Sunday",
            "Champions Club Viewing",
            "Champions Club Hospitality",
            "Grid Walk + Championship Trophy Photo",
            "Guided F1 Paddock Tour",
            "F1 Experiences Gift"
          ],
          priceFrom: "US$6,440",
          url: "https://f1experiences.com/2027-portuguese-grand-prix/champions-club"
        }
      ],
      url: "https://f1experiences.com/2027-portuguese-grand-prix"
    },
    circuitOffers: [
      {
        seller: "Portuguese Grand Prix",
        name: "Terrace at T15 (South Lounge) - 3 Days",
        includes: ["Turn 15 outdoor plaza, 3 days"],
        priceFrom: "US$1,311.15",
        url: "https://portugalf1gp.com/en/hospitality",
        count: 4
      }
    ],
    f1Hospitality: {
      status: "waitlist",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/portugal/hospitality-f1-portimao-waitlist",
      name: "Paddock Club and hospitality",
      seller: "F1 Hospitality (official F1 store)"
    }
  },
  {
    round: 10,
    name: "British Grand Prix",
    country: "United Kingdom",
    circuit: "Silverstone Circuit",
    city: "Silverstone",
    dates: "Jul 2–4, 2027",
    circuitSlug: "silverstone-circuit",
    access: "on-sale",
    f1Experiences: {
      count: 8,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Pit Lane",
          includes: [
            "Thursday to Sunday",
            "Multiple Grandstand Options",
            "Promoter Pit Lane Walk",
            "Inner Track Access",
            "VIP T1 Afterparty",
            "Optional hotel: 4-night hotel (check-in Thursday, check-out Monday)"
          ],
          priceFrom: "US$1,999",
          url: "https://f1experiences.com/2027-british-grand-prix/pit-lane"
        },
        {
          seller: "F1 Experiences",
          name: "F1 Experiences Lounge",
          includes: [
            "Friday to Sunday",
            "Multiple Grandstand Options",
            "F1 Experiences Lounge",
            "F1 Experiences Lounge Hospitality",
            "On-Track Championship Trophy Photo",
            "F1 Experiences Gift"
          ],
          priceFrom: "US$4,599",
          url: "https://f1experiences.com/2027-british-grand-prix/f1-experiences-lounge"
        }
      ],
      url: "https://f1experiences.com/2027-british-grand-prix"
    },
    circuitOffers: [
      {
        seller: "Silverstone",
        name: "Racing Green",
        includes: [
          "Single-day hospitality",
          "Wellington Straight, Aintree, The Loop, Village views",
          "Street food village"
        ],
        priceFrom: "£419",
        url: "https://www.silverstone.co.uk/events/formula-1-british-grand-prix/hospitality",
        count: 10
      }
    ],
    f1Hospitality: {
      seller: "F1 Hospitality (official F1 store)",
      name: "House 44 at F1 Paddock Club",
      includes: [
        "Friday to Sunday pass",
        "Pit lane walk and guided track tour where offered"
      ],
      priceFrom: "US$17,400",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/great-britain/hospitality-f1-silverstone-by-f1",
      status: "on-sale"
    }
  },
  {
    round: 11,
    name: "Austrian Grand Prix",
    country: "Austria",
    circuit: "Red Bull Ring",
    city: "Spielberg",
    dates: "Jul 9–11, 2027",
    circuitSlug: "red-bull-ring",
    access: "on-sale",
    f1Experiences: {
      count: 11,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Starter",
          includes: [
            "Thursday to Sunday",
            "Multiple Grandstand Options",
            "T10 Grandstand",
            "Red Bull F,G,H,I",
            "Red Bull J,K Grandstand",
            "Exclusive Aramco F1 Pit Lane Walk"
          ],
          priceFrom: "US$999",
          url: "https://f1experiences.com/2027-austrian-grand-prix/starter"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club 3-Days",
          includes: [
            "Friday to Sunday",
            "Champions Club Viewing",
            "Champions Club Hospitality",
            "F1 Insider Appearances",
            "Grid Walk + Championship Trophy Photo",
            "Guided F1 Paddock Tour"
          ],
          priceFrom: "US$4,919",
          url: "https://f1experiences.com/2027-austrian-grand-prix/champions-club"
        }
      ],
      url: "https://f1experiences.com/2027-austrian-grand-prix"
    },
    circuitOffers: [
      {
        seller: "Red Bull Ring",
        name: "Formula 1 Paddock Club Ticket",
        includes: [
          "Paddock Club, weekend, covered",
          "Pit lane walkabouts, support race paddock, guided track tours"
        ],
        priceFrom: "US$6,600",
        url: "https://tickets.redbullring.com/en/f1/f1-grand-prix-oesterreich-2027/paddockclub.html",
        count: 1
      }
    ],
    f1Hospitality: {
      seller: "F1 Hospitality (official F1 store)",
      name: "F1 Paddock Club",
      includes: [
        "Friday to Sunday pass",
        "Pit lane walk and guided track tour where offered"
      ],
      priceFrom: "US$6,600",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/austria/hospitality-f1-red-bull-ring-by-f1",
      status: "on-sale"
    }
  },
  {
    round: 12,
    name: "Belgian Grand Prix",
    country: "Belgium",
    circuit: "Circuit de Spa-Francorchamps",
    city: "Stavelot",
    dates: "Jul 23–25, 2027",
    circuitSlug: "circuit-de-spa-francorchamps",
    access: "on-sale",
    f1Experiences: {
      count: 14,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Starter",
          includes: [
            "Thursday to Sunday",
            "Multiple Grandstand Options",
            "Silver 7 Grandstand",
            "Silver 3 Grandstand",
            "Exclusive Aramco F1 Pit Lane Walk",
            "Guided Track Tour"
          ],
          priceFrom: "US$1,299",
          url: "https://f1experiences.com/2027-belgian-grand-prix/starter"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club | Eau Rouge",
          includes: [
            "Choose Single- or Multi-Day Access",
            "Gold 5 Grandstand",
            "Champions Club Eau Rouge Hospitality",
            "F1 Insider Appearances",
            "On-Track Championship Trophy Photo",
            "Guided F1 Paddock Tour"
          ],
          priceFrom: "US$1,329",
          url: "https://f1experiences.com/2027-belgian-grand-prix/champions-club-eau-rouge"
        }
      ],
      url: "https://f1experiences.com/2027-belgian-grand-prix"
    },
    circuitOffers: [
      {
        seller: "Belgian Grand Prix",
        name: "Loge Campus (Weekend)",
        includes: ["VIP ticket, weekend"],
        priceFrom: "€2,095",
        url: "https://www.spagrandprix.com/en/vip",
        count: 8
      }
    ],
    f1Hospitality: {
      seller: "F1 Hospitality (official F1 store)",
      name: "F1 Paddock Club",
      includes: [
        "Friday to Sunday pass",
        "Pit lane walk and guided track tour where offered"
      ],
      priceFrom: "US$6,655",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/belgium/hospitality-f1-spa-francorchamps-by-f1",
      status: "on-sale"
    }
  },
  {
    round: 13,
    name: "Hungarian Grand Prix",
    country: "Hungary",
    circuit: "Hungaroring",
    city: "Budapest",
    dates: "Jul 30–Aug 1, 2027",
    circuitSlug: "hungaroring",
    access: "on-sale",
    f1Experiences: {
      count: 11,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Starter",
          includes: [
            "Thursday to Sunday",
            "Multiple Grandstand Options",
            "Grid 3 Grandstand",
            "Turn 1 Grandstand",
            "Apex 1 Grandstand",
            "Apex 2 Grandstand"
          ],
          priceFrom: "US$1,129",
          url: "https://f1experiences.com/2027-hungarian-grand-prix/starter"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club",
          includes: [
            "Friday to Sunday",
            "Champions Club",
            "Champions Club Hospitality",
            "F1 Insider Appearances",
            "Grid Walk + Championship Trophy Photo",
            "Guided F1 Paddock Tour"
          ],
          priceFrom: "US$4,999",
          url: "https://f1experiences.com/2027-hungarian-grand-prix/champions-club"
        }
      ],
      url: "https://f1experiences.com/2027-hungarian-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      status: "waitlist",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/hungary/hospitality-f1-hungaroring-waitlist",
      name: "Paddock Club and hospitality",
      seller: "F1 Hospitality (official F1 store)"
    }
  },
  {
    round: 14,
    name: "Italian Grand Prix",
    country: "Italy",
    circuit: "Autodromo Nazionale Monza",
    city: "Monza",
    dates: "Sep 3–5, 2027",
    circuitSlug: "autodromo-nazionale-monza",
    access: "on-sale",
    f1Experiences: {
      count: 10,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Starter",
          includes: [
            "Friday to Sunday",
            "Multiple Grandstand Options",
            "Laterale Destra B Grandstand",
            "Uscita Ascari (18) Grandstand",
            "Exclusive Aramco F1 Pit Lane Walk",
            "Guided Track Tour"
          ],
          priceFrom: "US$1,950",
          url: "https://f1experiences.com/2027-italian-grand-prix/starter"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club | Centrale",
          includes: [
            "Friday to Sunday",
            "Centrale (1) Grandstand",
            "Champions Club Hospitality",
            "Grid Walk + Championship Trophy Photo",
            "F1 Insider Appearances",
            "Guided F1 Paddock Tour"
          ],
          priceFrom: "US$5,979",
          url: "https://f1experiences.com/2027-italian-grand-prix/champions-club-centrale"
        }
      ],
      url: "https://f1experiences.com/2027-italian-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      status: "waitlist",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/italy/hospitality-f1-monza-waitlist",
      name: "Paddock Club and hospitality",
      seller: "F1 Hospitality (official F1 store)"
    }
  },
  {
    round: 15,
    name: "Spanish Grand Prix",
    country: "Spain",
    circuit: "Madring",
    city: "Madrid",
    dates: "Sep 10–12, 2027",
    circuitSlug: "madring",
    access: "on-sale",
    f1Experiences: {
      count: 8,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Starter | Section 15 Bronze",
          includes: [
            "Friday to Sunday",
            "Section 15 Bronze Grandstand",
            "Exclusive Aramco F1 Pit Lane Walk",
            "Guided Track Tour",
            "Championship Trophy Photo",
            "F1 Experiences Gift"
          ],
          priceFrom: "US$1,399",
          url: "https://f1experiences.com/2027-spanish-grand-prix/starter-section-15-bronze"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club",
          includes: [
            "Friday to Sunday",
            "Multiple Grandstand Options",
            "Champions Club",
            "Champions Club Hospitality",
            "Grid Walk + Championship Trophy Photo",
            "Guided F1 Paddock Tour"
          ],
          priceFrom: "US$4,999",
          url: "https://f1experiences.com/2027-spanish-grand-prix/champions-club"
        }
      ],
      url: "https://f1experiences.com/2027-spanish-grand-prix"
    },
    circuitOffers: [
      {
        seller: "Madring Official Hospitality",
        name: "La Terminal",
        includes: [
          "Hospitality package incl. 1 F1 ticket (2-day or 3-day options)",
          "Turns 18-19 fan hub, reserved grandstand",
          "Optional hotel add-ons"
        ],
        priceFrom: "€1,996.50",
        url: "https://hospitality.madring.com/en/f1/la-terminal/",
        count: 5
      }
    ],
    f1Hospitality: {
      status: "waitlist",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/madrid-spain/hospitality-f1-ifema-waitlist",
      name: "Paddock Club and hospitality",
      seller: "F1 Hospitality (official F1 store)"
    }
  },
  {
    round: 16,
    name: "Azerbaijan Grand Prix",
    country: "Azerbaijan",
    circuit: "Baku City Circuit",
    city: "Baku",
    dates: "Sep 24–26, 2027",
    circuitSlug: "baku-city-circuit",
    access: "on-sale",
    f1Experiences: {
      count: 7,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Starter",
          includes: [
            "Friday to Sunday",
            "Multiple Grandstand Options",
            "Azneft Grandstand",
            "Bulvar Grandstand",
            "Exclusive Aramco F1 Pit Lane Walk",
            "Guided Track Tour"
          ],
          priceFrom: "US$1,199",
          url: "https://f1experiences.com/2027-azerbaijan-grand-prix/starter"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club",
          includes: [
            "Friday to Sunday",
            "Champions Club Grandstand",
            "Champions Club Hospitality",
            "F1 Insider Appearances",
            "Grid Walk + Championship Trophy Photo",
            "Guided F1 Paddock Tour"
          ],
          priceFrom: "US$4,499",
          url: "https://f1experiences.com/2027-azerbaijan-grand-prix/champions-club"
        }
      ],
      url: "https://f1experiences.com/2027-azerbaijan-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      seller: "F1 Hospitality (official F1 store)",
      name: "F1 Paddock Club",
      includes: [
        "Friday to Sunday pass",
        "Pit lane walk and guided track tour where offered"
      ],
      priceFrom: "US$6,000",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/azerbaijan/hospitality-f1-baku-by-f1",
      status: "on-sale"
    }
  },
  {
    round: 17,
    name: "Turkish Grand Prix",
    country: "Türkiye",
    circuit: "Istanbul Park",
    city: "Istanbul",
    dates: "Oct 1–3, 2027",
    circuitSlug: "istanbul-park",
    access: "on-sale",
    f1Experiences: {
      count: 5,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Paddock Club | F1 Experiences Suite",
          includes: [
            "Friday to Sunday",
            "F1 Experiences Paddock Club",
            "F1 Experiences Paddock Club Hospitality",
            "Aramco F1 Pit Lane Walk",
            "Guided F1 Paddock Tour",
            "Optional hotel: 4-night hotel (check-in Thursday, check-out Monday)"
          ],
          priceFrom: "US$8,520",
          url: "https://f1experiences.com/2027-turkish-grand-prix/paddock-club-f1-experiences-suite"
        }
      ],
      url: "https://f1experiences.com/2027-turkish-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      status: "waitlist",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/turkiye/hospitality-f1-istanbul-park-waitlist",
      name: "Paddock Club and hospitality",
      seller: "F1 Hospitality (official F1 store)"
    }
  },
  {
    round: 18,
    name: "Singapore Grand Prix",
    country: "Singapore",
    circuit: "Marina Bay Street Circuit",
    city: "Singapore",
    dates: "Oct 8–10, 2027",
    circuitSlug: "marina-bay-street-circuit",
    access: "waitlist-only",
    f1Experiences: {
      count: 0,
      offers: [],
      url: "https://f1experiences.com/2027-singapore-grand-prix"
    },
    circuitOffers: [
      {
        seller: "Singapore Grand Prix",
        name: "Lounge Plus",
        includes: [
          "3-Day hospitality (single days not offered)",
          "Circuit Park zones and Padang Stage concerts"
        ],
        priceFrom: "S$6,527",
        url: "https://singaporegp.sg/en/tickets/hospitality-packages/hospitality/",
        count: 3
      }
    ],
    f1Hospitality: {
      status: "waitlist",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/singapore/hospitality-f1-marina-bay-waitlist",
      name: "Paddock Club and hospitality",
      seller: "F1 Hospitality (official F1 store)"
    }
  },
  {
    round: 19,
    name: "United States Grand Prix",
    country: "United States",
    circuit: "Circuit of The Americas",
    city: "Austin",
    dates: "Oct 22–24, 2027",
    circuitSlug: "circuit-of-the-americas",
    access: "on-sale",
    f1Experiences: {
      count: 5,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Tower",
          includes: [
            "Friday to Sunday",
            "Multiple Grandstand Options",
            "Turn 19 Upper Grandstand",
            "Turn 9 Upper Grandstand",
            "COTA Tower Access",
            "F1 Experiences Gift"
          ],
          priceFrom: "US$1,599",
          url: "https://f1experiences.com/2027-united-states-grand-prix/tower"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club",
          includes: [
            "Friday to Sunday",
            "Main Grandstand Trackside East/West",
            "Champions Club Hospitality",
            "F1 Insider Appearances",
            "Grid Walk + Championship Trophy Photo",
            "Guided F1 Paddock Tour"
          ],
          priceFrom: "US$6,999",
          url: "https://f1experiences.com/2027-united-states-grand-prix/champions-club"
        }
      ],
      url: "https://f1experiences.com/2027-united-states-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      status: "waitlist",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/austin/hospitality-f1-circuit-of-the-americas-waitlist",
      name: "Paddock Club and hospitality",
      seller: "F1 Hospitality (official F1 store)"
    }
  },
  {
    round: 20,
    name: "Mexico City Grand Prix",
    country: "Mexico",
    circuit: "Autódromo Hermanos Rodríguez",
    city: "Mexico City",
    dates: "Oct 29–31, 2027",
    circuitSlug: "autodromo-hermanos-rodriguez",
    access: "on-sale",
    f1Experiences: {
      count: 11,
      offers: [
        {
          seller: "F1 Experiences",
          name: "Pit Lane",
          includes: [
            "Thursday to Sunday",
            "Estadio North Grandstand",
            "Promoter Pit Lane Walk",
            "Optional hotel: 4-night hotel (check-in Thursday, check-out Monday)",
            "Daily ground transfers with hotel packages"
          ],
          priceFrom: "US$999",
          url: "https://f1experiences.com/2027-mexico-city-grand-prix/pit-lane"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club | Main 2",
          includes: [
            "Friday to Sunday",
            "Main Grandstand 2",
            "Champions Club Hospitality",
            "F1 Insider Appearances",
            "Grid Walk + Championship Trophy Photo",
            "Guided F1 Paddock Tour"
          ],
          priceFrom: "US$4,899",
          url: "https://f1experiences.com/2027-mexico-city-grand-prix/champions-club-main-2"
        }
      ],
      url: "https://f1experiences.com/2027-mexico-city-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      seller: "F1 Hospitality (official F1 store)",
      name: "F1 Paddock Club (page also has a House 44 tab)",
      includes: [
        "Friday to Sunday pass",
        "Pit lane walk and guided track tour where offered"
      ],
      priceFrom: "US$9,000",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/mexico/hospitality-f1-ciudad-de-mexico-by-f1",
      status: "on-sale"
    }
  },
  {
    round: 21,
    name: "São Paulo Grand Prix",
    country: "Brazil",
    circuit: "Autódromo José Carlos Pace (Interlagos)",
    city: "São Paulo",
    dates: "Nov 5–7, 2027",
    circuitSlug: "autodromo-jose-carlos-pace",
    access: "on-sale",
    f1Experiences: {
      count: 5,
      offers: [
        {
          seller: "F1 Experiences",
          name: "F1 Experiences Live",
          includes: [
            "Thursday to Sunday",
            "Choose Your Grandstand",
            "Grandstand B",
            "Grandstand M",
            "Grandstand N",
            "Grandstand A"
          ],
          priceFrom: "US$1,699",
          url: "https://f1experiences.com/2027-brazilian-grand-prix/f1-experiences-live"
        },
        {
          seller: "F1 Experiences",
          name: "Champions Club",
          includes: [
            "Friday to Sunday",
            "Champions Club",
            "Champions Club Hospitality",
            "F1 Insider Appearances",
            "Grid Walk + Championship Trophy Photo",
            "Guided F1 Paddock Tour"
          ],
          priceFrom: "US$5,499",
          url: "https://f1experiences.com/2027-brazilian-grand-prix/champions-club"
        }
      ],
      url: "https://f1experiences.com/2027-brazilian-grand-prix"
    },
    circuitOffers: [
      {
        seller: "São Paulo Grand Prix (via Eventim)",
        name: "Orange Tree Club",
        includes: [
          "Hospitality club ticket, 3 days",
          "View of Laranjinha",
          "Lounge and covered grandstand",
          "Finger food and open bar"
        ],
        priceFrom: "R$9,100",
        url: "https://www.eventim.com.br/f1saopaulo",
        count: 3
      }
    ],
    f1Hospitality: {
      seller: "F1 Hospitality (official F1 store)",
      name: "House 44 at F1 Paddock Club",
      includes: [
        "Friday to Sunday pass",
        "Pit lane walk and guided track tour where offered"
      ],
      priceFrom: "US$15,000",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/brazil/hospitality-f1-interlagos-by-f1",
      status: "on-sale"
    }
  },
  {
    round: 22,
    name: "Las Vegas Grand Prix",
    country: "United States",
    circuit: "Las Vegas Strip Circuit",
    city: "Las Vegas",
    dates: "Nov 18–20, 2027",
    circuitSlug: "las-vegas-strip-circuit",
    access: "deposit-only",
    f1Experiences: {
      count: 0,
      offers: [],
      url: "https://f1experiences.com/2027-las-vegas-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      status: "waitlist",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/las-vegas/hospitality-f1-las-vegas-strip-circuit-waitlist",
      name: "Paddock Club and hospitality",
      seller: "F1 Hospitality (official F1 store)"
    }
  },
  {
    round: 23,
    name: "Qatar Grand Prix",
    country: "Qatar",
    circuit: "Lusail International Circuit",
    city: "Lusail",
    dates: "Dec 3–5, 2027",
    circuitSlug: "lusail-international-circuit",
    access: "deposit-only",
    f1Experiences: {
      count: 0,
      offers: [],
      url: "https://f1experiences.com/2027-qatar-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      status: "waitlist",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/qatar/hospitality-f1-lusail-waitlist",
      name: "Paddock Club and hospitality",
      seller: "F1 Hospitality (official F1 store)"
    }
  },
  {
    round: 24,
    name: "Abu Dhabi Grand Prix",
    country: "United Arab Emirates",
    circuit: "Yas Marina Circuit",
    city: "Abu Dhabi",
    dates: "Dec 10–12, 2027",
    circuitSlug: "yas-marina-circuit",
    access: "deposit-only",
    f1Experiences: {
      count: 0,
      offers: [],
      url: "https://f1experiences.com/2027-abu-dhabi-grand-prix"
    },
    circuitOffers: [],
    f1Hospitality: {
      status: "waitlist",
      url: "https://ticketing.formula1.com/hospitality-tickets/en/abu-dhabi/hospitality-f1-yas-marina-waitlist",
      name: "Paddock Club and hospitality",
      seller: "F1 Hospitality (official F1 store)"
    }
  }
]
