/**
 * Travel facts for each NASCAR Cup venue, read from the track's own pages on the dates given on each source. Airport
 * figures are estimates from mapping and routing services, not statements by the tracks. Miles are road miles and
 * minutes are drive time in normal traffic, so they understate race-day travel. A missing card means the track had
 * published nothing on that topic when read.
 */

export type NascarTravelSource = {
  url: string
  /** yyyy-MM-dd, the date the page was read. */
  checkedOn: string
  label: string
  /** For example "archive November 1, 2026" when the copy read was an archived copy. */
  copyNote?: string
}

export type NascarTravelAirport = {
  code: string
  name: string
  miles: number
  minutes: number
  /** Estimates from mapping and routing services, not track statements. */
  source: NascarTravelSource
}

export type NascarTravelCard = {
  kind: "parking" | "camping" | "rideshare" | "bags" | "lodging"
  title: string
  body: string
  facts: string[]
  source: NascarTravelSource
}

export type NascarVenueTravel = {
  address: { text: string; source: NascarTravelSource } | null
  airports: NascarTravelAirport[]
  cards: NascarTravelCard[]
}

const CHECKED_ON = "2026-12-15"

function src(
  url: string,
  label: string,
  copyNote?: string
): NascarTravelSource {
  return copyNote
    ? { url, checkedOn: CHECKED_ON, label, copyNote }
    : { url, checkedOn: CHECKED_ON, label }
}

const ROME2RIO_LABEL =
  "Nearby airport estimate from the Rome2Rio mapping service"

function airport(
  code: string,
  name: string,
  miles: number,
  minutes: number,
  url: string,
  label = `Driving route from ${name} (estimate from mapping and routing services)`
): NascarTravelAirport {
  return { code, name, miles, minutes, source: src(url, label) }
}

export const NASCAR_VENUE_TRAVEL: Readonly<Record<string, NascarVenueTravel>> =
  {
    "daytona-international-speedway": {
      address: {
        text: "1801 W International Speedway Blvd, Daytona Beach, FL 32114",
        source: src(
          "https://www.daytonainternationalspeedway.com/fanguide/",
          "Daytona International Speedway fan guide",
          "archive October 1, 2026"
        )
      },
      airports: [
        airport(
          "DAB",
          "Daytona Beach International",
          1.9,
          8,
          "https://router.project-osrm.org/route/v1/driving/-81.061584,29.181724;-81.070319,29.184007?overview=false"
        ),
        airport(
          "SFB",
          "Orlando Sanford International",
          42.7,
          58,
          "https://router.project-osrm.org/route/v1/driving/-81.236174,28.775402;-81.070319,29.184007?overview=false"
        ),
        airport(
          "MCO",
          "Orlando International",
          67.5,
          94,
          "https://router.project-osrm.org/route/v1/driving/-81.309874,28.412988;-81.070319,29.184007?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "Availability, pricing and which lots are open vary by event, so check the event page before race week. Lots 7 and 8 are listed as free parking options.",
          facts: [
            "Lots 7 and 8: free parking, shuttle available from Lot 7",
            "Lots 1, 4, 3 and 8: closest access, advance purchase for select events",
            "Lot 1: closest ADA and paid parking, with the official rideshare pickup",
            "Lot 4A: dedicated paid motorcycle parking"
          ],
          source: src(
            "https://www.daytonainternationalspeedway.com/directions-and-parking/",
            "Daytona International Speedway directions and parking",
            "archive November 1, 2026"
          )
        },
        {
          kind: "camping",
          title: "Speedweeks camping",
          body: "The Speedweeks camping page said all camping inventory had been reserved because of demand. A waitlist was offered, with availability not guaranteed.",
          facts: [
            "Orange Campgrounds: inside Turns 3 and 4",
            "The Shores at Lake Lloyd",
            "Yellow Premium and Yellow RV: inside Turns 1 and 2",
            "Horseshoe: self-contained RVs, inside Turns 1 and 2"
          ],
          source: src(
            "https://www.daytonainternationalspeedway.com/speedweeks-camping/",
            "Daytona International Speedway Speedweeks camping",
            "archive August 5, 2026"
          )
        },
        {
          kind: "rideshare",
          title: "Rideshare and buses",
          body: "Official rideshare pick-up and drop-off is near Lot 1, off the frontage street near Cracker Barrel on International Speedway Blvd (eastbound).",
          facts: [
            "Bus parking in Lot 1, first come, first served, with overflow to Lot 6"
          ],
          source: src(
            "https://www.daytonainternationalspeedway.com/directions-and-parking/",
            "Daytona International Speedway directions and parking",
            "archive November 1, 2026"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "Fans may bring their own food and beverages, including alcohol, with no glass containers. A maximum of two bags per person is allowed through the admission gates.",
          facts: [
            "Soft-sided cooler up to 14 by 14 by 14 inches, one per guest",
            "Bags up to 18 by 18 by 14 inches",
            "Hard-sided coolers of any size are prohibited",
            "Clear bags speed up the check but are not required"
          ],
          source: src(
            "https://www.daytonainternationalspeedway.com/faq/",
            "Daytona International Speedway FAQ",
            "archive April 8, 2026"
          )
        },
        {
          kind: "lodging",
          title: "Official hotel and travel partners",
          body: "The track lists official hotel and travel package partners, and says the Daytona Beach area has more than 200 properties and 12,000 rooms.",
          facts: [
            "The DAYTONA (Autograph Collection hotel)",
            "Fairfield Inn and Suites Daytona Beach Speedway Airport",
            "On Location: official travel package provider"
          ],
          source: src(
            "https://www.daytonainternationalspeedway.com/hotels/",
            "Daytona International Speedway hotels",
            "archive September 30, 2026"
          )
        }
      ]
    },
    "echopark-speedway": {
      address: {
        text: "1500 Tara Place, Hampton, GA 30228",
        source: src(
          "https://www.echoparkspeedway.com/fans/directions/",
          "EchoPark Speedway directions"
        )
      },
      airports: [
        airport(
          "ATL",
          "Hartsfield/Jackson Atlanta International",
          20.5,
          37,
          "https://router.project-osrm.org/route/v1/driving/-84.427278,33.637389;-84.316159,33.388853?overview=false"
        ),
        airport(
          "MCN",
          "Middle Georgia Regional",
          75.6,
          94,
          "https://router.project-osrm.org/route/v1/driving/-83.648853,32.693445;-84.316159,33.388853?overview=false"
        ),
        airport(
          "CSG",
          "Columbus",
          100.5,
          126,
          "https://router.project-osrm.org/route/v1/driving/-84.936771,32.516752;-84.316159,33.388853?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "Fans can park in the grass lots for free on both NASCAR weekends. Premium options are VIP Parking, Turn 1 Express Parking and the Tailgate Zone, bought through the ticket representative.",
          facts: [
            "Grass lots: free for both NASCAR weekends",
            "No overnight parking except in designated campgrounds",
            "VIP Parking: asphalt lot next to the Fan Zone",
            "Tailgate Zone: reserved area at the front of the Red Lot"
          ],
          source: src(
            "https://www.echoparkspeedway.com/fans/parking/",
            "EchoPark Speedway parking"
          )
        },
        {
          kind: "camping",
          title: "Event camping",
          body: "Event camping offers RV and tent lots, with some on sale and others on a waitlist when read. Infield check-in is at the Main Infield Tunnel on Speedway Blvd near Turns 1 and 2.",
          facts: [
            "Unreserved RV and tent lots: spots assigned on arrival",
            "Premium Trackside, Premiere and Club One RV lots: waitlist when read",
            "Infield access wristbands: prices start at $65 and increase to $100 during race week",
            "Valid photo ID with the purchaser's full name is required at check-in"
          ],
          source: src(
            "https://www.echoparkspeedway.com/events/autotrader-400/camping/",
            "EchoPark Speedway Autotrader 400 camping"
          )
        },
        {
          kind: "rideshare",
          title: "Rideshare and trams",
          body: "The rideshare lot is off the perimeter road in front of the Speedway condo building, across from motorcycle parking. Trams run between the campgrounds and the entrance gates before and after events.",
          facts: [
            "Riders under 12 need an adult on trams",
            "Golf-cart shuttles run on NASCAR weekends",
            "Fans can text ECHO to 69050"
          ],
          source: src(
            "https://www.echoparkspeedway.com/fans/trams-shuttles/",
            "EchoPark Speedway trams and shuttles"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "For NASCAR events, a maximum of two bags per person is allowed, and one soft-sided cooler per guest is permitted. No glass.",
          facts: [
            "Soft-sided cooler up to 14 by 14 by 14 inches, one per guest",
            "Bags up to 18 by 18 by 14 inches",
            "Foam or hard-sided coolers of any size are prohibited",
            "Cashless at all concession and merchandise stands"
          ],
          source: src(
            "https://www.echoparkspeedway.com/fans/",
            "EchoPark Speedway fan information"
          )
        },
        {
          kind: "lodging",
          title: "Lodging partners",
          body: "The lodging page lists the Henry County Convention and Visitors Bureau and an official hotel partner, plus nearby hotels in Griffin.",
          facts: [
            "Renaissance Concourse Atlanta Airport Hotel: official hotel partner",
            "Home2 Suites by Hilton Griffin",
            "Holiday Inn Express Griffin: only 15 minutes away from the track",
            "Historic Griffin Hotel"
          ],
          source: src(
            "https://www.echoparkspeedway.com/fans/lodging/",
            "EchoPark Speedway lodging"
          )
        }
      ]
    },
    "circuit-of-the-americas": {
      address: {
        text: "9201 Circuit of The Americas Blvd, Austin, TX 78617",
        source: src(
          "https://circuitoftheamericas.com/contact/",
          "Circuit of The Americas contact"
        )
      },
      airports: [
        airport(
          "AUS",
          "Austin-Bergstrom International",
          6.7,
          18,
          "https://router.project-osrm.org/route/v1/driving/-97.663775,30.193504;-97.636620,30.135631?overview=false"
        ),
        airport(
          "GRK",
          "Robert Gray AAF",
          77.9,
          86,
          "https://router.project-osrm.org/route/v1/driving/-97.820884,31.061597;-97.636620,30.135631?overview=false"
        ),
        airport(
          "SAT",
          "San Antonio International",
          75.1,
          92,
          "https://router.project-osrm.org/route/v1/driving/-98.469315,29.534603;-97.636620,30.135631?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "The NASCAR lot guide puts General Admission parking in Lot F and the Turn 1 Grandstand in Lot T. Reserved lots need passes.",
          facts: [
            "Lot F: General Admission, Turn 12 and Turn 15 Grandstand",
            "Lot T: Turn 1 Grandstand",
            "Lots A, C, D and E: reserved, passes required",
            "For a shorter walk, park on top of the hill in the back of Lot F"
          ],
          source: src(
            "https://www.nascaratcota.com/fans/",
            "NASCAR at COTA fan guide"
          )
        },
        {
          kind: "camping",
          title: "NASCAR camping",
          body: "The 2027 NASCAR camping lots are Lot N, Lot H and Backstretch Camping. Quiet hours run 1 to 7 a.m.",
          facts: [
            "Lot N: dry, 20 by 40 feet, near gate three",
            "Lot H: dry, paved, between Lots E and J along the back straight",
            "Backstretch Camping: full hookup, paved, next to the Turn 12 grandstand",
            "Showers $10 per use or $30 unlimited, sewage pump-out $65, water fill $55"
          ],
          source: src(
            "https://www.nascaratcota.com/events/duramax-texas-grand-prix/camping/",
            "NASCAR at COTA camping"
          )
        },
        {
          kind: "rideshare",
          title: "Rideshare",
          body: "Rideshare services operate out of the McAngus Lot, with a complimentary tram to the Ticketmaster Box Office near the Grand Plaza. Rideshare vehicles are not permitted on COTA Blvd during racing weekends.",
          facts: [
            "Rideshare pick-up and drop-off: McAngus Lot",
            "Complimentary tram from McAngus Lot to the Grand Plaza"
          ],
          source: src(
            "https://circuitoftheamericas.com/getting-to-cota/",
            "Circuit of The Americas getting to COTA"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "Coolers are not allowed at the NASCAR event. A maximum of two bags per person is permitted through the admission gates, and sealed pre-packaged food and drinks must be carried in a bag.",
          facts: [
            "Coolers are not allowed",
            "Backpacks up to 18 by 18 by 14 inches",
            "No alcoholic beverages or glass",
            "One non-alcoholic beverage of 20 ounces or less"
          ],
          source: src(
            "https://www.nascaratcota.com/fans/",
            "NASCAR at COTA fan guide"
          )
        }
      ]
    },
    "phoenix-raceway": {
      address: {
        text: "7602 Jimmie Johnson Dr, Avondale, AZ 85323",
        source: src(
          "https://www.phoenixraceway.com/parkingdirections/",
          "Phoenix Raceway parking and directions",
          "archive October 2, 2026"
        )
      },
      airports: [
        airport(
          "PHX",
          "Phoenix Sky Harbor International",
          25.7,
          39,
          "https://router.project-osrm.org/route/v1/driving/-112.007041,33.432772;-112.321285,33.373632?overview=false"
        ),
        airport(
          "PRC",
          "Prescott Regional/Ernest A Love Field",
          113.5,
          139,
          "https://router.project-osrm.org/route/v1/driving/-112.419390,34.655178;-112.321285,33.373632?overview=false"
        ),
        airport(
          "TUS",
          "Tucson International",
          134.6,
          156,
          "https://router.project-osrm.org/route/v1/driving/-110.935764,32.114656;-112.321285,33.373632?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "Availability, pricing and which lots are open vary by event, so check the event page before race week. General parking is free in Lots Blue 2 to 6 and Yellow 6, with a tram from Cotton Lane and Harvick Lane.",
          facts: [
            "Lots Blue 2 to 6 and Yellow 6: free parking, Entries J, K, L and M",
            "Entry F (Blue): El Mirage and ADA parking, pass required",
            "Entry G (Red): preferred parking, pass required",
            "Entry E (Purple): Ally Curve and premium reserved, pass required"
          ],
          source: src(
            "https://www.phoenixraceway.com/parkingdirections/",
            "Phoenix Raceway parking and directions",
            "archive October 2, 2026"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "The camping page, as of its June 2026 copy, lists Dunes South, Dunes North, Trails, Flats and Ridgeline season camping. Status is only as current as that copy.",
          facts: [
            "Dunes North and South: 25 by 50 feet, dirt, no hookups",
            "Flats: 20 by 40 feet, limited availability",
            "Ridgeline season camping: $5,000 per season, hookups provided (no sewer)",
            "Quiet hours are midnight to 6 a.m."
          ],
          source: src(
            "https://www.phoenixraceway.com/camping/",
            "Phoenix Raceway camping",
            "archive June 4, 2026"
          )
        },
        {
          kind: "rideshare",
          title: "Rideshare and shuttles",
          body: "Rideshare, taxi, limo and bus drop-off is at Entry E (Purple). The parking tram runs from the opening of each day until one hour after the race.",
          facts: [
            "Parking tram: Friday 9:30 AM, Saturday 8:00 AM, Sunday 6:00 AM, until 1 hour post-race",
            "Camping shuttle: Friday 8:45 AM, Saturday 9:00 AM, Sunday 7:00 AM, until 1 hour post-race"
          ],
          source: src(
            "https://www.phoenixraceway.com/parkingdirections/",
            "Phoenix Raceway parking and directions",
            "archive October 2, 2026"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "A maximum of two bags per person is allowed through the admission gates. Alcohol and glass are prohibited, and hillside entry follows a separate policy.",
          facts: [
            "One soft-sided cooler per person, up to 14 by 14 by 14 inches, may contain ice",
            "Bags up to 18 by 18 by 14 inches",
            "Foam or hard-sided coolers of any size are prohibited in the grandstands",
            "Hillside: one hard or soft-sided cooler per person"
          ],
          source: src(
            "https://www.phoenixraceway.com/fanguide/",
            "Phoenix Raceway fan guide",
            "archive August 25, 2026"
          )
        }
      ]
    },
    "las-vegas-motor-speedway": {
      address: {
        text: "7000 Las Vegas Blvd North, Las Vegas, NV 89115",
        source: src(
          "https://www.lvms.com/fans/directions/",
          "Las Vegas Motor Speedway directions"
        )
      },
      airports: [
        airport(
          "LAS",
          "Harry Reid International",
          20.5,
          34,
          "https://router.project-osrm.org/route/v1/driving/-115.145910,36.086133;-115.009416,36.271187?overview=false"
        ),
        airport(
          "IFP",
          "Laughlin/Bullhead International",
          106.5,
          133,
          "https://router.project-osrm.org/route/v1/driving/-114.558499,35.154950;-115.009416,36.271187?overview=false"
        ),
        airport(
          "SGU",
          "St George Regional",
          111.7,
          130,
          "https://router.project-osrm.org/route/v1/driving/-113.510274,37.034921;-115.009416,36.271187?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "The track says there is plenty of free parking at any NASCAR event. Paid options include the Lucky 7 VIP Parking Pass and the Petty Parking Pass.",
          facts: [
            "Petty Parking Pass: two days of parking for $100, Ticket Gate A open",
            "Lucky 7 VIP: closest parking to the main grandstands, with a dedicated exit lane",
            "All passes are digital"
          ],
          source: src(
            "https://www.lvms.com/events/pennzoil-400/parking/",
            "Las Vegas Motor Speedway Pennzoil 400 parking"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "The March 2027 race weekend lists Inner Circle RV, The Strip RV, Motorhome Hill RV, Turn 3 Overlook RV and Vegas Veranda lots. Base campsite prices are not shown on the page.",
          facts: [
            "Weekend wristbands: $39 per person, maximum 8 per space",
            "Additional vehicle passes: $99",
            "Infield RV spaces: 20 by 45 feet, dry camping",
            "Vegas Veranda: 25 by 60 feet, full hookup, booked by phone"
          ],
          source: src(
            "https://www.lvms.com/events/pennzoil-400/camping/",
            "Las Vegas Motor Speedway Pennzoil 400 camping"
          )
        },
        {
          kind: "rideshare",
          title: "Taxi and rideshare",
          body: "Pre-order taxi, Uber and Lyft rides and arrive at the speedway in a dedicated lot close to the track. The pick-up and drop-off lot is on Checkered Flag Lane across from Gate A.",
          facts: [
            "Pick-up and drop-off: Checkered Flag Lane across from Gate A"
          ],
          source: src(
            "https://www.lvms.com/events/pennzoil-400/parking/",
            "Las Vegas Motor Speedway Pennzoil 400 parking"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "No coolers are permitted in the grandstand or terrace seating areas. One non-alcoholic beverage per guest is permitted through the gates, and no outside alcohol may be brought in.",
          facts: [
            "Beverage up to 64 ounces in a plastic sports bottle, plastic cup or metal tumbler",
            "Maximum of two bags per person, up to 18 by 18 by 14 inches",
            "Clear bags are recommended but not required",
            "No glass or ceramic containers"
          ],
          source: src(
            "https://www.lvms.com/fans/faq/",
            "Las Vegas Motor Speedway FAQ"
          )
        }
      ]
    },
    "darlington-raceway": {
      address: {
        text: "1301 Harry Byrd Hwy, Darlington, SC 29532",
        source: src(
          "https://www.darlingtonraceway.com/contact-us/",
          "Darlington Raceway contact",
          "archive March 13, 2026"
        )
      },
      airports: [
        airport(
          "FLO",
          "Florence Regional",
          16.4,
          32,
          "https://router.project-osrm.org/route/v1/driving/-79.720275,34.185157;-79.905517,34.295103?overview=false"
        ),
        airport(
          "MYR",
          "Myrtle Beach International",
          80.1,
          113,
          "https://router.project-osrm.org/route/v1/driving/-78.929707,33.680518;-79.905517,34.295103?overview=false"
        ),
        airport(
          "CAE",
          "Columbia Metro",
          88.4,
          115,
          "https://router.project-osrm.org/route/v1/driving/-81.122585,33.938927;-79.905517,34.295103?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "All parking is free except Pole Position Parking, Too Tough To Tame Tailgate Parking, Brasington VIP Parking and Turn 2 Tailgate Parking.",
          facts: [
            "Free lots: Gate 34 off Indian Branch Rd and Gate 40 off Harry Byrd Hwy",
            "Motorcycle parking: Gate 34 off Indian Branch Rd",
            "ADA parking: Gate 39B off Harry Byrd Hwy"
          ],
          source: src(
            "https://www.darlingtonraceway.com/maps/",
            "Darlington Raceway maps and parking",
            "archive September 13, 2025"
          )
        },
        {
          kind: "camping",
          title: "Fall camping",
          body: "The fall camping page, in a copy dated March 1, 2026, described the 2026 fall weekend. Outside lots were Pearson RV, Petty RV, Sunset RV and Caveman Tent Camping, with infield lots inside the track.",
          facts: [
            "Caveman Tent Camping: the only outside tent camping area at the track",
            "Sunset RV: outside, power and water",
            "Grounds Green, Red and Yellow: infield tent camping, no hookups",
            "East End RV and Infield Camping: sold out with waitlist options in that copy"
          ],
          source: src(
            "https://www.darlingtonraceway.com/camping-fall/",
            "Darlington Raceway fall camping",
            "archive March 1, 2026"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "One soft-sided cooler per person is allowed, and alcohol is allowed in the soft-sided cooler. Hard-sided coolers, thermos bottles and glass are not.",
          facts: [
            "Soft-sided cooler up to 14 by 14 by 14 inches, one per person",
            "Backpack up to 18 by 18 by 14 inches, or clutch bag up to 4.5 by 6.5 inches",
            "No hard-sided coolers, thermos bottles or insulated cups of any size",
            "All coolers and bags are subject to inspection at any time"
          ],
          source: src(
            "https://www.darlingtonraceway.com/policies/",
            "Darlington Raceway policies",
            "archive October 16, 2025"
          )
        }
      ]
    },
    "bristol-motor-speedway": {
      address: {
        text: "151 Speedway Blvd, Bristol, TN 37620",
        source: src(
          "https://www.bristolmotorspeedway.com/camping/",
          "Bristol Motor Speedway camping"
        )
      },
      airports: [
        airport(
          "TRI",
          "Tri-Cities",
          11.8,
          20,
          "https://router.project-osrm.org/route/v1/driving/-82.409521,36.473415;-82.257064,36.515656?overview=false"
        ),
        airport(
          "AVL",
          "Asheville Regional",
          89.7,
          117,
          "https://router.project-osrm.org/route/v1/driving/-82.542102,35.436343;-82.257064,36.515656?overview=false"
        ),
        airport(
          "BKW",
          "Raleigh County Memorial",
          152.0,
          178,
          "https://router.project-osrm.org/route/v1/driving/-81.123892,37.793451;-82.257064,36.515656?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "For the Food City 500, the page lists Landing Parking, North Premium Parking and Swaggerty's Farm Tailgate Zone. All three showed a Purchase button when read.",
          facts: [
            "Landing Parking: Lot L, free trams to the track",
            "North Premium Parking: described as the closest lot",
            "Swaggerty's Farm Tailgate Zone: enlarged spots on asphalt, one for the car and one for the tailgate"
          ],
          source: src(
            "https://www.bristolmotorspeedway.com/events/food-city-500/parking/",
            "Bristol Motor Speedway Food City 500 parking"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "Food City 500 camping lists Medallion Campground, The Dragstrip, Medallion Signature Sites and Creekside Luxury RV Park. The Dragstrip dry lot showed Purchase, and Dragstrip Premium was waitlist only.",
          facts: [
            "Dragstrip Non-Hookup/Dry: 16 by 40, 18 by 50 and 20 by 50 foot sites",
            "Dragstrip Premium: full hookup, waitlist only",
            "Creekside Luxury RV Park: full hookup, 30 by 60 feet, paved, phone only",
            "Camping at Bristol: 7 days and six nights"
          ],
          source: src(
            "https://www.bristolmotorspeedway.com/events/food-city-500/camping/",
            "Bristol Motor Speedway Food City 500 camping"
          )
        },
        {
          kind: "rideshare",
          title: "Shuttles and trams",
          body: "Creekside Luxury RV Park and Medallion Campground offer a limited private golf cart shuttle system. Dragstrip Campground shuttles run to the shower house and campground stops but do not take you directly to the track.",
          facts: [
            "The Landing Campground has a tram stop",
            "Lot L (Landing) parking includes free trams to the track"
          ],
          source: src(
            "https://www.bristolmotorspeedway.com/camping/",
            "Bristol Motor Speedway camping"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "Each guest is allowed two bags per person and one soft-sided cooler at Bristol's NASCAR events. Hard or foam-sided coolers and glass or ceramic containers are prohibited.",
          facts: [
            "Soft-sided cooler up to 14 by 14 by 14 inches",
            "Bags up to 18 by 18 by 14 inches",
            "Stadium seats wider than 17 inches or with armrests are prohibited"
          ],
          source: src(
            "https://www.bristolmotorspeedway.com/fans/first-time-fans/",
            "Bristol Motor Speedway first-time fans"
          )
        },
        {
          kind: "lodging",
          title: "Lodging partners",
          body: "The lodging page lists official travel packages from On Location and Race Lodging, LLC, which offers condos across the street from the speedway.",
          facts: [
            "Race Lodging: Race Day Condos directly across the street from the speedway",
            "Race Lodging also lists local hotel rooms, private homes and RV rentals",
            "All Journey's Travel: air, car rental, hotel and transfers"
          ],
          source: src(
            "https://www.bristolmotorspeedway.com/fans/lodging/",
            "Bristol Motor Speedway lodging"
          )
        }
      ]
    },
    "martinsville-speedway": {
      address: {
        text: "4201 Greensboro Rd, Ridgeway, VA 24148",
        source: src(
          "https://www.martinsvillespeedway.com/contact-us/",
          "Martinsville Speedway contact",
          "archive April 7, 2026"
        )
      },
      airports: [
        airport(
          "GSO",
          "Piedmont Triad International",
          42.3,
          56,
          "https://router.project-osrm.org/route/v1/driving/-79.940048,36.101986;-79.851904,36.634092?overview=false"
        ),
        airport(
          "ROA",
          "Roanoke/Blacksburg Regional (Woodrum Field)",
          63.7,
          96,
          "https://router.project-osrm.org/route/v1/driving/-79.974882,37.324435;-79.851904,36.634092?overview=false"
        ),
        airport(
          "LYH",
          "Lynchburg Regional/Preston Glenn Field",
          81.9,
          119,
          "https://router.project-osrm.org/route/v1/driving/-79.206055,37.322326;-79.851904,36.634092?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "The fan guide says general parking on Speedway property is free. ADA parking is first come, first served at the lot behind Turn 2.",
          facts: [
            "Companion and guest vehicles must park in the overflow area at Lot 8",
            "A valid photo ID is required for entry into the ADA lots"
          ],
          source: src(
            "https://www.martinsvillespeedway.com/fanguide/",
            "Martinsville Speedway fan guide",
            "archive March 28, 2026"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "The backstretch camping page, in a copy dated October 7, 2025, carried sold out and waitlist markers. Lot-level availability for 2027 was not published in that copy.",
          facts: [
            "Camping check-in address: 680 Clover Rd, Ridgeway, VA 24148",
            "Water delivery: $55 for up to 50 gallons",
            "Pump-out service: $55 for up to 50 gallons",
            "Private restroom: $95 per toilet rental"
          ],
          source: src(
            "https://www.martinsvillespeedway.com/camping-backstretch/",
            "Martinsville Speedway backstretch camping",
            "archive October 7, 2025"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "Fans may bring a soft-sided cooler no larger than 14 by 14 by 14 inches. A maximum of two bags per person is allowed through the admission gates.",
          facts: [
            "One soft-sided cooler per guest",
            "Bags up to 18 by 18 by 14 inches",
            "Alcohol allowed in clear bag or soft-sided cooler, no glass containers",
            "Foam or hard-sided coolers are prohibited"
          ],
          source: src(
            "https://www.martinsvillespeedway.com/policies/",
            "Martinsville Speedway policies",
            "archive February 15, 2026"
          )
        }
      ]
    },
    "talladega-superspeedway": {
      address: {
        text: "3366 Speedway Blvd, Lincoln, AL 35096",
        source: src(
          "https://www.talladegasuperspeedway.com/contact-us/",
          "Talladega Superspeedway contact",
          "archive April 7, 2026"
        )
      },
      airports: [
        airport(
          "BHM",
          "Birmingham-Shuttlesworth International",
          47.4,
          65,
          "https://router.project-osrm.org/route/v1/driving/-86.754735,33.564666;-86.066567,33.564929?overview=false"
        ),
        airport(
          "HSV",
          "Huntsville International-Carl T Jones Field",
          138.7,
          167,
          "https://router.project-osrm.org/route/v1/driving/-86.773685,34.636538;-86.066567,33.564929?overview=false"
        ),
        airport(
          "MGM",
          "Montgomery Regional (Dannelly Field)",
          110.9,
          149,
          "https://router.project-osrm.org/route/v1/driving/-86.397496,32.296183;-86.066567,33.564929?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "The track says the large majority of its day parking is free, with some preferred parking areas that can be purchased in advance or on-site during race weekend.",
          facts: [
            "Free: North Lot, Lots 1E to 4E, Lots 1W to 4W, 8W, 9W and 10W",
            "Preferred: Lots A, B, C and D, pass required",
            "VIP Lot 4: enter the main entrance on Speedway Blvd and North Blvd",
            "ADA Lots 1 and 3 require a reserved car tag issued with a wheelchair-accessible seat purchase"
          ],
          source: src(
            "https://www.talladegasuperspeedway.com/parking-and-transportation/",
            "Talladega Superspeedway parking and transportation",
            "archive October 24, 2026"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "The price of a reserved camping spot covers the whole stay, not each night. Outside campgrounds allow up to 7 nights and the infield up to 5 nights, and three campgrounds are free with a Sunday NASCAR Cup Series ticket.",
          facts: [
            "Outside reserved camping gates open Monday morning of race week",
            "Infield entry begins Wednesday morning of race week",
            "Campground gates open 24 hours a day",
            "Campfires are allowed in a pit or ring"
          ],
          source: src(
            "https://www.talladegasuperspeedway.com/faqs/",
            "Talladega Superspeedway FAQ",
            "archive April 7, 2026"
          )
        },
        {
          kind: "rideshare",
          title: "Trams and shuttles",
          body: "The track says its tram services are free, and it offers free golf cart transport for guests with disabilities. ADA service does not operate for about one hour before and one hour after the race in specified locations.",
          facts: [
            "North Tunnel tram and West Park tram",
            "North Park and South Park tram",
            "Infield tram and Talladega Garage Experience tram"
          ],
          source: src(
            "https://www.talladegasuperspeedway.com/faqs/",
            "Talladega Superspeedway FAQ",
            "archive April 7, 2026"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "Each guest may bring one soft-sided bag or cooler and one lightweight backpack or cinch bag. The cooler may be packed with ice, and no glass or ceramic is permitted.",
          facts: [
            "Soft-sided cooler up to 14 by 14 by 14 inches",
            "Backpack or cinch bag no larger than 17 inches in length",
            "Coolers and food or drinks are not allowed on pit road or in the garage areas"
          ],
          source: src(
            "https://www.talladegasuperspeedway.com/faqs/",
            "Talladega Superspeedway FAQ",
            "archive April 7, 2026"
          )
        },
        {
          kind: "lodging",
          title: "Hotel and travel partners",
          body: "The track partnered with degarooms.com to offer hotels at negotiated rates in local areas. Travel packages are offered through On Location.",
          facts: [
            "degarooms.com: hotel booking partner",
            "On Location: travel packages"
          ],
          source: src(
            "https://www.talladegasuperspeedway.com/faqs/",
            "Talladega Superspeedway FAQ",
            "archive April 7, 2026"
          )
        }
      ]
    },
    "texas-motor-speedway": {
      address: {
        text: "3545 Lone Star Cir, Fort Worth, TX 76177",
        source: src(
          "https://www.texasmotorspeedway.com/fans/directions-parking/",
          "Texas Motor Speedway directions and parking"
        )
      },
      airports: [
        airport(
          "DFW",
          "Dallas-Fort Worth International",
          20.8,
          30,
          "https://router.project-osrm.org/route/v1/driving/-97.039786,32.896252;-97.281633,33.037118?overview=false"
        ),
        airport(
          "DAL",
          "Dallas Love Field",
          34.3,
          48,
          "https://router.project-osrm.org/route/v1/driving/-96.850773,32.846926;-97.281633,33.037118?overview=false"
        ),
        airport(
          "SPS",
          "Sheppard AFB/Wichita Falls Municipal",
          107.7,
          126,
          "https://router.project-osrm.org/route/v1/driving/-98.490282,33.965477;-97.281633,33.037118?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "Most parking at Texas Motor Speedway is free. Preferred Parking is directly across from Gates 1 to 7 on the west side, and Pit Stop Park is an exclusive tailgating area.",
          facts: [
            "Free: unpaved lots on the west side between Victory Circle and the Preferred Parking Lot",
            "Free: the paved Dirt Track lot across Lone Star Circle from the backstretch grandstand",
            "Pit Stop Park: 76 spaces, 15 by 36 feet each, between Gates 3 and 4",
            "All parking is cashless"
          ],
          source: src(
            "https://www.texasmotorspeedway.com/events/wurth-400/parking/",
            "Texas Motor Speedway WÜRTH 400 parking"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "WÜRTH 400 camping offers the Infield Campground, the VIP Campground and Lone Star Circle Camping. All campgrounds are cashless.",
          facts: [
            "Infield Campground: Interior and Wall spaces from Turn 2 to Turn 3, Paddock spots in Turns 1 and 4",
            "VIP Campground: full hookup, 20 by 45 feet, paved",
            "Lone Star Circle Camping: dry, 30 by 40 feet, grass",
            "All campgrounds open Wednesday to Monday"
          ],
          source: src(
            "https://www.texasmotorspeedway.com/events/wurth-400/camping/",
            "Texas Motor Speedway WÜRTH 400 camping"
          )
        },
        {
          kind: "rideshare",
          title: "Trams and shuttles",
          body: "Trams drop off at the speedway gates, in the Express parking lot and in the Lone Star Circle campground. Free golf cart shuttles travel the property on major event weekends.",
          facts: [
            "Golf cart shuttles run from 1 hour before gates open until 1 hour after the checkered flag of the last race",
            "Fan-assistance carts have a blue canopy at Fan Zone information booths"
          ],
          source: src(
            "https://www.texasmotorspeedway.com/fans/",
            "Texas Motor Speedway fan information"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "For NASCAR events, a maximum of two bags per person is allowed, and one soft-sided cooler per guest is permitted. No glass is permitted at any time.",
          facts: [
            "Soft-sided cooler up to 14 by 14 by 14 inches, one per guest",
            "Bags up to 18 by 18 by 14 inches",
            "Foam or hard-sided coolers are prohibited",
            "The venue is cashless and has no ATMs"
          ],
          source: src(
            "https://www.texasmotorspeedway.com/fans/",
            "Texas Motor Speedway fan information"
          )
        },
        {
          kind: "lodging",
          title: "Preferred hotels",
          body: "The lodging page lists seven preferred hotels with addresses and phone numbers.",
          facts: [
            "Dallas Fort Worth Marriott Hotel and Golf Club at Champions Circle",
            "Home2 Suites by Hilton Northlake: 2.1 km (1.3 miles) from Texas Motor Speedway",
            "Winstar World Casino and Resort: a 45 minute drive north",
            "Residence Inn by Marriott Fort Worth Alliance Airport"
          ],
          source: src(
            "https://www.texasmotorspeedway.com/fans/lodging/",
            "Texas Motor Speedway lodging"
          )
        }
      ]
    },
    "kansas-speedway": {
      address: {
        text: "400 Speedway Blvd, Kansas City, KS 66111",
        source: src(
          "https://www.kansasspeedway.com/contact-us/",
          "Kansas Speedway contact",
          "archive April 12, 2026"
        )
      },
      airports: [
        airport(
          "MCI",
          "Kansas City International",
          23.3,
          32,
          "https://router.project-osrm.org/route/v1/driving/-94.709816,39.302549;-94.830605,39.115812?overview=false"
        ),
        airport(
          "MHK",
          "Manhattan Regional",
          119.1,
          132,
          "https://router.project-osrm.org/route/v1/driving/-96.674251,39.138810;-94.830605,39.115812?overview=false"
        ),
        airport(
          "JLN",
          "Joplin Regional",
          151.7,
          181,
          "https://router.project-osrm.org/route/v1/driving/-94.498831,37.157803;-94.830605,39.115812?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "General parking at Kansas Speedway is always free. Premium parking is offered for $35 and gives the closest access to the grandstand gates and display area.",
          facts: [
            "Grass-lot passes closest to the grandstands are included in season ticket packages",
            "Non-season ticket holders can purchase parking passes while supplies last"
          ],
          source: src(
            "https://www.kansasspeedway.com/fanguide/",
            "Kansas Speedway fan guide",
            "archive October 1, 2026"
          )
        },
        {
          kind: "camping",
          title: "Fall camping",
          body: "The fall camping page, in a copy dated September 30, 2026, lists outside campgrounds plus infield and terrace camping. Lot-level status and site prices were not shown.",
          facts: [
            "Richmond Campground: outside the gates on the backstretch, closest to Hollywood Casino",
            "Tent Campground: outside the gates of Turn 1",
            "Daytona White and Daytona Blue Campgrounds: right by the vehicle tunnel",
            "Terrace camping at Turn 1, Turn 3, Turn 4 and the Backstretch, plus Reserved Infield"
          ],
          source: src(
            "https://www.kansasspeedway.com/camping-fall/",
            "Kansas Speedway fall camping",
            "archive September 30, 2026"
          )
        },
        {
          kind: "rideshare",
          title: "Rideshare and shuttles",
          body: "Taxis, hotel shuttles and ride-sharing services such as Uber, Lyft and zTrip may drop off and pick up at the Transportation Plaza south of the Grandstands near Gate C.",
          facts: [
            "Ride-sharing vehicles enter from Village West Parkway to Martinsville Dr, go west on Daytona Dr, then turn right at Talladega Dr",
            "Trams take camping guests to the grandstands all weekend"
          ],
          source: src(
            "https://www.kansasspeedway.com/fanguide/",
            "Kansas Speedway fan guide",
            "archive October 1, 2026"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "Fans may bring one cooler per person. Food and drink are permitted in the grandstands in soft-sided coolers no larger than 14 by 14 by 14 inches.",
          facts: [
            "Maximum of two bags per person",
            "Backpacks, diaper bags, clutch bags and fanny packs up to 18 by 18 by 14 inches",
            "One cooler per guest"
          ],
          source: src(
            "https://www.kansasspeedway.com/faqs/",
            "Kansas Speedway FAQ",
            "archive April 12, 2026"
          )
        }
      ]
    },
    "dover-motor-speedway": {
      address: {
        text: "1131 N Dupont Hwy, Dover, DE 19901",
        source: src(
          "https://www.dovermotorspeedway.com/about/about-us/",
          "Dover Motor Speedway about us"
        )
      },
      airports: [
        airport(
          "ILG",
          "New Castle",
          41.3,
          56,
          "https://router.project-osrm.org/route/v1/driving/-75.608589,39.679480;-75.530047,39.189649?overview=false"
        ),
        airport(
          "PHL",
          "Philadelphia International",
          68.6,
          89,
          "https://router.project-osrm.org/route/v1/driving/-75.244469,39.874845;-75.530047,39.189649?overview=false"
        ),
        airport(
          "ACY",
          "Atlantic City International",
          100.7,
          144,
          "https://router.project-osrm.org/route/v1/driving/-74.581004,39.456794;-75.530047,39.189649?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "Parking is $20 on Saturdays and starts at $30 on Cup Series Sundays, and lots open at 6 a.m. Prepaid options include Premium, Reserved, Express and Tailgate Parking.",
          facts: [
            "Premium Parking: near the Fan Zone and the Monster Monument at Victory Plaza",
            "Reserved Parking: paved lot outside Turn 4",
            "Express Parking: grass lot along Leipsic Road",
            "Tailgate Parking: grass space of 20 by 20 feet, outside Turn 4"
          ],
          source: src(
            "https://www.dovermotorspeedway.com/events/ecosave-400/parking/",
            "Dover Motor Speedway ECOSAVE 400 parking"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "Premium camping lots are The Infield RESERVE, Trackside Camping and Champion's Gate. Trackside and Champion's Gate showed Sold Out with a waitlist when read.",
          facts: [
            "Infield RESERVE: full hookup, 24 by 50 feet, the only lot inside the oval",
            "Trackside Camping: dry, 30 by 50 feet, end of Turn 2",
            "Champion's Gate: electric only, 30 by 60 feet, paved",
            "Campground Lot 9: tent and pop-up only, spots assigned on arrival"
          ],
          source: src(
            "https://www.dovermotorspeedway.com/events/ecosave-400/camping/",
            "Dover Motor Speedway ECOSAVE 400 camping"
          )
        },
        {
          kind: "rideshare",
          title: "Rideshare",
          body: "The designated Uber and Lyft pickup and drop-off area is near the main entrance along North Dupont Highway (Route 13). Drivers should follow posted rideshare signage and directions from traffic personnel.",
          facts: [
            "Pickup and drop-off: near the main entrance on North Dupont Highway (Route 13)"
          ],
          source: src(
            "https://www.dovermotorspeedway.com/fans/faq/",
            "Dover Motor Speedway FAQ"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "Two bags per person are allowed, and one may be a cooler. Pre-packaged food and drinks in a bag or soft-sided cooler are permitted, including alcohol, with no glass containers.",
          facts: [
            "Bags up to 18 by 18 by 14 inches",
            "Cooler up to 14 by 14 by 14 inches",
            "Insulated cups: 64 ounces maximum",
            "Foam or hard-sided coolers are prohibited"
          ],
          source: src(
            "https://www.dovermotorspeedway.com/documents/gate-policies3824.pdf",
            "Dover Motor Speedway gate policies"
          )
        }
      ]
    },
    "charlotte-motor-speedway": {
      address: {
        text: "5555 Concord Pkwy S, Concord, NC 28027",
        source: src(
          "https://www.charlottemotorspeedway.com/",
          "Charlotte Motor Speedway"
        )
      },
      airports: [
        airport(
          "CLT",
          "Charlotte/Douglas International",
          24.0,
          42,
          "https://router.project-osrm.org/route/v1/driving/-80.946342,35.212844;-80.682339,35.351864?overview=false"
        ),
        airport(
          "GSO",
          "Piedmont Triad International",
          85.2,
          102,
          "https://router.project-osrm.org/route/v1/driving/-79.940048,36.101986;-80.682339,35.351864?overview=false"
        ),
        airport(
          "GSP",
          "Greenville Spartanburg International",
          103.8,
          130,
          "https://router.project-osrm.org/route/v1/driving/-82.215570,34.895544;-80.682339,35.351864?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "The 2026 event information sheet said daily general admission parking was $20 per day in any general admission lot, Friday through Sunday, and that Charlotte is not a free-parking venue on NASCAR race days. 2027 parking is sold through ticketing links.",
          facts: [
            "Premium Reserved: Silver lots are paved, Bronze lots are unpaved",
            "General Admission Parking: five different lots",
            "General admission entrances: W, Y or zMAX Dragway"
          ],
          source: src(
            "https://www.charlottemotorspeedway.com/documents/staff-cocacola600-2026.pdf",
            "Charlotte Motor Speedway Coca-Cola 600 event information",
            "2026 event information sheet, race weekend May 22 to 24, 2026"
          )
        },

        {
          kind: "camping",
          title: "Camping",
          body: "Coca-Cola 600 camping lists some lots on sale and others with a waitlist when read. Quiet hours are 12 a.m. to 7 a.m.",
          facts: [
            "On sale: Turn 4 Campground, 20 by 45 feet, grass, no hookups",
            "On sale: Infield Camping Tent, 20 by 30 feet, and Outfield Camping",
            "Waitlist: Turn 1 Campground (RVs only) and Infield Camping Small Camper",
            "Waitlist: Camping World Racing Resort, full hookups, off Bruton Smith Boulevard"
          ],
          source: src(
            "https://www.charlottemotorspeedway.com/events/coca-cola-600/camping/",
            "Charlotte Motor Speedway Coca-Cola 600 camping"
          )
        },
        {
          kind: "rideshare",
          title: "Rideshare",
          body: "Rideshare drop off and pick up is located at the right turn lane of Hwy 29 North, into Charlotte Motor Speedway's main entrance.",
          facts: [
            "The parking page has a public transportation block with a CCX route map and time table",
            "Handicap GA lot is at Entrance T off Bruton Smith Blvd"
          ],
          source: src(
            "https://www.charlottemotorspeedway.com/fans/faq/",
            "Charlotte Motor Speedway FAQ"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "Fans can bring in a soft-sided cooler no bigger than 14 by 14 by 14 inches and a bag or backpack no bigger than 18 by 18 by 14 inches. Hard coolers are not allowed through the gates.",
          facts: [
            "Coolers are not allowed in VIP Suites, 300 level, 500 level and 600 level"
          ],
          source: src(
            "https://www.charlottemotorspeedway.com/fans/faq/",
            "Charlotte Motor Speedway FAQ"
          )
        },
        {
          kind: "lodging",
          title: "Lodging partners",
          body: "The lodging page names Embassy Suites as an official partner and points to the Cabarrus County Convention and Visitors Bureau for area hotels.",
          facts: [
            "Embassy Suites: official partner, walk to the speedway is only a half mile",
            "Cabarrus County Convention and Visitors Bureau: hotels, restaurants, maps and events",
            "Visit Charlotte (charlottesgotalot.com)"
          ],
          source: src(
            "https://www.charlottemotorspeedway.com/fans/lodging/",
            "Charlotte Motor Speedway lodging"
          )
        }
      ]
    },
    "nashville-superspeedway": {
      address: {
        text: "400 Victory Lane Drive, Lebanon, TN 37090",
        source: src(
          "https://www.nashvillesuperspeedway.com/fans/directions/",
          "Nashville Superspeedway directions"
        )
      },
      airports: [
        airport(
          "BNA",
          "Nashville International",
          15.6,
          34,
          "https://www.rome2rio.com/s/Nearby-Airports/Nashville-Superspeedway",
          ROME2RIO_LABEL
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "Daily parking is free at Nashville Superspeedway, with no at-track parking charge. Reserved parking closer to the grandstands is sold separately.",
          facts: [
            "ADA parking near the main gates, first come, first served",
            "Tailgate Areas: extra-wide parking spaces sold for the weekend"
          ],
          source: src(
            "https://www.nashvillesuperspeedway.com/fans/",
            "Nashville Superspeedway fan information"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "The 2027 Cracker Barrel 400 camping page lists Lower Bluff as new for 2027, with several infield lots showing limited availability.",
          facts: [
            "Lower Bluff: new for 2027",
            "Turn 1, Turn 2 and Turn 3 Infield: limited availability",
            "Broadway, Music Row, Fiddler Flats and Trackside Honky Tonk: front row sold out, waitlist",
            "Glade Campground 1, Glade Family and Tent Camping: listed as available"
          ],
          source: src(
            "https://www.nashvillesuperspeedway.com/events/cracker-barrel-400/camping/",
            "Nashville Superspeedway Cracker Barrel 400 camping"
          )
        },
        {
          kind: "rideshare",
          title: "Rideshare",
          body: "A designated Rideshare Zone is reached via SR 452, with the entrance off Sterling Marlin Drive. The drop-off address is 400 Victory Lane Drive, outside Turn 2.",
          facts: [
            "Dedicated tram between the Rideshare Zone and the Turn 1 Tram Plaza each event day",
            "Rideshare guide last updated May 15, 2026"
          ],
          source: src(
            "https://www.nashvillesuperspeedway.com/documents/rideshare-guide.pdf",
            "Nashville Superspeedway rideshare guide"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "The grandstands allow one clear bag or clear backpack up to 18 by 18 by 14 inches. No coolers, outside food, alcohol or glass are allowed.",
          facts: [
            "One clutch or fanny pack up to 4.5 by 6.5 inches",
            "Unopened or empty water bottle and insulated cups allowed",
            "Bags are searched on entry",
            "Concessions are cashless"
          ],
          source: src(
            "https://www.nashvillesuperspeedway.com/fans/",
            "Nashville Superspeedway fan information"
          )
        },
        {
          kind: "lodging",
          title: "Preferred hotels",
          body: "The preferred hotels page lists four partners with their distance from the track.",
          facts: [
            "W Nashville: 56 km (35 miles)",
            "Hilton Garden Inn Mt. Juliet: 23 km (14 miles)",
            "Holiday Inn Express and Suites Lebanon: 24 km (15 miles)",
            "Fairfield Inn and Suites Lebanon: 24 km (15 miles)"
          ],
          source: src(
            "https://www.nashvillesuperspeedway.com/fans/preferred-hotels/",
            "Nashville Superspeedway preferred hotels"
          )
        }
      ]
    },
    "pocono-raceway": {
      address: {
        text: "1234 Long Pond Road, Blakeslee, PA 18610",
        source: src(
          "https://www.poconoraceway.com/fan-information.html",
          "Pocono Raceway fan information"
        )
      },
      airports: [
        airport(
          "AVP",
          "Scranton/Wilkes-Barre",
          22.6,
          53,
          "https://www.rome2rio.com/s/Nearby-Airports/Pocono-Raceway",
          ROME2RIO_LABEL
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "Grandstand parking is free, entering at Gate 5 (Andretti Road) or Gate 7 (Hulman Road). Infield parking is only for infield ticket or pass holders through the Gate 1 tunnel.",
          facts: [
            "Accessible parking behind the grandstand with placard or plate",
            "No overnight sleeping in vehicles",
            "No open campfires or barrel fires in lots"
          ],
          source: src(
            "https://www.poconoraceway.com/fan-information.html",
            "Pocono Raceway fan information"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "The June 11 to 13, 2027 NASCAR weekend offers Infield Camping and Outdoorsy Grandstand Campground, which needs a Sunday grandstand ticket. The track says prices and times are tentative and to check back in Spring 2027.",
          facts: [
            "Infield Reserved: $465",
            "Tent Camping: $315",
            "Guest Pass: $135",
            "Outdoorsy Grandstand Camping, site and tent: $315"
          ],
          source: src(
            "https://www.poconoraceway.com/ticket/nascar-tickets/camping-options",
            "Pocono Raceway NASCAR camping options"
          )
        },
        {
          kind: "rideshare",
          title: "Shuttles",
          body: "Free shuttles run for all guests on continuous loops during posted hours.",
          facts: [
            "Stops include Black Rocks, Credentials and Main Office, Gate 3, Grandstand Campgrounds, Gate 11 and Trackside",
            "Friday from 1:00 pm, Saturday and Sunday from 7:00 am"
          ],
          source: src(
            "https://www.poconoraceway.com/ticket/nascar-tickets/camping-options",
            "Pocono Raceway NASCAR camping options"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "Coolers up to 14 by 14 by 14 inches and bags or backpacks up to 18 by 18 by 14 inches are allowed, with no glass. All bags and coolers are searched.",
          facts: [
            "Coolers are not permitted in Skybox, Terrace Club, Pit Road and Frontstretch",
            "Will Call requires photo ID plus the purchase credit card"
          ],
          source: src(
            "https://www.poconoraceway.com/fan-information.html",
            "Pocono Raceway fan information"
          )
        },
        {
          kind: "lodging",
          title: "Lodging partner",
          body: "The hotels page uses a booking widget powered by the Pocono Mountains Visitors Bureau and names a preferred lodging partner.",
          facts: [
            "Preferred Lodging Partner: Camelback Resort, Tannersville, PA"
          ],
          source: src(
            "https://www.poconoraceway.com/hotels.html",
            "Pocono Raceway hotels"
          )
        }
      ]
    },
    "michigan-international-speedway": {
      address: {
        text: "12626 US-12, Brooklyn, MI 49230 (the US-12 entrance)",
        source: src(
          "https://www.mispeedway.com/2020/11/19/michigan-international-speedway-to-host-nite-lites-november-26-through-december-31-2/",
          "Michigan International Speedway news item"
        )
      },
      airports: [
        airport(
          "DTW",
          "Detroit Metro",
          53.5,
          68,
          "https://www.rome2rio.com/s/Detroit-Airport-DTW/Michigan-International-Speedway",
          ROME2RIO_LABEL
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "Day parking on MIS property is free. General lots are Blue Lots 3 and 4, Red Lot 14, Yellow Lots 8 and 9 (Sunday only) and Green Lot 11.",
          facts: [
            "Purple lot for Victory Lane and Champions Club pass holders, pass required",
            "ADA parking in all four general lots and the Fan Zone"
          ],
          source: src(
            "https://www.mispeedway.com/maps/",
            "Michigan International Speedway maps"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "The June 18 to 20, 2027 camping page marks Turn 1 Resort, Apex, Turn 2 Retreat, Turn 4 Campground and Infield Campground as sold out with a waitlist available.",
          facts: [
            "Listed without a sold-out flag: High Banks, Graves Family, Brookfest Acres, Tree Farm, M-50 Creekside and Brooklyn Trails",
            "High Banks: package includes 3-day admissions and pre-race passes"
          ],
          source: src(
            "https://www.mispeedway.com/camping/",
            "Michigan International Speedway camping"
          )
        },
        {
          kind: "rideshare",
          title: "Trams",
          body: "The 2026-season fan guide lists free trams with 7 stops, plus wheelchair transport Friday to Sunday until 11 pm and ADA transport in all campgrounds.",
          facts: [
            "Friday: 12:30 pm to 1 hour post-race",
            "Saturday: 7:30 am to 1 hour post FanZone concert",
            "Sunday: 8 am to 2 hours post-race"
          ],
          source: src(
            "https://www.mispeedway.com/fan-guide/",
            "Michigan International Speedway fan guide"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "A maximum of two bags per person is allowed, plus one soft-sided cooler per person. Items left at the gates are discarded.",
          facts: [
            "Bags up to 18 by 18 by 14 inches",
            "Soft-sided cooler up to 14 by 14 by 14 inches",
            "No foam or hard-sided coolers, glass, wagons, collapsible chairs or umbrellas"
          ],
          source: src(
            "https://www.mispeedway.com/fan-guide/",
            "Michigan International Speedway fan guide"
          )
        },
        {
          kind: "lodging",
          title: "Preferred hotels",
          body: "The hotels page lists MIS preferred hotel partners and links to the Experience Jackson stay directory.",
          facts: [
            "Super 8 Brooklyn",
            "FireKeepers Casino Hotel",
            "Jackson and Adrian hotels",
            "Experience Jackson (Jackson County CVB) stay directory"
          ],
          source: src(
            "https://www.mispeedway.com/hotels/",
            "Michigan International Speedway hotels"
          )
        }
      ]
    },
    "chicagoland-speedway": {
      address: {
        text: "500 Speedway Blvd, Joliet, IL 60433 (GPS address 3200 S Chicago St, Joliet, IL 60433)",
        source: src(
          "https://web.archive.org/web/20261015061052/https://www.chicagolandspeedway.com/contact-us/",
          "Chicagoland Speedway contact",
          "archive October 15, 2026"
        )
      },
      airports: [
        airport(
          "MDW",
          "Chicago Midway",
          34.7,
          56,
          "https://www.rome2rio.com/s/Chicago-Midway-Airport-MDW/Chicagoland-Speedway",
          ROME2RIO_LABEL
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "General parking is free in the grass lots on a first-come, first-served basis. Preferred and premium parking is available for purchase with the closest access and additional space for tailgating.",
          facts: ["ADA lots require a permit, matching ID and a state card"],
          source: src(
            "https://web.archive.org/web/20261010112819/https://www.chicagolandspeedway.com/faqs/",
            "Chicagoland Speedway FAQ",
            "archive October 10, 2026"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "The camping page, from an April 6, 2026 capture for the 2026 season, listed five camping areas with a four night stay. No 2027 camping detail was published in that copy.",
          facts: [
            "Infield Premium Camping: paved, 18 by 65 feet, 2 wristbands",
            "Infield Camping: grass, 20 by 40 feet",
            "Lower Ridge, Lakeside and Speedway Ridge: 20 by 40 feet"
          ],
          source: src(
            "https://web.archive.org/web/20260406173924/https://www.chicagolandspeedway.com/camping/",
            "Chicagoland Speedway camping",
            "archive April 6, 2026"
          )
        },
        {
          kind: "rideshare",
          title: "Camping shuttle",
          body: "Camping listings include access to an on-site camping shuttle, and camping rules ask that shuttle roadways be kept clear while shuttles run.",
          facts: ["Shuttle roadways must be kept clear while shuttles run"],
          source: src(
            "https://web.archive.org/web/20260406173924/https://www.chicagolandspeedway.com/camping/",
            "Chicagoland Speedway camping",
            "archive April 6, 2026"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "One soft-sided cooler or bag per person is allowed, and pre-packaged sealed food and drinks, including alcohol, are permitted with no glass.",
          facts: [
            "Backpack up to 18 by 18 by 14 inches, or clutch or fanny pack up to 4.5 by 6.5 inches",
            "Soft-sided cooler up to 14 by 14 by 14 inches",
            "Insulated cups up to 64 ounces",
            "No foam or hard-sided coolers"
          ],
          source: src(
            "https://web.archive.org/web/20261010112819/https://www.chicagolandspeedway.com/faqs/",
            "Chicagoland Speedway FAQ",
            "archive October 10, 2026"
          )
        }
      ]
    },
    "iowa-speedway": {
      address: {
        text: "3333 Rusty Wallace Drive, Newton, IA 50208",
        source: src(
          "https://www.iowaspeedway.com/contact-us/",
          "Iowa Speedway contact"
        )
      },
      airports: [
        airport(
          "DSM",
          "Des Moines International",
          41.6,
          57,
          "https://router.project-osrm.org/route/v1/driving/-93.6592394,41.5345493;-93.0279692,41.6823580?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "Grandstand fans use free general parking areas. Newton Club and Luxury Suite guests are directed to designated lots.",
          facts: [
            "General traffic: I-80 Exit 168, south on Iowa Speedway Drive",
            "Newton Club and Suites use Exit 164",
            "ADA lots need an ADA permit, matching ID and state paperwork",
            "Maps page lots include Park and Ride, Bus Parking and Fenceline Tailgate"
          ],
          source: src(
            "https://www.iowaspeedway.com/parking/",
            "Iowa Speedway parking"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "For the July 2 to 4, 2027 weekend, Tent Camping was on sale, while General Campground, RV Terrace Hill and RV Terrace Hill-Electric were sold out with a waitlist.",
          facts: [
            "Tent Camping: 25 by 25 feet, grass, no generators, electric or water",
            "Campgrounds open at 10:00 am",
            "Campers are held up to 90 minutes after the Sunday checkered flag"
          ],
          source: src(
            "https://www.iowaspeedway.com/camping/",
            "Iowa Speedway camping"
          )
        },
        {
          kind: "rideshare",
          title: "Trams",
          body: "The Red Route tram loops the facility serving five entrances, and the Green Route links the Park and Ride to the infield through a tunnel. All tram routes are ADA accessible.",
          facts: ["The map lists a Turn 1 D/O Drop Off Lot"],
          source: src(
            "https://www.iowaspeedway.com/maps-directions/",
            "Iowa Speedway maps and directions"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "A maximum of two bags per person is allowed, plus one empty soft-sided cooler per guest. The track says only sealed bottled water is allowed through the ticketing gates.",
          facts: [
            "Bags up to 18 by 18 by 14 inches",
            "One empty soft-sided cooler up to 14 by 14 by 14 inches",
            "Foam or hard-sided coolers of any size are prohibited",
            "Insulated cups up to 64 ounces allowed"
          ],
          source: src(
            "https://www.iowaspeedway.com/policies/",
            "Iowa Speedway policies"
          )
        },
        {
          kind: "lodging",
          title: "Travel packages",
          body: "On Location is named the official travel package provider for Iowa Speedway. Packages may include local accommodations and race-day transportation.",
          facts: ["On Location: official travel package provider"],
          source: src(
            "https://www.iowaspeedway.com/extras/",
            "Iowa Speedway extras"
          )
        }
      ]
    },
    "sonoma-raceway": {
      address: {
        text: "29355 Arnold Drive, Sonoma, CA 95476",
        source: src(
          "https://www.sonomaraceway.com/fans/faq/",
          "Sonoma Raceway FAQ"
        )
      },
      airports: [
        airport(
          "STS",
          "Charles M. Schulz-Sonoma County",
          40.8,
          56,
          "https://router.project-osrm.org/route/v1/driving/-122.8143908,38.5104121;-122.457280,38.160877?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "The 2027 parking page, for the July 11, 2027 race, lists Reserved Parking Lot 11, Lot 3 Parking and General Admission Parking, with ADA parking through Gate 1.",
          facts: [
            "Lot 11: Sunday, Gate 1",
            "Lot 3: Saturday and Sunday, near Turn 2 and the Main Grandstand",
            "General Admission Parking: Saturday and Sunday, advance pass mailed",
            "ADA parking through Gate 1"
          ],
          source: src(
            "https://www.sonomaraceway.com/events/toyota-save-mart-350/parking/",
            "Sonoma Raceway Toyota/Save Mart 350 parking"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "The camping page lists 11 camping options for NASCAR and NHRA. In 2027, NASCAR campgrounds open July 8 at 10 am and close July 12 at noon.",
          facts: [
            "Quiet hours: 11 pm to 8 am",
            "Trackside RV Terraces: dry, 20 by 40 feet, showers, shuttle or tram",
            "Campground maps include 50 Acres, Carousel, Turn 8, Cougar Mountain and The Point"
          ],
          source: src(
            "https://www.sonomaraceway.com/camping/",
            "Sonoma Raceway camping"
          )
        },
        {
          kind: "rideshare",
          title: "Shuttles and rideshare",
          body: "During major events, shuttles run throughout the entire facility. The track suggests pre-ordering Uber and Lyft rides to avoid long wait times.",
          facts: [
            "Rideshare pick-up and drop-off: north end of 50 Acres Campground, Gate 6 entrance",
            "Lot 11 has a shuttle stop"
          ],
          source: src(
            "https://www.sonomaraceway.com/fans/faq/",
            "Sonoma Raceway FAQ"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "A maximum of two bags per person is allowed, no larger than 18 by 18 by 14 inches. Soft-sided coolers up to 14 by 14 by 14 inches are allowed.",
          facts: [
            "Foam or hard-sided coolers of any size are prohibited",
            "Alcohol is prohibited at the raceway and allowed in camping areas only",
            "Glass or ceramic containers are prohibited",
            "Clear bags are recommended but not required"
          ],
          source: src(
            "https://www.sonomaraceway.com/events/policies/",
            "Sonoma Raceway policies"
          )
        },
        {
          kind: "lodging",
          title: "Official lodging partners",
          body: "The official lodging page lists partner hotels, several with discount booking links.",
          facts: [
            "Best Western Plus Novato Oaks Inn",
            "Fairmont Sonoma Mission Inn and Spa",
            "The Lodge at Sonoma Renaissance Resort and Spa",
            "MacArthur Place"
          ],
          source: src(
            "https://www.sonomaraceway.com/fans/lodging/",
            "Sonoma Raceway lodging"
          )
        }
      ]
    },
    "indianapolis-motor-speedway": {
      address: {
        text: "4790 West 16th Street, Indianapolis, IN 46222",
        source: src(
          "https://www.indianapolismotorspeedway.com/events/brickyard/plan-ahead/directions",
          "Indianapolis Motor Speedway Brickyard directions"
        )
      },
      airports: [
        airport(
          "IND",
          "Indianapolis International",
          13.5,
          27,
          "https://router.project-osrm.org/route/v1/driving/-86.2950839,39.7162533;-86.2348160,39.7962479?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "For Brickyard Weekend 2027 (July 23 to 25), Lot 7 (North 40) is free parking on Friday, Saturday and Sunday. Paid lots on Saturday and Sunday include Lot 1B, Lot 2 and Lot 3G.",
          facts: [
            "Saturday paid parking: Lot 1B, Lot 2, Lot 3G and Main Gate at $20",
            "Saturday Turn 3 Infield: $25, pre-sold only",
            "Free motorcycle parking in Lot 7 on Saturday and Sunday",
            "Bus lots: Lot 9A (NW Gravel) and Lot 3P (BY Plaza)"
          ],
          source: src(
            "https://www.indianapolismotorspeedway.com/events/brickyard/plan-ahead/parking",
            "Indianapolis Motor Speedway Brickyard parking"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "Brickyard camping offers RV and pull-behind lots 1A, 2, 3G, 3P, 4, 6 and Turn 4 Infield, plus tent camping in lots 1A, 2, 3G and 4. Every lot showed Buy Now when read.",
          facts: [
            "Check-in 7 am Thursday, July 22, 2027, departure noon Monday, July 26",
            "Electric 30 or 50 amp at Lots 3P, 4 and 6 for additional cost",
            "50 amp included at Turn 4 Infield",
            "Free showers at Lots 1A and 2"
          ],
          source: src(
            "https://www.indianapolismotorspeedway.com/events/brickyard/plan-ahead/camping",
            "Indianapolis Motor Speedway Brickyard camping"
          )
        },
        {
          kind: "rideshare",
          title: "Rideshare and taxis",
          body: "Rideshare (Uber and Lyft) and taxi drop-off and pick-up is at Lot 3P.",
          facts: ["Bicycle parking outside Gates 1, 6 and 9"],
          source: src(
            "https://www.indianapolismotorspeedway.com/events/brickyard/plan-ahead/transportation-services",
            "Indianapolis Motor Speedway Brickyard transportation services"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "Coolers no larger than 18 by 15 by 15 inches, hard or soft sided, are allowed. Food and beverages in non-glass containers may be carried in, including water, soft drinks, beer and wine.",
          facts: [
            "Glass containers are prohibited",
            "No alcohol in pit areas",
            "Bags are subject to search through metal detectors",
            "Oversize bags and luggage are prohibited"
          ],
          source: src(
            "https://www.indianapolismotorspeedway.com/events/brickyard/plan-ahead/gate-regulations",
            "Indianapolis Motor Speedway Brickyard gate regulations"
          )
        }
      ]
    },
    "san-diego-street-course": {
      address: {
        text: "Naval Base Coronado, Naval Air Station North Island, main gate at 300 Alameda Blvd, Coronado, CA",
        source: src(
          "https://web.archive.org/web/20260712032118/https://www.airpac.navy.mil/Organization/Distinguished-Visitor-Info/Directions/",
          "U.S. Navy Naval Air Station North Island directions",
          "archive July 12, 2026"
        )
      },
      airports: [
        airport(
          "SAN",
          "San Diego International",
          10.0,
          20,
          "https://router.project-osrm.org/route/v1/driving/-117.1922464,32.7333608;-117.2149960,32.6991997?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "On-base parking",
          body: "The event site, which still showed its June 2026 rules when read, says all parking for NASCAR San Diego is on base, with no parking in Coronado.",
          facts: [
            "Yellow (Carrier), Red (Coronado Chicane) and Green (Ellyson Start/Finish) parking zones",
            "Saturday and Sunday tickets include a digital parking pass",
            "No in-and-out parking",
            "RVs and oversized vehicles cannot be accommodated"
          ],
          source: src(
            "https://www.nascarsandiego.com/faqs/",
            "NASCAR San Diego FAQ"
          )
        },
        {
          kind: "camping",
          title: "No campground",
          body: "The event site says the track at Naval Base Coronado will not include a campground.",
          facts: [],
          source: src(
            "https://www.nascarsandiego.com/faqs/",
            "NASCAR San Diego FAQ"
          )
        },
        {
          kind: "rideshare",
          title: "Rideshare, ferry and trams",
          body: "Rideshare and taxi pick-up and drop-off is at the corner of Colorado St and Stockdale Blvd, entering at the Yellow Carrier Gate. Green and Red zone guests should allow a 15 to 20 minute walk to the Green Zone.",
          facts: [
            "Flagship Ferry runs from Broadway Pier or San Diego Convention Center to Coronado Ferry Landing",
            "No shuttle from the ferry landing: walk west on 1st Street to the Yellow Carrier Gate, just over 1.6 km (1 mile)",
            "Trams run the Red, Blue and Green zones inside the gates",
            "Bike parking at Carrier Gate"
          ],
          source: src(
            "https://www.nascarsandiego.com/faqs/",
            "NASCAR San Diego FAQ"
          )
        },
        {
          kind: "bags",
          title: "Bags, coolers and ID",
          body: "All guests 18 and over must show ID to enter the federal base. Coolers of any kind are prohibited, with a medical exception. These are the 2026 rules, and 2027 rules had not been reissued when read.",
          facts: [
            "One clear bag no larger than 12 by 12 by 6 inches",
            "Small clutch or fanny pack, 6 by 6 inches or smaller",
            "No outside food or beverage, including alcohol",
            "Sunscreen in non-aerosol containers of 3.4 ounces or less only"
          ],
          source: src(
            "https://www.nascarsandiego.com/fan-guide/",
            "NASCAR San Diego fan guide"
          )
        },
        {
          kind: "lodging",
          title: "Stay partners",
          body: "The 2026 Dockside Guide lists stay partners in Coronado. No 2027 partner list was found.",
          facts: ["Glorietta Bay Inn", "The Bower Coronado"],
          source: src(
            "https://web.archive.org/web/20260514100209/https://www.nascarsandiego.com/dockside-guide/",
            "NASCAR San Diego Dockside Guide",
            "archive May 14, 2026"
          )
        }
      ]
    },
    "world-wide-technology-raceway-gateway": {
      address: {
        text: "700 Raceway Blvd, Madison, IL 62060",
        source: src(
          "https://wwtraceway.com/map-directions/",
          "World Wide Technology Raceway map and directions"
        )
      },
      airports: [
        airport(
          "STL",
          "St. Louis Lambert International",
          18.9,
          28,
          "https://router.project-osrm.org/route/v1/driving/-90.3704702,38.7496273;-90.1355791,38.6471811?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "The 2027 NASCAR FAQ says general parking is not included with tickets. It is $24 per day for card payments in advance or at the gate, and $20 per day for cash payments only on site.",
          facts: [
            "VIP Gold parking starting at $140 for the weekend",
            "Accessible parking through the ticket office"
          ],
          source: src(
            "https://wwtraceway.com/nascar-faq/",
            "World Wide Technology Raceway NASCAR FAQ"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "NASCAR weekend camping options are Progressive Infield Camping, Progressive Horsepower Hollow Reserved Camping and West Camping. Infield, Tier 2 Reserved and Reserved Trackside showed Limited Availability when read.",
          facts: [
            "Infield: 20 by 50 feet, includes power, 6 wristbands, one pump-out and fill-up",
            "Horsepower Hollow Reserved: 20 by 50 feet on the west side, no hookups, showers",
            "West Camping: 20 by 50 feet, no hookups, RVs and tents",
            "Extra NASCAR wristband: $239 each"
          ],
          source: src(
            "https://wwtraceway.com/camping-amenities",
            "World Wide Technology Raceway camping"
          )
        },
        {
          kind: "rideshare",
          title: "Shuttles and rideshare",
          body: "The latest traffic advisory on the track site, for the 2025 event, said a free shuttle would run each day from the Emerson Park multi-modal facility in East St. Louis. The rideshare and taxi address was 18 Golf Drive, Madison, IL 62060.",
          facts: [
            "Madison and St. Clair County transit agencies ran Sunday bus service from offsite lots"
          ],
          source: src(
            "https://wwtraceway.com/enjoy-illinois-300-sept-5-7-traffic-and-travel-impacts/",
            "World Wide Technology Raceway traffic and travel impacts",
            "2025 event advisory, updated February 27, 2026"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "One soft-sided cooler up to 14 by 14 by 14 inches plus one carry-in item, a backpack or purse, is allowed. Clear bags are encouraged to expedite entry but are not required.",
          facts: [
            "Plastic bottles and aluminum cans allowed, no alcoholic beverages",
            "Alcohol of any kind and glass containers are prohibited",
            "Strollers allowed if with a child, not in grandstands"
          ],
          source: src(
            "https://wwtraceway.com/gatewaymsp-gate-guidelines/",
            "World Wide Technology Raceway gate guidelines"
          )
        },
        {
          kind: "lodging",
          title: "Lodging partners",
          body: "The 2026 lodging partners page lists partner hotels near the track.",
          facts: [
            "DoubleTree by Hilton Collinsville-St. Louis",
            "Drury Hotels",
            "HGI O'Fallon",
            "Holiday Inn Express Shiloh/O'Fallon"
          ],
          source: src(
            "https://wwtraceway.com/lodging-partners/",
            "World Wide Technology Raceway lodging partners"
          )
        }
      ]
    },
    "richmond-raceway": {
      address: {
        text: "600 E Laburnum Ave, Richmond, VA 23222",
        source: src(
          "https://www.richmondraceway.com/contact-us/",
          "Richmond Raceway contact",
          "archive April 3, 2026"
        )
      },
      airports: [
        airport(
          "RIC",
          "Richmond International",
          10.6,
          23,
          "https://router.project-osrm.org/route/v1/driving/-77.3214839,37.5069667;-77.4193382,37.5922778?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "Free general parking is first come, first served, in on-premise Lot D or in off-premise Lot J on NASCAR Cup race day only, with a complimentary climate-controlled bus shuttle.",
          facts: [
            "Lot D: Gate 4 (810 E Laburnum Ave) or Gate 6 (4200 Carolina Ave)",
            "Lot J: Gates 14 and 15 (5900 Richmond-Henrico Turnpike)",
            "Reserved and premium parking enters Gate 2 at 700 E Laburnum Ave",
            "ADA parking: Gates 2, 6 and Service Gate, valid photo ID required"
          ],
          source: src(
            "https://www.richmondraceway.com/parking/",
            "Richmond Raceway parking"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "For the 2027 NASCAR weekend, Tent Camping, Lot F RV and Laburnum RV were on sale. Main RV, Lot F Premium RV and Turn 3 RV were sold out with a waitlist.",
          facts: [
            "Tent Camping: outside Turn 4, 20 by 40 feet, one tent and one vehicle, showers",
            "Lot F RV: dry, Gate 7, 2 vehicle passes",
            "RV services: non-potable water $55, pump-out $55",
            "Personal port-a-john $95, port-a-john cleaning $25"
          ],
          source: src(
            "https://www.richmondraceway.com/tent-camping/",
            "Richmond Raceway tent camping"
          )
        },
        {
          kind: "rideshare",
          title: "Rideshare and shuttle",
          body: "Uber and Lyft drop-off and pickup is in the Dominion Car Wash parking lot at 609 E Laburnum Ave, directly across from the track. Walk to the traffic-light crosswalk at Laburnum Ave and Richmond-Henrico Turnpike, then enter at Main Gate.",
          facts: [
            "Complimentary shuttle between off-premise Lot J and the track, NASCAR Cup race day only",
            "Continuous loops every 30 to 45 minutes"
          ],
          source: src(
            "https://www.richmondraceway.com/parking/",
            "Richmond Raceway parking"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "A maximum of two bags per person is allowed, plus one soft-sided cooler per person that may contain ice. Sealed food and drink, including alcohol, is allowed with no glass.",
          facts: [
            "Bags up to 18 by 18 by 14 inches",
            "Soft-sided cooler up to 14 by 14 by 14 inches",
            "Foam or hard-sided coolers, umbrellas, wagons and collapsible chairs are prohibited"
          ],
          source: src(
            "https://www.richmondraceway.com/policies/",
            "Richmond Raceway policies"
          )
        },
        {
          kind: "lodging",
          title: "Travel packages",
          body: "The homepage names On Location as the Official Travel Package Provider and says packages can include premium local accommodations.",
          facts: ["On Location: Official Travel Package Provider"],
          source: src(
            "https://www.richmondraceway.com/",
            "Richmond Raceway",
            "archive October 15, 2026"
          )
        }
      ]
    },
    "watkins-glen-international": {
      address: {
        text: "2790 County Route 16, Watkins Glen, NY 14891",
        source: src(
          "https://www.theglen.com/contact-us/",
          "Watkins Glen International contact"
        )
      },
      airports: [
        airport(
          "ELM",
          "Elmira Corning Regional",
          17.5,
          44,
          "https://router.project-osrm.org/route/v1/driving/-76.8941293,42.1608239;-76.9250488,42.3363805?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "Daytime parking in lots outside the admission gates is free, and there is no overnight parking in the daytime lots.",
          facts: [
            "Vehicles left after 8:00 PM in daytime lots are subject to tow",
            "NASCAR weekend overnight parking for a fee on Kuhl-Winner Way at the top of Gate 6",
            "ADA: first row of the free daytime lots with hangtag or plate, paved Lot 5 first come, first served",
            "Motorcycle parking at the front of Parking Lot 5"
          ],
          source: src(
            "https://www.theglen.com/faq/",
            "Watkins Glen International FAQ"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "Weekend admission tickets are required to camp. Gate 6, Backstretch, Pit Road, Inner Loop, Seneca and Infield showed Sold Out with waitlist options when read.",
          facts: [
            "Gate 1, Boot and Family had no sold-out tag when read",
            "Camping gates open 7:00 AM Wednesday of race week",
            "Quiet hours 11:00 p.m. to 6:00 a.m., no generators unless a medical permit is held",
            "NASCAR reserved sites get 2 vehicle passes"
          ],
          source: src(
            "https://www.theglen.com/nascar-camping/",
            "Watkins Glen International NASCAR camping"
          )
        },
        {
          kind: "rideshare",
          title: "Trams",
          body: "Four colour-coded tram routes run Friday to Sunday until about 1 hour after on-track activity. Wait at the marked stops and wave.",
          facts: [
            "Orange: Gate 1 to North Grandstands",
            "Green: Gate 1 and Backstretch to Infield",
            "Yellow: Lot 2/3 and Media 2 to Infield",
            "Blue: Gate 7 Camping to Infield"
          ],
          source: src(
            "https://www.theglen.com/facility-maps/",
            "Watkins Glen International facility maps",
            "archive February 10, 2026"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "A maximum of two bags per person is allowed, plus one soft-sided cooler per person that may contain ice. Sealed food and drink, including alcohol, is allowed with no glass.",
          facts: [
            "Bags up to 18 by 18 by 14 inches",
            "Soft-sided cooler up to 14 by 14 by 14 inches",
            "Hard-sided coolers, thermoses and insulated cups of any size are prohibited in the grandstands"
          ],
          source: src(
            "https://www.theglen.com/faq/",
            "Watkins Glen International FAQ"
          )
        },
        {
          kind: "lodging",
          title: "Hotel and area information",
          body: "The Hotel and Area Information page features two local stays and names On Location as Official Travel Package Provider.",
          facts: [
            "Watkins Glen Harbor Hotel",
            "Inn at Glenora Wine Cellars",
            "Watkins Glen Area Visitor Center, 214 N Franklin St",
            "On Location: Official Travel Package Provider"
          ],
          source: src(
            "https://www.theglen.com/area-accommodations/",
            "Watkins Glen International hotel and area information"
          )
        }
      ]
    },
    "new-hampshire-motor-speedway": {
      address: {
        text: "1122 Route 106 North, Loudon, NH 03307",
        source: src(
          "https://www.nhms.com/about/contact-us/",
          "New Hampshire Motor Speedway contact"
        )
      },
      airports: [
        airport(
          "MHT",
          "Manchester-Boston Regional",
          37.6,
          60,
          "https://router.project-osrm.org/route/v1/driving/-71.4388087,42.9306656;-71.4577601,43.3598207?overview=false"
        ),
        airport(
          "BOS",
          "Boston Logan",
          84.1,
          113,
          "https://router.project-osrm.org/route/v1/driving/-71.0136401,42.3631767;-71.4577601,43.3598207?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "General parking is free. On Friday and Saturday all traffic uses the South Entrance, and on Sunday southbound traffic uses the South Entrance while northbound traffic uses the North Entrance.",
          facts: [
            "Daily lots open by 7 a.m.",
            "Paid areas: Premium Parking, Village Green Tailgate, S1 Lot, Overlook Tailgate Hill and N14 Lot",
            "No overnight parking except with paid camping"
          ],
          source: src(
            "https://www.nhms.com/fans/directions/",
            "New Hampshire Motor Speedway directions"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "For the September 24 to 26, 2027 weekend, S6 Lot, X Lot and Tent Camping S7 were on sale. Infield, Trackside Terrace, Turn Three, N4 and S8 were sold out with a waitlist.",
          facts: [
            "Camping requires a minimum of two Sunday tickets",
            "Tent camping only in S7, first come, first served from 8 a.m. Thursday",
            "RVs must be self-contained, with no hook-ups or dumping",
            "S9: handicapped spots only. S4: waitlist only"
          ],
          source: src(
            "https://www.nhms.com/events/nascar-cup-series/camping/",
            "New Hampshire Motor Speedway NASCAR camping"
          )
        },
        {
          kind: "rideshare",
          title: "Rideshare and trams",
          body: "During NASCAR weekend, Uber and Lyft pickup and drop-off is in front of the Main Office, immediately left at the Main Entrance off Route 106. Trams and golf cart shuttle services run to and from the grandstand area.",
          facts: ["The parking map shows Blue, Red and Green tram routes"],
          source: src(
            "https://www.nhms.com/fans/directions/",
            "New Hampshire Motor Speedway directions"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "Clear bags are recommended and soft-sided coolers up to 14 by 14 by 14 inches are allowed. Alcohol is allowed, but no glass.",
          facts: [
            "Hard or foam coolers are prohibited",
            "Umbrellas, wagons and collapsible chairs are prohibited",
            "The facility is cashless"
          ],
          source: src(
            "https://www.nhms.com/events/policies/",
            "New Hampshire Motor Speedway policies"
          )
        }
      ]
    },
    "homestead-miami-speedway": {
      address: {
        text: "One Ralph Sanchez Speedway Boulevard, Homestead, FL 33035-1501",
        source: src(
          "https://www.homesteadmiamispeedway.com/contact-us/",
          "Homestead-Miami Speedway contact"
        )
      },
      airports: [
        airport(
          "MIA",
          "Miami International",
          31.4,
          53,
          "https://router.project-osrm.org/route/v1/driving/-80.2867234,25.7949789;-80.4094304,25.4517516?overview=false"
        )
      ],
      cards: [
        {
          kind: "parking",
          title: "Parking",
          body: "All parking for the event requires a paid pass, and free parking is not available on site. Advance purchase is strongly recommended.",
          facts: [
            "Lots 1, 2, 3 and 6: general paid parking, advance purchase required",
            "Lot 4: advance purchase, limited day-of parking until capacity",
            "Lot 5: ADA reserved, state placard or plate",
            "Bus parking on Alex Muxo Jr. Boulevard"
          ],
          source: src(
            "https://www.homesteadmiamispeedway.com/parking-directions/",
            "Homestead-Miami Speedway parking and directions"
          )
        },
        {
          kind: "camping",
          title: "Camping",
          body: "The camping page offers a presale sign-up for 2027, with no prices or sold-out status shown. Quiet hours are 12:00 a.m. to 6:00 a.m.",
          facts: [
            "RV Park-Reserved: outside, about 20 by 50 feet, 24-hour security",
            "RV Park-Unreserved: self-contained units only, showers",
            "Tent Site Only: about 20 by 20 feet, no hookups",
            "Infield Tailgate: 20 by 30 feet, first come, first served, admission for 8"
          ],
          source: src(
            "https://www.homesteadmiamispeedway.com/camping/",
            "Homestead-Miami Speedway camping"
          )
        },
        {
          kind: "rideshare",
          title: "Rideshare and trams",
          body: "The official rideshare pickup and drop-off is near Lot 8 at Alex Muxo Jr. Boulevard and Speedway Boulevard. Complimentary trams run on three routes.",
          facts: [
            "Blue tram: Park and Ride Lot to Gate A",
            "Purple tram: infield, credentials and Main Street pickup",
            "Red tram: Speedway Boulevard and Lot 8 pickup",
            "ADA parking in Lot 5 with shuttle services"
          ],
          source: src(
            "https://www.homesteadmiamispeedway.com/fan-guide/",
            "Homestead-Miami Speedway fan guide"
          )
        },
        {
          kind: "bags",
          title: "Bags and coolers",
          body: "Bags may be up to 18 by 18 by 14 inches, with no more than two bags per person. A soft-sided cooler up to 14 by 14 by 14 inches is allowed, with no glass bottles.",
          facts: [
            "The full permitted and prohibited list is in the linked gate policy graphic"
          ],
          source: src(
            "https://www.homesteadmiamispeedway.com/fan-guide/",
            "Homestead-Miami Speedway fan guide"
          )
        }
      ]
    },
    "north-wilkesboro-speedway": {
      address: null,
      airports: [],
      cards: []
    }
  }
