import type { CircuitNote } from "@/lib/companion/schemas"
import { SPA_BAG_POLICY } from "@/data/companion/circuits"
import { SPA_GP_FAQS } from "@/data/companion/sources"
import {
  BAG_POLICY_REVIEW_BY,
  PACKING_VERIFIED_AT,
  OFFICIAL_ALBERT_PARK_CIRCUIT,
  OFFICIAL_ALBERT_PARK_CIRCUIT_2,
  OFFICIAL_AUTODROMO_ENZO_E_DINO_FERRARI,
  OFFICIAL_AUTODROMO_INTERNAZIONALE_DEL_MUGELLO,
  OFFICIAL_AUTODROMO_INTERNAZIONALE_DEL_MUGELLO_2,
  OFFICIAL_BAHRAIN_INTERNATIONAL_CIRCUIT,
  OFFICIAL_BRANDS_HATCH,
  OFFICIAL_BRANDS_HATCH_2,
  OFFICIAL_BRISTOL_MOTOR_SPEEDWAY,
  OFFICIAL_CHARLOTTE_MOTOR_SPEEDWAY,
  OFFICIAL_CIRCUITO_DE_JEREZ_ANGEL_NIETO,
  OFFICIAL_CIRCUIT_DE_BARCELONA_CATALUNYA,
  OFFICIAL_CIRCUIT_DE_BARCELONA_CATALUNYA_2,
  OFFICIAL_CIRCUIT_DE_LA_SARTHE,
  OFFICIAL_CIRCUIT_DE_LA_SARTHE_2,
  OFFICIAL_CIRCUIT_GILLES_VILLENEUVE,
  OFFICIAL_CIRCUIT_GILLES_VILLENEUVE_2,
  OFFICIAL_CIRCUIT_OF_THE_AMERICAS,
  OFFICIAL_CIRCUIT_OF_THE_AMERICAS_2,
  OFFICIAL_CIRCUIT_ZANDVOORT,
  OFFICIAL_DOVER_MOTOR_SPEEDWAY,
  OFFICIAL_ECHOPARK_SPEEDWAY,
  OFFICIAL_ECHOPARK_SPEEDWAY_2,
  OFFICIAL_INDIANAPOLIS_MOTOR_SPEEDWAY_2,
  OFFICIAL_INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE,
  OFFICIAL_LAS_VEGAS_MOTOR_SPEEDWAY,
  OFFICIAL_MIAMI_INTERNATIONAL_AUTODROME,
  OFFICIAL_MIAMI_INTERNATIONAL_AUTODROME_2,
  OFFICIAL_NASHVILLE_SUPERSPEEDWAY,
  OFFICIAL_NASHVILLE_SUPERSPEEDWAY_2,
  OFFICIAL_POCONO_RACEWAY,
  OFFICIAL_ROAD_AMERICA,
  OFFICIAL_SHANGHAI_INTERNATIONAL_CIRCUIT,
  OFFICIAL_SILVERSTONE_CIRCUIT,
  OFFICIAL_SILVERSTONE_CIRCUIT_2,
  OFFICIAL_STREETS_OF_ARLINGTON,
  OFFICIAL_STREETS_OF_ARLINGTON_2,
  OFFICIAL_STREETS_OF_DETROIT,
  OFFICIAL_STREETS_OF_LONG_BEACH,
  OFFICIAL_STREETS_OF_LONG_BEACH_2,
  OFFICIAL_STREETS_OF_ST_PETERSBURG,
  OFFICIAL_SUZUKA_INTERNATIONAL_RACING_COURSE,
  OFFICIAL_SUZUKA_INTERNATIONAL_RACING_COURSE_2,
  OFFICIAL_SUZUKA_INTERNATIONAL_RACING_COURSE_3,
  OFFICIAL_TEXAS_MOTOR_SPEEDWAY,
  OFFICIAL_TEXAS_MOTOR_SPEEDWAY_2,
  OFFICIAL_WORLD_WIDE_TECHNOLOGY_RACEWAY_GATEWAY
} from "@/data/companion/packing-sources"

/**
 * What each circuit's own official pages say about bags and getting around.
 * A bag policy appears only where an official circuit, promoter or series
 * event page states it, and carries the page, the event and edition it
 * covers, `verified_at` and `review_by`. A circuit with no verifiable official
 * page has no `bag_policy`; `listPackingCoverageGaps` reports it.
 */
export const circuitNotes: CircuitNote[] = [
  {
    circuit_slug: "circuit-de-spa-francorchamps",
    bag_policy: {
      ...SPA_BAG_POLICY,
      edition_year: null,
      other_rules: [],
      source: SPA_GP_FAQS,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "signal",
        text: "The organiser says there is no Wi-Fi on site.",
        source: SPA_GP_FAQS
      },
      {
        topic: "other",
        text: "The organiser says earplugs are sold in the F1 shops on site.",
        source: SPA_GP_FAQS
      },
      {
        topic: "other",
        text: "There is no ATM at the circuit, and food and drink stands take cards other than American Express.",
        source: SPA_GP_FAQS
      }
    ],
    sources: [SPA_GP_FAQS],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "bahrain-international-circuit",
    bag_policy: {
      event_scope:
        "Formula 1 Gulf Air Bahrain Grand Prix 2027 ticket terms and conditions, as published by the circuit as promoter (page dated September 30, 2026)",
      edition_year: 2027,
      size_limit: { status: "none_published" },
      other_rules: [
        "Spectators must make their person and bags available for inspection",
        "Entry can be refused or the person ejected if inspection is refused",
        "Prohibited items may be surrendered to stay in; surrendered items may be disposed of"
      ],
      prohibited_items: [
        "Bottles",
        "Cans",
        "Glass vessels",
        "Illegal substances",
        "Knives",
        "Bladed items",
        "Fireworks",
        "Smoke canisters",
        "Personal protection sprays",
        "Air-horns",
        "Vuvuzelas",
        "Whistles",
        "Flares",
        "Firearms",
        "Ammunition",
        "Weapons",
        "Dangerous or hazardous items",
        "Drones or similar equipment",
        "Phone jammers",
        "Radio scanners",
        "Walkie-talkies",
        "Laser devices",
        "Selfie sticks",
        "Bicycles",
        "Roller-skates",
        "Skateboards",
        "Scooters",
        "Prams",
        "Items the promoter considers could be used to sabotage or damage property",
        "Items of a political or religious nature, or bearing offensive slogans or messages"
      ],
      allowed_items: [
        "Personal electronic devices such as still cameras and mobile phones, for personal use only"
      ],
      source: OFFICIAL_BAHRAIN_INTERNATIONAL_CIRCUIT,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "shade_and_shelter",
        text: "The terms warn that some areas of the venue may be exposed to direct sunlight and heat and advise sun, eye and ear protection and regular hydration.",
        source: OFFICIAL_BAHRAIN_INTERNATIONAL_CIRCUIT
      }
    ],
    sources: [OFFICIAL_BAHRAIN_INTERNATIONAL_CIRCUIT],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "suzuka-international-racing-course",
    bag_policy: {
      event_scope:
        "2027 Formula 1 Japanese Grand Prix notes on tickets and race viewing, as published by Suzuka Circuit; the page lists banned items but no bag size rules",
      edition_year: 2027,
      size_limit: { status: "none_published" },
      other_rules: [],
      prohibited_items: [
        "Tents",
        "Parasols",
        "Bicycles, kick scooters, roller skates and skateboards, including mobility aids for people who can walk unaided",
        "Pets and animals other than assistance dogs",
        "Cameras and video cameras 26 cm or longer in total, in spectator seats and area seats (photographer area excepted)"
      ],
      allowed_items: [
        "Leisure sheets in the West Area only, about 60 cm by 70 cm per person",
        "Raincoats and ponchos (preferred to umbrellas in the rain)",
        "Assistance dogs"
      ],
      source: OFFICIAL_SUZUKA_INTERNATIONAL_RACING_COURSE,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "walking",
        text: "The circuit advises wearing comfortable shoes you are used to walking in, and says sandals are not recommended even in warm weather.",
        source: OFFICIAL_SUZUKA_INTERNATIONAL_RACING_COURSE_2
      },
      {
        topic: "signal",
        text: "The circuit says cashless payment is growing on site, but some purchases may not accept digital methods, so carrying cash is advised.",
        source: OFFICIAL_SUZUKA_INTERNATIONAL_RACING_COURSE_2
      },
      {
        topic: "signal",
        text: "For the 2025 race, Formula 1's visitor guide said public Wi-Fi would be available at the circuit and that a few stores take cash only.",
        source: OFFICIAL_SUZUKA_INTERNATIONAL_RACING_COURSE_3
      }
    ],
    sources: [
      OFFICIAL_SUZUKA_INTERNATIONAL_RACING_COURSE,
      OFFICIAL_SUZUKA_INTERNATIONAL_RACING_COURSE_2,
      OFFICIAL_SUZUKA_INTERNATIONAL_RACING_COURSE_3
    ],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "shanghai-international-circuit",
    bag_policy: {
      event_scope:
        "2025 Chinese Grand Prix visitor FAQ, as published by Formula 1; the latest official list found, and no bag size limit is stated",
      edition_year: 2025,
      size_limit: { status: "none_published" },
      other_rules: [],
      prohibited_items: [
        "Firearms, ammunition and explosives",
        "Imitation guns and weapon-like devices such as slingshots and daggers",
        "Fireworks, petrol, alcohol, lighters, matches and other flammable or explosive goods",
        "Toxic, corrosive and radioactive chemicals",
        "Hazardous biological agents and pathogens",
        "Illegal drugs",
        "Flags, retractable flagpoles, banners, signs, lighted signs, laser pointers and projectors",
        "Glass bottles and cups, easily thrown food and drink, large hard fruit and food, knives",
        "Banners and slogans with political, racial, religious, riotous or commercial content",
        "Amplification equipment such as instruments, whistles, horns and drums",
        "Bats, long-handled umbrellas, pointed umbrellas and other sticks or sharp objects",
        "Balls, rackets and flying discs",
        "Unauthorised professional photo and video equipment, tripods and monopods",
        "Items that disrupt the event, such as radios, laser devices, lighting, projection equipment and walkie-talkies",
        "Drones and other flying machines",
        "Other items banned by law or judged unsafe by security police"
      ],
      allowed_items: [
        "Digital tickets on a phone or tablet",
        "Sunscreen",
        "Cap or hat",
        "Jacket or raincoat",
        "Food and drink for personal consumption, no glass"
      ],
      source: OFFICIAL_SHANGHAI_INTERNATIONAL_CIRCUIT,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "shade_and_shelter",
        text: "The 2025 visitor guide lists shade and seating among the circuit facilities, alongside toilets, free water refill stations and medical facilities.",
        source: OFFICIAL_SHANGHAI_INTERNATIONAL_CIRCUIT
      },
      {
        topic: "signal",
        text: "The 2025 visitor guide said there is no public Wi-Fi for visitors and that cash and card can both be used at the circuit.",
        source: OFFICIAL_SHANGHAI_INTERNATIONAL_CIRCUIT
      }
    ],
    sources: [OFFICIAL_SHANGHAI_INTERNATIONAL_CIRCUIT],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "albert-park-circuit",
    bag_policy: {
      event_scope:
        "Formula 1 Moët & Chandon Australian Grand Prix 2027 attendance conditions (prohibited items clause), as published by the Australian Grand Prix Corporation (page dated September 28, 2026)",
      edition_year: 2027,
      size_limit: { status: "none_published" },
      other_rules: [
        "Bags, baskets and pockets may be inspected at any time; refusing can mean refused entry",
        "Polystyrene eskies and cooler bags are acceptable; hard-cased eskies are not"
      ],
      prohibited_items: [
        "Illegal substances",
        "Alcoholic beverages (unless bought at the event)",
        "Glass bottles and containers (unless bought at the event)",
        "Beverage containers with a broken manufacturer's seal (unless bought at the event)",
        "Hard-cased eskies and ice boxes",
        "Chairs, lounges, benches and stools other than folding chairs and folding stools",
        "Clothing with racist, indecent or obscene language or images, or that is intimidating",
        "Prohibited or controlled weapons, firearms and dangerous goods",
        "Animals other than assistance animals",
        "Metal flag or banner poles, extendable poles over 1 m, and flags or banners used against the conditions",
        "Whistles, loud hailers and public address systems",
        "Electronic or broadcast equipment that may interfere with event communications",
        "Flares, fireworks and laser pointers",
        "Vehicles including golf buggies, bicycles, skateboards, roller skates, roller blades and scooters (access exceptions for disability)",
        "Items with no ordinary use at the event that could damage property or disrupt the event, including spray paint",
        "Items intended for distribution or sale",
        "Drones, spider cameras and other aerial recording equipment",
        "Camera lenses longer than 30 cm, or other items that could obstruct others' view",
        "Recording equipment that may breach filming rules, including audio recorders, tripods and monopods",
        "Political, religious or offensive items such as flags, clothing, banners and signs"
      ],
      allowed_items: [
        "Polystyrene eskies",
        "Cooler bags",
        "Folding chairs",
        "Folding stools",
        "Assistance animals",
        "Vehicles needed for access by people with a disability, health condition or impairment"
      ],
      source: OFFICIAL_ALBERT_PARK_CIRCUIT,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "signal",
        text: "For the 2025 race, Formula 1's visitor guide said there is no public Wi-Fi, and that cash and card are both accepted but there are no ATMs at the circuit.",
        source: OFFICIAL_ALBERT_PARK_CIRCUIT_2
      },
      {
        topic: "other",
        text: "For 2025, free shuttle trams ran to and from Albert Park from 05:30 to 22:00, every 1–2 minutes at peak times and every 3–10 minutes otherwise.",
        source: OFFICIAL_ALBERT_PARK_CIRCUIT_2
      }
    ],
    sources: [OFFICIAL_ALBERT_PARK_CIRCUIT, OFFICIAL_ALBERT_PARK_CIRCUIT_2],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "silverstone-circuit",
    bag_policy: {
      event_scope:
        "2026 British Grand Prix, as published by the circuit; no list specific to the 2027 6 Hours of Silverstone was found (page dated June 19, 2026)",
      edition_year: 2026,
      size_limit: { status: "none_published" },
      other_rules: [
        "Bags over 20 litres are not allowed",
        "Smaller day bags are permitted"
      ],
      prohibited_items: [
        "Alcohol",
        "Glass bottles, jars and other glass containers",
        "BBQs",
        "Illegal substances",
        "Private drones and remote-controlled aircraft",
        "Privately owned powered scooters, hoverboards and e-bikes (disability scooters exempt)",
        "Tents, gazebos, shelters and sun parasols",
        "Step ladders and similar items that could block other fans' view",
        "Fireworks, pyrotechnics, flares, lasers and smoke canisters",
        "Weapons and dangerous or offensive items",
        "Inappropriate fancy dress",
        "Protest items",
        "Animals, except registered assistance and guide dogs"
      ],
      allowed_items: [
        "Food for personal consumption",
        "Team merchandise",
        "Waterproof jacket or poncho",
        "Sun cream",
        "Hat or cap",
        "Compact umbrella",
        "Comfortable footwear",
        "Reusable water bottle (refill points on site)",
        "Portable phone charger"
      ],
      source: OFFICIAL_SILVERSTONE_CIRCUIT,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "walking",
        text: "For the 2027 British Grand Prix MotoGP, many car parks are on grassland and can be up to a 30-minute walk from the main gates.",
        source: OFFICIAL_SILVERSTONE_CIRCUIT_2
      },
      {
        topic: "terrain",
        text: "Silverstone describes itself as rural, and many of its car parks are on grass for the MotoGP weekend.",
        source: OFFICIAL_SILVERSTONE_CIRCUIT_2
      }
    ],
    sources: [OFFICIAL_SILVERSTONE_CIRCUIT, OFFICIAL_SILVERSTONE_CIRCUIT_2],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "brands-hatch",
    bag_policy: {
      event_scope:
        "2026 prohibited items list on the circuit's security page, which applies to Brands Hatch events of any size; no Formula E-specific list found",
      edition_year: 2026,
      size_limit: { status: "none_published" },
      other_rules: [
        "Have your bag ready to be searched at the gates if staff ask",
        "Do not leave your bag unattended at any time",
        "Report suspicious items to a team member"
      ],
      prohibited_items: [
        "BBQs, except in Southbank parking",
        "Restricted and illegal substances",
        "Offensive weapons",
        "Items considered dangerous, offensive or unsuitable",
        "Drones or remote-controlled aircraft",
        "Lasers",
        "Fireworks or pyrotechnics",
        "Items that could be used for ambush marketing",
        "Smoke canisters",
        "Large tents or shelters, including gazebos",
        "Powered scooters (disability scooters excluded) and hoverboards",
        "Electric cycles",
        "Radio-controlled cars",
        "Bicycles",
        "Sun parasols",
        "Animals, except guide dogs",
        "Items that could be used for protest, such as flags, certain clothing or locking-on items"
      ],
      allowed_items: [],
      source: OFFICIAL_BRANDS_HATCH,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "other",
        text: "The circuit's FAQ says spectators may bring their own food and drink, including alcohol.",
        source: OFFICIAL_BRANDS_HATCH_2
      },
      {
        topic: "signal",
        text: "Free Wi-Fi (network MSV-HOTSPOT-WIFI) is available from the pit garages, spectator grandstands and venue restaurants.",
        source: OFFICIAL_BRANDS_HATCH_2
      },
      {
        topic: "signal",
        text: "A cash machine is by the Megastore shop opposite the Kentagon Restaurant, and gate tickets can be paid for by cash or card.",
        source: OFFICIAL_BRANDS_HATCH_2
      },
      {
        topic: "terrain",
        text: "Parking at headline events is field-based, on a mixture of surfaces.",
        source: OFFICIAL_BRANDS_HATCH_2
      },
      {
        topic: "shade_and_shelter",
        text: "Small, open-fronted tents are allowed in general spectator areas, while larger gazebos may be removed.",
        source: OFFICIAL_BRANDS_HATCH_2
      }
    ],
    sources: [OFFICIAL_BRANDS_HATCH, OFFICIAL_BRANDS_HATCH_2],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "circuit-zandvoort",
    bag_policy: {
      event_scope:
        "Circuit Zandvoort general house rules (version 3.3, undated), written for the Formula 1 Dutch Grand Prix and other events at the circuit; a Formula E-specific list may differ",
      edition_year: null,
      size_limit: { status: "none_published" },
      other_rules: [
        "Bags larger than A4 size and thicker than 10 cm are not allowed",
        "Bags for personal medical items receive a bag tag and are inspected",
        "Staff may inspect bags, hand luggage and jackets on entry"
      ],
      prohibited_items: [
        "Soft or hard drugs, laughing gas, tear gas and glassware",
        "Weapons, objects resembling weapons and offensive objects",
        "Flags on poles longer than one metre",
        "Spray cans, except sunscreen, deodorant and perfume",
        "Gas stoves and (disposable) barbecues",
        "Umbrellas",
        "Musical instruments, sound devices and horns",
        "All types of fireworks, flares and smoke effects",
        "Provocative expressions on clothing or banners",
        "Coolers, with or without contents",
        "Foldable chairs and stools",
        "Items too large to fit under a grandstand seat",
        "Pets, except assistance dogs",
        "Roller skates, inline skates, skateboards, hoverboards, scooters, bicycles and mopeds",
        "Electric mobility scooters and non-folding wheelchairs that do not fit under a grandstand",
        "Promotional materials such as flyers, leaflets and banners",
        "Professional film, photo or sound equipment (cameras with detachable lenses count as professional)",
        "Selfie sticks and drones",
        "Outside food and drink, except baby food and food needed for medical reasons"
      ],
      allowed_items: [
        "Baby food and food needed for medical reasons",
        "Bags for personal medical items (tagged and inspected)",
        "Assistance dogs",
        "Wheelchairs and foldable electric mobility scooters that fit under a grandstand",
        "Smartphones and small devices for personal filming"
      ],
      source: OFFICIAL_CIRCUIT_ZANDVOORT,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "other",
        text: "The house rules say there are no lockers for storing confiscated items, and confiscated items are discarded.",
        source: OFFICIAL_CIRCUIT_ZANDVOORT
      },
      {
        topic: "other",
        text: "Sound levels can exceed 80 dBA, and hearing protection is on sale at the event site.",
        source: OFFICIAL_CIRCUIT_ZANDVOORT
      }
    ],
    sources: [OFFICIAL_CIRCUIT_ZANDVOORT],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "circuit-de-la-sarthe",
    bag_policy: {
      event_scope:
        "2026 rules and regulations of the Le Mans circuits, covering the whole sports enclosure including the 24 Hours and Bugatti circuits; the 24 Hours event page says the full list of authorised and prohibited objects will be announced later",
      edition_year: 2026,
      size_limit: { status: "none_published" },
      other_rules: [
        "Bags are inspected at the entrances",
        "Body searches and magnetometer screening may be carried out with the person's consent",
        "Checking of all luggage, bags and parcels may be imposed at entrances and exits in an emergency"
      ],
      prohibited_items: [
        "Sharp or blunt objects",
        "Bulky or dangerous objects",
        "Objects that can be turned into a weapon",
        "Explosive, flammable or volatile substances",
        "Pyrotechnic products",
        "Glass packaging inside the sports enclosure",
        "Drones",
        "Projectiles thrown towards the grandstands or track",
        "Animals, except dogs accompanying holders of a disability card",
        "Stepladders, scaffolding and similar lifting equipment, unless authorised",
        "Skateboards, scooters, bicycles, roller skates, hoverboards and similar personal vehicles",
        "Clothing or masks covering the whole face, except for medical reasons",
        "Drugs and other illicit products"
      ],
      allowed_items: [],
      source: OFFICIAL_CIRCUIT_DE_LA_SARTHE,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "walking",
        text: "For the 2024 race, the tram line T1 terminus was next to the East Gate.",
        source: OFFICIAL_CIRCUIT_DE_LA_SARTHE_2
      }
    ],
    sources: [OFFICIAL_CIRCUIT_DE_LA_SARTHE, OFFICIAL_CIRCUIT_DE_LA_SARTHE_2],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "bugatti-circuit",
    bag_policy: {
      event_scope:
        "2026 rules and regulations of the Le Mans circuits, whose sports enclosure explicitly includes the Bugatti circuit; not specific to the MotoGP French Grand Prix",
      edition_year: 2026,
      size_limit: { status: "none_published" },
      other_rules: [
        "Bags are inspected at the entrances",
        "Body searches and magnetometer screening may be carried out with the person's consent",
        "Checking of all luggage, bags and parcels may be imposed at entrances and exits in an emergency"
      ],
      prohibited_items: [
        "Sharp or blunt objects",
        "Bulky or dangerous objects",
        "Objects that can be turned into a weapon",
        "Explosive, flammable or volatile substances",
        "Pyrotechnic products",
        "Glass packaging inside the sports enclosure",
        "Drones",
        "Projectiles thrown towards the grandstands or track",
        "Animals, except dogs accompanying holders of a disability card",
        "Stepladders, scaffolding and similar lifting equipment, unless authorised",
        "Skateboards, scooters, bicycles, roller skates, hoverboards and similar personal vehicles",
        "Clothing or masks covering the whole face, except for medical reasons",
        "Drugs and other illicit products"
      ],
      allowed_items: [],
      source: OFFICIAL_CIRCUIT_DE_LA_SARTHE,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [],
    sources: [OFFICIAL_CIRCUIT_DE_LA_SARTHE],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "autodromo-enzo-e-dino-ferrari",
    bag_policy: {
      event_scope:
        "General regulations of the Autodromo for areas open to the public (article 4.2), undated; no list specific to the 2027 6 Hours of Imola was found",
      edition_year: null,
      size_limit: { status: "none_published" },
      other_rules: [],
      prohibited_items: [
        "Weapons and blunt objects",
        "Flares and signal rockets",
        "Fireworks and firecrackers",
        "Other devices emitting visible smoke or gas",
        "Flammable material and harmful substances",
        "Stones and knives",
        "Objects likely to offend or suitable for throwing",
        "Laser pointers",
        "Other objects that could disturb or endanger people"
      ],
      allowed_items: [],
      source: OFFICIAL_AUTODROMO_ENZO_E_DINO_FERRARI,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [],
    sources: [OFFICIAL_AUTODROMO_ENZO_E_DINO_FERRARI],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "circuit-de-barcelona-catalunya",
    bag_policy: {
      event_scope:
        "General list of items that cannot be brought into the circuit, published on the circuit's visitor page and not tied to a single event year",
      edition_year: null,
      size_limit: { status: "none_published" },
      other_rules: [],
      prohibited_items: [
        "Glass, metal, ceramic or wooden containers",
        "Plastic bottles or cartons larger than 1.5 litres (caps included)",
        "Alcoholic beverages",
        "Dangerous objects such as knives and scissors",
        "Umbrellas with spikes or sharp tops",
        "Pets and companion animals",
        "Scooters, bicycles and other personal mobility devices",
        "Flares and smoke containers",
        "Professional image recording equipment and drones",
        "Banners, flags or signs inciting violence or terrorism, or threatening, insulting or harassing people"
      ],
      allowed_items: [],
      source: OFFICIAL_CIRCUIT_DE_BARCELONA_CATALUNYA,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "walking",
        text: "The walk from the Verneda del Congost – Rec Molinar bus stop in Montmeló to the circuit takes about 10 minutes.",
        source: OFFICIAL_CIRCUIT_DE_BARCELONA_CATALUNYA
      },
      {
        topic: "walking",
        text: "The walk from the Can Cabanyes – Can Gordi bus stop in Granollers to the circuit takes about 10 minutes.",
        source: OFFICIAL_CIRCUIT_DE_BARCELONA_CATALUNYA
      },
      {
        topic: "other",
        text: "For the 2025 Formula 1 weekend, the circuit's FAQ allowed plastic or cardboard containers of up to 1.5 litres and stated that the whole circuit perimeter could be walked via the general access area.",
        source: OFFICIAL_CIRCUIT_DE_BARCELONA_CATALUNYA_2
      }
    ],
    sources: [
      OFFICIAL_CIRCUIT_DE_BARCELONA_CATALUNYA,
      OFFICIAL_CIRCUIT_DE_BARCELONA_CATALUNYA_2
    ],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "circuito-de-jerez-angel-nieto",
    bag_policy: {
      event_scope:
        "2027 Gran Premio de España (MotoGP) information page, as published by the circuit; some access details were still marked as coming soon",
      edition_year: 2027,
      size_limit: { status: "none_published" },
      other_rules: [
        "Visitors may be searched, and security staff remove dangerous items such as glass or knives at the entrances",
        "No bag size limit is stated"
      ],
      prohibited_items: [
        "Drink, food and other containers made of metal, glass, ceramic, wood or similar materials",
        "Weapons or objects with similar effects",
        "Flares, firecrackers, explosives, flammable, smoke-producing or corrosive products and other pyrotechnics",
        "Products over 500 g or 500 ml that could be thrown",
        "Any alcoholic drink",
        "Narcotic, psychotropic, stimulant or similar substances",
        "Banners, flags or signs inciting violence or demeaning people on grounds such as race, religion, disability, age, sex or sexual orientation",
        "Animals (assistance dogs excepted)",
        "Skateboards, bicycles and other unauthorised means of transport",
        "Drones"
      ],
      allowed_items: [
        "Your own food and drink (subject to the container and alcohol rules)"
      ],
      source: OFFICIAL_CIRCUITO_DE_JEREZ_ANGEL_NIETO,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "terrain",
        text: "The circuit describes itself as a large site with long walks and areas of uneven ground.",
        source: OFFICIAL_CIRCUITO_DE_JEREZ_ANGEL_NIETO
      },
      {
        topic: "signal",
        text: "The circuit warns that connection problems may occur over the race weekend and advises downloading tickets in advance.",
        source: OFFICIAL_CIRCUITO_DE_JEREZ_ANGEL_NIETO
      },
      {
        topic: "signal",
        text: "There is no cash machine on site, so visitors should bring cash.",
        source: OFFICIAL_CIRCUITO_DE_JEREZ_ANGEL_NIETO
      }
    ],
    sources: [OFFICIAL_CIRCUITO_DE_JEREZ_ANGEL_NIETO],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "autodromo-internazionale-del-mugello",
    notes: [
      {
        topic: "shade_and_shelter",
        text: "Of the four grandstands at the MotoGP round, only one, with 3,000 seats opposite the start/finish line, is covered.",
        source: OFFICIAL_AUTODROMO_INTERNAZIONALE_DEL_MUGELLO
      },
      {
        topic: "other",
        text: "The circuit's FAQ states that glass bottles and other glass containers are not permitted.",
        source: OFFICIAL_AUTODROMO_INTERNAZIONALE_DEL_MUGELLO_2
      }
    ],
    sources: [
      OFFICIAL_AUTODROMO_INTERNAZIONALE_DEL_MUGELLO,
      OFFICIAL_AUTODROMO_INTERNAZIONALE_DEL_MUGELLO_2
    ],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "circuit-gilles-villeneuve",
    bag_policy: {
      event_scope:
        "2027 Formula 1 Grand Prix du Canada FAQ (May 20–23, 2027), as published by the promoter (page dated May 20–23, 2027 (event dates shown on the page))",
      edition_year: 2027,
      size_limit: {
        status: "limit",
        max_length_cm: 45.7,
        max_width_cm: 25.4,
        max_height_cm: 22.8
      },
      other_rules: [
        "Coolers and backpacks must fit within the size limit",
        "Grandstand ticket holders must keep their cooler or bag under their seat",
        "Bag contents are checked at a security check at the entrance"
      ],
      prohibited_items: [
        "Alcoholic drinks bought off-site or brought in from outside",
        "Ladders and stepladders",
        "Bicycles, skateboards and scooters",
        "Glass containers",
        "Firearms, edged weapons, electric pulse guns and other dangerous objects",
        "Umbrellas and structures that block views or create safety risks",
        "Burners and barbecues",
        "Provocative, defamatory or protest signs and banners",
        "Electrical equipment that needs a generator",
        "Drones and laser pointers",
        "Animals other than guide and assistance dogs"
      ],
      allowed_items: [
        "Cameras for personal use",
        "Items that do not disturb other spectators",
        "Strollers, walkers and wheelchairs",
        "Portable radios, mobile phones and similar devices",
        "Food and non-alcoholic drinks for personal use",
        "Folding benches or chairs (General Admission only)",
        "National flags",
        "Coolers and backpacks within the size limit",
        "Cigarettes, cigars and vapes in designated smoking areas only"
      ],
      source: OFFICIAL_CIRCUIT_GILLES_VILLENEUVE,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "signal",
        text: "There is no free Wi-Fi network on the circuit; Wi-Fi is offered only in private suites on request, at the guest's expense.",
        source: OFFICIAL_CIRCUIT_GILLES_VILLENEUVE
      },
      {
        topic: "signal",
        text: "There are no cash machines on site and cash is not accepted, so only debit and credit cards work.",
        source: OFFICIAL_CIRCUIT_GILLES_VILLENEUVE
      },
      {
        topic: "other",
        text: "The 2026 visitor guide encouraged reusable bottles and pointed to free water-refill stations on site, noting that glass is not accepted.",
        source: OFFICIAL_CIRCUIT_GILLES_VILLENEUVE_2
      }
    ],
    sources: [
      OFFICIAL_CIRCUIT_GILLES_VILLENEUVE,
      OFFICIAL_CIRCUIT_GILLES_VILLENEUVE_2
    ],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "circuit-of-the-americas",
    bag_policy: {
      event_scope:
        "Motorsport events at Circuit of The Americas, as published by the venue; the bag size limit is stated for major races. Page carries a 2026 footer and is not dated",
      edition_year: 2026,
      size_limit: {
        status: "limit",
        max_length_cm: 30.5,
        max_width_cm: 30.5,
        max_height_cm: 50.8
      },
      other_rules: [
        "All bags, purses and backpacks are subject to security screening",
        "Camelback-style backpacks are allowed if empty",
        "Medically necessary items may be allowed after inspection",
        "Concert upgrade areas at Formula 1 weekend have narrower clear-bag rules"
      ],
      prohibited_items: [
        "Weapons, including guns, knives, pepper spray, handcuffs and nightsticks",
        "Explosives, fireworks and flares",
        "Drones",
        "Animals, except service dogs",
        "Outside food and beverages, including alcohol",
        "Bicycles, scooters, skateboards, Segways, golf carts, skates and hoverboards",
        "Illegal drugs and marijuana",
        "Bags larger than the size limit",
        "Coolers, thermoses and ice chests",
        "Glass containers",
        "E-liquids and vape juice",
        "Balls, Frisbees, balloons, horns, whistles, musical instruments and laser pointers",
        "Non-collapsible chairs",
        "Tents and canopies",
        "Unauthorised promotional or commercial material, including merchandise",
        "Signs or posters over 11 x 17 in (27.9 x 43.2 cm) or mounted on poles",
        "Offensive attire and items that block others' views"
      ],
      allowed_items: [
        "Baby strollers",
        "Binoculars",
        "Blankets",
        "Empty Camelback-style hydration packs",
        "One empty water bottle of 32 oz (946 ml) or less, no glass",
        "Personal cameras and detachable lenses, no tripods, bipods or monopods",
        "Portable, collapsible chairs",
        "Sunscreen in plastic bottles, no aerosols",
        "Small hand-held umbrellas",
        "Collapsible wagons in general admission areas"
      ],
      source: OFFICIAL_CIRCUIT_OF_THE_AMERICAS,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "signal",
        text: "At the 2026 United States Grand Prix the venue was cashless, accepting Visa, Discover and MasterCard.",
        source: OFFICIAL_CIRCUIT_OF_THE_AMERICAS_2
      },
      {
        topic: "walking",
        text: "The venue describes itself as large but accessible and recommends comfortable shoes, with trams running continuously between perimeter pick-up points at the 2026 United States Grand Prix.",
        source: OFFICIAL_CIRCUIT_OF_THE_AMERICAS_2
      },
      {
        topic: "shade_and_shelter",
        text: "The venue runs rain or shine, and staff direct guests to shelter in severe weather.",
        source: OFFICIAL_CIRCUIT_OF_THE_AMERICAS_2
      }
    ],
    sources: [
      OFFICIAL_CIRCUIT_OF_THE_AMERICAS,
      OFFICIAL_CIRCUIT_OF_THE_AMERICAS_2
    ],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "miami-international-autodrome",
    bag_policy: {
      event_scope:
        "Formula 1 Miami Grand Prix at the Miami International Autodrome, as published by the promoter; the policies page is headed 2027 but the bag text itself is not dated",
      edition_year: 2027,
      size_limit: {
        status: "limit",
        max_length_cm: 30.5,
        max_width_cm: 15.2,
        max_height_cm: 30.5
      },
      other_rules: [
        "Guests are encouraged not to bring bags",
        "Non-clear bags may not exceed 4.5 x 6.5 in (11.4 x 16.5 cm)",
        "All bags are searched by X-ray or by hand",
        "Oversized bags can be checked at Guest Experience Bag Check near gates 3, 5, 8 and 14, payable by card only",
        "Medically necessary items are allowed after inspection"
      ],
      prohibited_items: [
        "Oversized bags and non-clear bags over the small-bag limit",
        "Alcohol and illegal substances",
        "Coolers, ice chests, glass and thermoses",
        "Most outside food and beverage, with medical or dietary exceptions",
        "Aerosol cans, including pepper spray and sunscreen",
        "Tents, canopies, large umbrellas, chairs and flagpoles",
        "Video cameras, tripods, monopods, selfie sticks and audio recorders",
        "Seat cushions, with medical exceptions",
        "Smoking and vaping",
        "Weapons, fireworks and explosives",
        "Animals, except service animals",
        "Noisemakers, megaphones and two-way radios",
        "Projectiles, wagons, bicycles, skateboards, scooters and drones",
        "Signs, banners or flags that do not meet the sign rules",
        "Tablets or computers larger than 12 x 12 x 2 in (30.5 x 30.5 x 5.1 cm)"
      ],
      allowed_items: [
        "Clear plastic bags",
        "Small bags or fanny packs",
        "Diaper bags, subject to search",
        "Empty plastic or silicone drinking containers up to 32 oz (946 ml)",
        "Empty hydration packs with no pockets",
        "Factory-sealed plastic water bottles of 20 oz (591 ml) or less",
        "Clear reusable water bottles"
      ],
      source: OFFICIAL_MIAMI_INTERNATIONAL_AUTODROME,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "signal",
        text: "Complimentary fan Wi-Fi powered by Verizon is offered in designated areas of the autodrome.",
        source: OFFICIAL_MIAMI_INTERNATIONAL_AUTODROME_2
      },
      {
        topic: "signal",
        text: "Cash is not accepted at the Miami Grand Prix and there are no ATMs; cash can be exchanged for prepaid Visa gift cards at Guest Experience Headquarters.",
        source: OFFICIAL_MIAMI_INTERNATIONAL_AUTODROME_2
      },
      {
        topic: "walking",
        text: "Certain parking lots require guests to park off-site and take a shuttle to the event.",
        source: OFFICIAL_MIAMI_INTERNATIONAL_AUTODROME_2
      },
      {
        topic: "shade_and_shelter",
        text: "Umbrellas, tents and canopies are not allowed, and when lightning is detected the public address system directs guests to shelter.",
        source: OFFICIAL_MIAMI_INTERNATIONAL_AUTODROME_2
      }
    ],
    sources: [
      OFFICIAL_MIAMI_INTERNATIONAL_AUTODROME,
      OFFICIAL_MIAMI_INTERNATIONAL_AUTODROME_2
    ],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "streets-of-st-petersburg",
    bag_policy: {
      event_scope:
        "Firestone Grand Prix of St. Petersburg A-Z Info Guide, as published by the promoter for the 2026 edition (February 27 – March 1, 2026)",
      edition_year: 2026,
      size_limit: { status: "none_published" },
      other_rules: [
        "Bags, purses and backpacks are opened for inspection on entry",
        "Purses, backpacks and other small bags are permitted; no numeric size is given",
        "Large bags, including duffel bags, grocery bags and luggage, are prohibited"
      ],
      prohibited_items: [
        "Aerosol cans, except sunscreen",
        "Banners",
        "Camcorders",
        "Camera lenses longer than 10 in (25.4 cm)",
        "Coolers, including food and beverage",
        "Drones or other unmanned aircraft",
        "Firearms, knives, explosives and other weapons",
        "Fires, grills and fireworks",
        "Folding chairs",
        "Food and beverage",
        "Glass bottles or containers",
        "Golf carts for personal use",
        "Handbills or samples without written approval",
        "Confederate flags and other hateful flags, signs or imagery",
        "Illegal drugs",
        "Inflatables such as beach balls",
        "Items that obstruct views",
        "Laptop computers",
        "Large bags such as duffel and grocery bags and luggage",
        "Laser lights and pointers",
        "Motorcycles, off-road vehicles and bicycles",
        "Flammable or combustible materials, except small lighters",
        "Noisemakers, horns and helium balloons",
        "Mace and pepper spray",
        "Pets, except service animals",
        "Poles or sticks, except mobility aids",
        "Projectile items and missiles",
        "Roller blades, skateboards, skates and scooters",
        "Scaffolding and other structures",
        "Stadium seats"
      ],
      allowed_items: [
        "Aerosol sunscreen",
        "Binoculars, scanners and cameras with a small case",
        "Camera stands such as tripods and monopods, not to be used in the grandstands",
        "Purses, backpacks and other small bags",
        "Recognised mobility aids for guests with disabilities",
        "Refillable bottles",
        "Seat cushions",
        "Service animals",
        "Small personal handheld devices",
        "Strollers and similar items for children",
        "Umbrellas that do not obstruct others' view"
      ],
      source: OFFICIAL_STREETS_OF_ST_PETERSBURG,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "walking",
        text: "The SunRunner bus runs every 15 minutes at peak times and stops near Gate 1, with Gate 5 a short walk away.",
        source: OFFICIAL_STREETS_OF_ST_PETERSBURG
      },
      {
        topic: "walking",
        text: "Ground-level track crossings are offered at set times as an alternative to the walkover bridge, with the 2026 timings listed as to be confirmed.",
        source: OFFICIAL_STREETS_OF_ST_PETERSBURG
      }
    ],
    sources: [OFFICIAL_STREETS_OF_ST_PETERSBURG],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "streets-of-long-beach",
    bag_policy: {
      event_scope:
        "Acura Grand Prix of Long Beach prohibited-items page, as published by the promoter; footer is 2026 and the list is not dated. It does not set a general bag limit",
      edition_year: 2026,
      size_limit: { status: "none_published" },
      other_rules: [
        "No general bag size limit is published",
        "Organisers may search all persons, vehicles and property and confiscate prohibited items"
      ],
      prohibited_items: [
        "Alcohol",
        "Banners, signs or flags that block others' views",
        "Bikes, skateboards and hoverboards",
        "Drones and remote-controlled aircraft",
        "Fireworks",
        "Folding stadium seats",
        "Glass bottles and cans",
        "Weapons, including firearms, knives, mace and stun guns",
        "Hand-drawn wagons",
        "Ice chests larger than 14 in (35.6 cm)",
        "Ladders and step stools",
        "Large umbrellas",
        "Lawn furniture",
        "Pets other than service animals; emotional support animals are not allowed",
        "Motorised scooters and e-bikes",
        "Seat cushions larger than 11 x 14 in (27.9 x 35.6 cm)",
        "Skates and rollerblades",
        "Tripods",
        "Smoking and vaping in any grandstand"
      ],
      allowed_items: [
        "Pennant souvenirs",
        "Monopods",
        "Trained service animals"
      ],
      source: OFFICIAL_STREETS_OF_LONG_BEACH,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "walking",
        text: "The official rideshare and taxi drop-off point for the circuit is on First Street between Elm Avenue and Long Beach Boulevard.",
        source: OFFICIAL_STREETS_OF_LONG_BEACH_2
      }
    ],
    sources: [OFFICIAL_STREETS_OF_LONG_BEACH, OFFICIAL_STREETS_OF_LONG_BEACH_2],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "streets-of-arlington",
    bag_policy: {
      event_scope:
        "Java House Grand Prix of Arlington gate regulations, as published by the promoter; the page footer is 2026 and the companion A to Z guide gives the same bag sizes alongside the March 19–21, 2027 dates",
      edition_year: 2026,
      size_limit: {
        status: "limit",
        max_length_cm: 30.5,
        max_width_cm: 15.2,
        max_height_cm: 30.5
      },
      other_rules: [
        "One clear re-sealable 1-gallon plastic storage bag is permitted",
        "A small clutch purse no larger than 4.5 x 6.5 in (11.4 x 16.5 cm) is permitted, alone or inside an approved clear bag",
        "Backpacks, briefcases, camera and computer bags, cinch bags, fanny packs and luggage are prohibited",
        "Medically necessary items and diaper bags are allowed after inspection",
        "Mobile lockers are available outside all gates for items that do not meet the policy"
      ],
      prohibited_items: [
        "Smoking, including e-cigarettes and vaporisers",
        "Alcohol",
        "Animals, except service animals",
        "Cameras with lenses longer than 10 in (25.4 cm)",
        "Camera bags and cases, and binocular cases",
        "Chairs, stools and other seating",
        "Fireworks",
        "Firearms and weapons",
        "Food items",
        "Sports balls and projectiles",
        "Knives of any length",
        "Laser pointers",
        "Noisemakers",
        "Pyrotechnics and smoke bombs",
        "Signs or flags on sticks or poles, or larger than 3 x 5 ft (91.4 x 152.4 cm)",
        "Tripods, monopods and selfie sticks",
        "Drones",
        "Video cameras and video-capable devices, including GoPros",
        "Rollerblades, hoverboards, skateboards and bicycles",
        "Golf carts and scooters, except mobility aids",
        "Illegal drugs and paraphernalia",
        "Umbrellas inside grandstands, viewing platforms or other structures",
        "Large buggy strollers and hard-sided wagons",
        "Ladders, scaffolding and platforms",
        "Samples, stickers or flyers for distribution",
        "Coolers of any kind",
        "Dry ice",
        "Glass, metal or ceramic containers"
      ],
      allowed_items: [
        "Binoculars, scanners and headsets",
        "Empty non-metal cups up to 32 oz (946 ml)",
        "Umbrellas, not in grandstands or viewing platforms",
        "Collapsible canvas wagons and umbrella strollers, not in grandstands or viewing platforms",
        "Sunscreen, sunblock, hand sanitiser and bug spray",
        "Signs or flags one person can hold, without sticks or poles, that do not block views",
        "Small flat seat cushions without zips or pockets"
      ],
      source: OFFICIAL_STREETS_OF_ARLINGTON,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "signal",
        text: "The event is cashless, with concessions and vendors accepting only card or digital payments.",
        source: OFFICIAL_STREETS_OF_ARLINGTON_2
      },
      {
        topic: "shade_and_shelter",
        text: "Cooling stations are placed around the venue in severe heat, with water bottle filling stations throughout, and the event runs rain or shine.",
        source: OFFICIAL_STREETS_OF_ARLINGTON_2
      },
      {
        topic: "walking",
        text: "Golf cart shuttles in each car park take attendees to the closest entrance, and car parks open one hour before the gates each day.",
        source: OFFICIAL_STREETS_OF_ARLINGTON_2
      }
    ],
    sources: [OFFICIAL_STREETS_OF_ARLINGTON, OFFICIAL_STREETS_OF_ARLINGTON_2],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "streets-of-detroit",
    bag_policy: {
      event_scope:
        "Chevrolet Detroit Grand Prix presented by Lear, June 4–6, 2027, gate restrictions as published by the promoter; the page footer is 2026 and the list is not dated",
      edition_year: 2027,
      size_limit: {
        status: "limit",
        max_length_cm: 30.5,
        max_width_cm: 30.5,
        max_height_cm: 30.5
      },
      other_rules: [
        "The same 12 x 12 x 12 in limit applies to coolers",
        "There is no facility to check or hold prohibited items; items left at the gates are discarded"
      ],
      prohibited_items: [
        "Weapons of any kind, including pocket knives, firearms and ammunition",
        "Drones and similar remote-controlled devices",
        "Rollerblades, hoverboards, skateboards and bicycles",
        "Glass bottles or open containers",
        "Alcoholic beverages",
        "Illegal drugs and drug paraphernalia",
        "Video recording devices, camera stands and tripods",
        "Large buggy strollers and hard-sided wagons",
        "Ladders, scaffolding, platforms or other structures",
        "Stadium seats with a back rest",
        "Chairs of any type, permitted in tailgating spots only",
        "Samples, stickers or flyers for distribution",
        "Flags, banners and flagpoles",
        "Golf carts and scooters, except mobility aids for guests with disabilities",
        "Animals, other than assistance dogs"
      ],
      allowed_items: [
        "Umbrellas, not to be used in grandstands, viewing platforms or other structures",
        "Collapsible canvas wagons, not to be used in grandstands or viewing platforms",
        "Umbrella strollers",
        "Flat seat cushions of 18 in (45.7 cm) or less",
        "Chairs in tailgating spots only",
        "Mobility aid devices for guests with disabilities"
      ],
      source: OFFICIAL_STREETS_OF_DETROIT,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [],
    sources: [OFFICIAL_STREETS_OF_DETROIT],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "road-america",
    bag_policy: {
      event_scope:
        "Road America spectator FAQ, as published by the circuit for public events in general; it is not specific to the IndyCar weekend and gives no bag size limit",
      edition_year: null,
      size_limit: { status: "none_published" },
      other_rules: ["No bag rules or size limit are published"],
      prohibited_items: [
        "Personal golf carts, ATVs and unlicensed vehicles",
        "Firearms and fireworks",
        "Drones",
        "Offensive or divisive signage",
        "Glass containers of any type",
        "Carry-ins at concession stands and adjoining seating areas",
        "Items that could be a safety hazard or spoil the event for others"
      ],
      allowed_items: [
        "Carry-in food and drink, outside concession seating",
        "Coolers and grills on open grass or at campsites",
        "Chairs and blankets",
        "Spectator tent or motorhome camping at public events"
      ],
      source: OFFICIAL_ROAD_AMERICA,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "terrain",
        text: "The grounds include grass, gravel, pavement, trails and hills, and the circuit recommends comfortable walking shoes and sun protection.",
        source: OFFICIAL_ROAD_AMERICA
      },
      {
        topic: "shade_and_shelter",
        text: "Some areas are shaded and wooded, with a shaded, paved path in the Turn 13 area, and the Paddock Shop sells umbrellas and rain gear.",
        source: OFFICIAL_ROAD_AMERICA
      },
      {
        topic: "signal",
        text: "Mobile phone service varies and gets worse as crowds grow, and there are no phone charging stations.",
        source: OFFICIAL_ROAD_AMERICA
      },
      {
        topic: "walking",
        text: "Free shuttles run from 8 am to 4 pm during most public events.",
        source: OFFICIAL_ROAD_AMERICA
      }
    ],
    sources: [OFFICIAL_ROAD_AMERICA],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "world-wide-technology-raceway-gateway",
    bag_policy: {
      event_scope:
        "World Wide Technology Raceway grandstand gate guidelines, as published by the venue; they apply to the venue in general and the page footer is 2026",
      edition_year: 2026,
      size_limit: { status: "none_published" },
      other_rules: [
        "One soft-sided cooler and one carry-in item such as a backpack or purse are allowed",
        "Soft-sided coolers up to 14 x 14 x 14 in (35.6 x 35.6 x 35.6 cm) are permitted and must be opened for inspection",
        "Clear bags are encouraged to speed entry",
        "All items are subject to search"
      ],
      prohibited_items: [
        "Firearms, fireworks and items restricted by law",
        "Bicycles, scooters, skateboards and golf carts",
        "Glass containers",
        "Umbrellas and folding chairs",
        "Laser pointers",
        "Pets, except certified service animals",
        "Aerosol cans",
        "Balloons and beach balls",
        "Illegal substances",
        "Sticks, bats, poles or clubs",
        "Alcoholic beverages of any kind",
        "Drones",
        "Any other item security deems unsafe or disruptive"
      ],
      allowed_items: [
        "One soft-sided cooler and one backpack or purse",
        "Non-alcoholic drinks in plastic bottles and aluminium cans",
        "Binoculars, scanners and cameras",
        "Seat cushions",
        "Strollers, only with a child, kept out of the grandstands"
      ],
      source: OFFICIAL_WORLD_WIDE_TECHNOLOGY_RACEWAY_GATEWAY,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [],
    sources: [OFFICIAL_WORLD_WIDE_TECHNOLOGY_RACEWAY_GATEWAY],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "indianapolis-motor-speedway-road-course",
    bag_policy: {
      event_scope:
        "2027 Sonsio Grand Prix (May 14–15, 2027) cooler and gate regulations, as published by the speedway; the page says rules may vary for each event",
      edition_year: 2027,
      size_limit: { status: "none_published" },
      other_rules: [
        "Purses and bags are allowed but are searched through metal detectors.",
        "Oversize bags and luggage are prohibited, but no bag dimensions are given.",
        "Coolers up to 18 x 15 x 15 in (45.7 x 38.1 x 38.1 cm) are allowed, hard or soft sided; larger coolers are prohibited.",
        "Prohibited items cannot be stored at the gates."
      ],
      prohibited_items: [
        "Aerosol cans (sunscreen excepted)",
        "Animals (trained service animals excepted)",
        "Bicycles (bike parking at Gates 1, 6 and 9)",
        "Coolers larger than 18 x 15 x 15 in (45.7 x 38.1 x 38.1 cm)",
        "Drones and unmanned aircraft",
        "Fireworks and flares",
        "Flagpoles",
        "Glass containers",
        "Golf carts, ATVs, scooters, minibikes, roller blades, skateboards, skates, pogo sticks and hoverboards",
        "Illegal drugs and paraphernalia, including marijuana",
        "Items restricted by local, state or federal law",
        "Lasers of any kind",
        "Offensive or obscene materials",
        "Oversize bags and luggage",
        "Soliciting of any kind, including ticket scalping",
        "Scaffolding or platforms",
        "Selfie sticks",
        "Stickers",
        "Trampolines and swimming pools",
        "Weapons of any type, including knives, firearms and ammunition",
        "Other items that pose a safety hazard or diminish others' enjoyment, at security's discretion"
      ],
      allowed_items: [
        "Binoculars, scanners and headsets",
        "Camelbacks",
        "Camera stands if they cause no hazard or block views",
        "Carts and wagons (may be restricted in some areas)",
        "Coolers up to 18 x 15 x 15 in (45.7 x 38.1 x 38.1 cm), hard or soft sided",
        "Flags that do not obstruct others' views (not in concert areas)",
        "Food and drink, with beer and wine in non-glass containers",
        "Mobility aids",
        "Personal, non-commercial cameras and video cameras",
        "Purses and bags, subject to search",
        "Service animals",
        "Strollers, lawn chairs and folding camping chairs (not in Concert Pit or VIP areas)",
        "Umbrellas that do not obstruct others' views"
      ],
      source: OFFICIAL_INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [],
    sources: [OFFICIAL_INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "indianapolis-motor-speedway",
    bag_policy: {
      event_scope:
        "Indianapolis 500 presented by Gainbridge (May 18–30, 2027) cooler and gate regulations, as published by the speedway; the page says rules may vary for each event",
      edition_year: 2027,
      size_limit: { status: "none_published" },
      other_rules: [
        "Purses and bags are allowed but are searched through metal detectors.",
        "Oversize bags and luggage are prohibited, but no bag dimensions are given.",
        "Coolers up to 18 x 15 x 15 in (45.7 x 38.1 x 38.1 cm) are allowed, hard or soft sided; larger coolers are prohibited.",
        "Carts and wagons must be collapsible on race day."
      ],
      prohibited_items: [
        "Aerosol cans (sunscreen excepted)",
        "Animals (trained service animals excepted)",
        "Bicycles (bike parking at Gates 1, 6 and 9)",
        "Coolers larger than 18 x 15 x 15 in (45.7 x 38.1 x 38.1 cm)",
        "Drones and unmanned aerial systems",
        "Fireworks and flares",
        "Flagpoles",
        "Glass containers",
        "Golf carts, ATVs, scooters, minibikes, roller blades, skateboards, skates, pogo sticks and hoverboards",
        "Illegal drugs, substances and paraphernalia, including marijuana",
        "Items restricted by local, state or federal law",
        "Lasers of any kind",
        "Offensive or obscene materials",
        "Oversize bags and luggage",
        "Soliciting of any kind, including ticket scalping",
        "Scaffolding or platforms",
        "Selfie sticks",
        "Stickers",
        "Trampolines and swimming pools",
        "Weapons of any type, including knives, firearms and ammunition",
        "Other items that pose a safety hazard or diminish others' enjoyment, at security's discretion"
      ],
      allowed_items: [
        "Binoculars, scanners and headsets",
        "Camelbacks",
        "Camera stands (tripods, monopods) that cause no hazard or block views; not in grandstands or concert areas",
        "Carts and wagons (may be restricted; collapsible on race day)",
        "Coolers up to 18 x 15 x 15 in (45.7 x 38.1 x 38.1 cm), hard or soft sided",
        "Flags that do not obstruct others' views (not in concert areas)",
        "Food and drink: water, soft drinks, beer and wine in non-glass containers",
        "Mobility aids",
        "Personal, non-commercial photo and video cameras",
        "Purses and bags, subject to metal detector search",
        "Service animals",
        "Strollers, lawn chairs and folding camping chairs (not in Concert Pit or VIP areas)",
        "Umbrellas that do not obstruct others' views"
      ],
      source: OFFICIAL_INDIANAPOLIS_MOTOR_SPEEDWAY_2,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [],
    sources: [OFFICIAL_INDIANAPOLIS_MOTOR_SPEEDWAY_2],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "charlotte-motor-speedway",
    bag_policy: {
      event_scope:
        "Charlotte Motor Speedway's grandstand entry policy graphic for NASCAR race weekends; the graphic is undated and not specific to the 2027 Coca-Cola 600",
      edition_year: null,
      size_limit: {
        status: "limit",
        max_length_cm: 45.7,
        max_width_cm: 45.7,
        max_height_cm: 35.6
      },
      other_rules: [
        "Up to two bags per person; soft-sided coolers up to 14 x 14 x 14 in (35.6 x 35.6 x 35.6 cm) are allowed.",
        "Any combination is allowed, except one soft-sided cooler per guest.",
        "All guests and bags are subject to search.",
        "Items left at the entrance gate area are removed and disposed of by speedway staff."
      ],
      prohibited_items: [
        "Foam or hard-sided coolers regardless of size",
        "Any firearm",
        "Knives longer than 3 in (7.6 cm) closed or 6 in (15.2 cm) open",
        "Utility tools with a knife blade longer than 3 in (7.6 cm)",
        "Displays of the Confederate flag",
        "Animals and pets",
        "Fireworks",
        "Glass or ceramic containers of any kind",
        "Dry ice",
        "Umbrellas",
        "Laser pointers, noise makers and air horns",
        "Aerosol cans (except sunscreen, sun block, hand sanitiser and bug spray)",
        "Selfie sticks",
        "Tripods and monopods, solid or collapsible",
        "Illegal substances of any kind",
        "Seat cushions with metal components",
        "Collapsible chairs",
        "Wagons",
        "Unmanned aerial vehicles (drones)",
        "Frisbees, balloons, beach balls or any other projectile",
        "Skateboards, hoverboards, roller skates and bicycles",
        "Obscene or indecent clothing"
      ],
      allowed_items: [
        "Sunscreen, sun block, hand sanitiser and bug spray (aerosol, gel or liquid)",
        "Pre-packaged, sealed food and drink in a bag or soft-sided cooler, including alcohol (no glass; unless prohibited by state law)",
        "Nationality flags on a pencil-sized wooden stick that do not obstruct other fans' view",
        "Cameras, binoculars, scanners and headsets that can be worn or carried in a bag",
        "iPads, tablets and laptop computers",
        "Seat cushions without metal components",
        "Insulated cups (maximum 64 oz)",
        "Cigarettes and lighters",
        "Service animals",
        "Strollers",
        "Clothing and blankets",
        "Ice"
      ],
      source: OFFICIAL_CHARLOTTE_MOTOR_SPEEDWAY,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [],
    sources: [OFFICIAL_CHARLOTTE_MOTOR_SPEEDWAY],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "nashville-superspeedway",
    bag_policy: {
      event_scope:
        "Nashville Superspeedway grandstand bag and cooler policy on the track policies page, which lists the 2027 NASCAR weekend (June 4–6, 2027); the page is undated and says policies may be amended",
      edition_year: 2027,
      size_limit: {
        status: "limit",
        max_length_cm: 45.7,
        max_width_cm: 45.7,
        max_height_cm: 35.6
      },
      other_rules: [
        "Clear bag or clear backpack only, one per person.",
        "One clutch bag or fanny pack up to 4.5 x 6.5 in (11.4 x 16.5 cm) is also allowed.",
        "Coolers are not allowed.",
        "No loose ice.",
        "Bags are searched at entry; no items may be left at the gate."
      ],
      prohibited_items: [
        "Alcohol",
        "Bicycles",
        "Cameras with detachable lenses over 5 in (12.7 cm), selfie sticks, tripods and video cameras",
        "Chairs",
        "Confederate clothing",
        "Confederate flags",
        "Coolers",
        "Drones",
        "Fireworks, balloons, beach balls, noisemakers and horns",
        "Flag poles",
        "Glass containers",
        "Golf carts, scooters, Segways and mopeds",
        "Inflatables",
        "Items that obstruct views",
        "Laser lights",
        "Laser pointers",
        "Outside food",
        "Pets (service animals excepted)",
        "Projectile objects",
        "Seat cushions wider than 20 in (50.8 cm) or with arms",
        "Skateboards, roller skates and hoverboards",
        "Smoking in the grandstands and suites, including e-cigarettes and vapes",
        "Strollers",
        "Umbrellas",
        "Wagons and carts",
        "Weapons",
        "Any other item the speedway deems a safety or health risk"
      ],
      allowed_items: [
        "One clear bag or clear backpack for headsets, scanners, cameras, binoculars and cold packs",
        "One clutch bag or fanny pack",
        "Unopened or empty water bottle",
        "Insulated cups"
      ],
      source: OFFICIAL_NASHVILLE_SUPERSPEEDWAY,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "signal",
        text: "Concessions are cashless, with debit and credit cards accepted and no cash taken.",
        source: OFFICIAL_NASHVILLE_SUPERSPEEDWAY_2
      },
      {
        topic: "other",
        text: "Tickets are mobile and are accessed through the Nashville Superspeedway Mobile App.",
        source: OFFICIAL_NASHVILLE_SUPERSPEEDWAY_2
      }
    ],
    sources: [
      OFFICIAL_NASHVILLE_SUPERSPEEDWAY,
      OFFICIAL_NASHVILLE_SUPERSPEEDWAY_2
    ],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "echopark-speedway",
    bag_policy: {
      event_scope:
        "EchoPark Speedway NASCAR track policies page, which lists the 2027 NASCAR events including the Autotrader 400 (February 28, 2027); the page is undated and subject to change without notice",
      edition_year: 2027,
      size_limit: {
        status: "limit",
        max_length_cm: 45.7,
        max_width_cm: 45.7,
        max_height_cm: 35.6
      },
      other_rules: [
        "Up to two bags per person.",
        "Soft-sided coolers up to 14 x 14 x 14 in (35.6 x 35.6 x 35.6 cm) are allowed, one per guest.",
        "Foam or hard-sided coolers of any size are prohibited.",
        "Prohibited items must be returned to the vehicle or discarded."
      ],
      prohibited_items: [
        "Foam or hard-sided coolers of any size",
        "Umbrellas",
        "Glass or ceramic containers",
        "Animals (service animals excepted)",
        "Firearms",
        "Laser pointers, noisemakers and air horns",
        "Knives over 3 in (7.6 cm) closed or 6 in (15.2 cm) open",
        "Seat cushions with armrests",
        "Collapsible chairs",
        "Frisbees, balloons, beach balls and other projectiles",
        "Confederate flag displays and other offensive displays",
        "Fireworks",
        "Dry ice",
        "Obscene or indecent clothing",
        "Aerosol cans (except sunscreen, hand sanitiser and bug spray)",
        "Selfie sticks, tripods and monopods",
        "Illegal substances",
        "Wagons",
        "Drones",
        "Skateboards, hoverboards, roller skates and bicycles in the grandstands or outside speedway-operated campgrounds",
        "Items restricted by local, state or federal law",
        "Golf carts and other multi-passenger vehicles inside the spectator gates",
        "Other items staff judge a safety hazard or likely to diminish other fans' enjoyment"
      ],
      allowed_items: [
        "Cameras, scanners and binoculars in the grandstands",
        "Service animals, leashed or harnessed",
        "Sunscreen, hand sanitiser and bug spray",
        "Banners, signs and flags up to 36 x 60 in (91.4 x 152.4 cm), without poles or sticks in the grandstands"
      ],
      source: OFFICIAL_ECHOPARK_SPEEDWAY,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "signal",
        text: "Free Wi-Fi is available at selected locations on NASCAR weekends, on the Fans First network at the Concourse, Fan Zone, Bruton Smith Park Pavilion and The Gathering Place.",
        source: OFFICIAL_ECHOPARK_SPEEDWAY_2
      },
      {
        topic: "signal",
        text: "Concession stands, merchandise stands and stores are cashless on NASCAR weekends.",
        source: OFFICIAL_ECHOPARK_SPEEDWAY_2
      },
      {
        topic: "other",
        text: "NASCAR tickets are fully mobile, so there is no Will Call.",
        source: OFFICIAL_ECHOPARK_SPEEDWAY_2
      }
    ],
    sources: [OFFICIAL_ECHOPARK_SPEEDWAY, OFFICIAL_ECHOPARK_SPEEDWAY_2],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "las-vegas-motor-speedway",
    bag_policy: {
      event_scope:
        "2027 Pennzoil 400 presented by Jiffy Lube (NASCAR Cup Series, March 21, 2027) fan information, as published by the speedway",
      edition_year: 2027,
      size_limit: {
        status: "limit",
        max_length_cm: 45.7,
        max_width_cm: 45.7,
        max_height_cm: 35.6
      },
      other_rules: [
        "Up to two bags per person through the ticket gates.",
        "Clear bags are recommended but not required, and a clear-bag express line is offered at the ticket gates.",
        "Backpacks and tote bags are allowed within the size limit.",
        "All bags are inspected on entry.",
        "Coolers are prohibited."
      ],
      prohibited_items: [
        "Aerosol cans (except sunscreen, sun block, hand sanitiser and bug spray)",
        "Alcoholic beverages (cannot enter or exit the gates)",
        "Bags larger than 18 x 18 x 14 in (45.7 x 45.7 x 35.6 cm)",
        "Firearms and illegal weapons",
        "Collapsible chairs",
        "Confederate flags, including RV lots and parking areas",
        "Coolers",
        "Dry ice",
        "Drones and radio-controlled flying devices",
        "Fireworks",
        "Folding chairs",
        "Frisbees, balloons, beach balls, footballs and other projectile sports balls",
        "Glass or ceramic containers",
        "Golf carts, hoverboards, quads, UTVs, scooters, motorised e-scooters, skateboards, Segways, dirt bikes and similar devices, including street-legal vehicles",
        "Illegal drugs and other illegal substances",
        "Knives over 3 in (7.6 cm) closed or 6 in (15.2 cm) open",
        "Laser pointers, noise-makers and air horns",
        "Monopods, tripods and selfie sticks",
        "Obscene or indecent clothing",
        "Pets (service animals excepted)",
        "Seat cushions with armrests",
        "Stadium seats wider than 18 in (45.7 cm) or with arms",
        "Umbrellas",
        "Non-collapsible wagons",
        "Any other item that poses a safety hazard or diminishes others' enjoyment"
      ],
      allowed_items: [
        "One non-alcoholic drink per guest, up to 64 oz, in a plastic sports bottle, plastic cup or metal tumbler",
        "One food item per guest, such as a sandwich, crackers, chips or fruit (no family-sized bags)",
        "Cameras with standard lenses",
        "Aerosol sunscreen, sun block, hand sanitiser and bug spray",
        "Stadium seats up to 18 in (45.7 cm) wide and without arms"
      ],
      source: OFFICIAL_LAS_VEGAS_MOTOR_SPEEDWAY,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "signal",
        text: "All transactions are cashless and need a debit or credit card, and there are no ATMs available.",
        source: OFFICIAL_LAS_VEGAS_MOTOR_SPEEDWAY
      }
    ],
    sources: [OFFICIAL_LAS_VEGAS_MOTOR_SPEEDWAY],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "bristol-motor-speedway",
    bag_policy: {
      event_scope:
        "Bristol Motor Speedway's general track policies page, which currently features the Food City 500 on April 11, 2027; the page states that certain events may have different rules",
      edition_year: null,
      size_limit: {
        status: "limit",
        max_length_cm: 45.7,
        max_width_cm: 45.7,
        max_height_cm: 35.6
      },
      other_rules: [
        "Coolers larger than 14 x 14 x 14 in (35.6 x 35.6 x 35.6 cm), or hard or foam sided, are not permitted",
        "Stadium seats wider than 17 in (43.2 cm) or with armrests are not permitted",
        "Banners, signs and flags must be no larger than 36 x 60 in (91.4 x 152.4 cm) and small enough for one person to hold, and may not be on poles or sticks in the grandstands"
      ],
      prohibited_items: [
        "Aerosol cans (except sunscreen, sun block, hand sanitiser and bug spray)",
        "Bags larger than 18 x 18 x 14 in",
        "Beer balls, beer bongs and funnels",
        "Bicycles, hoverboards, roller blades, roller skates, Segways and skateboards",
        "Collapsible chairs of any kind",
        "Confederate flags, apparel, signs or banners",
        "Coolers larger than 14 x 14 x 14 in, or hard or foam sided",
        "Dry ice",
        "Fires, fireworks, grills and sky lanterns",
        "Glass or ceramic containers",
        "Golf carts or ATV-type vehicles without proper permits",
        "Helium balloons, beach balls, frisbees and other projectiles",
        "Illegal substances",
        "Knives longer than 3 in (7.6 cm) closed or 6 in (15.2 cm) open",
        "Laser pointers, noisemakers and air horns",
        "Pets (other than service animals)",
        "Obscene or indecent clothing",
        "Radios without headsets",
        "Scaffolds and platforms",
        "Selfie sticks, tripods and monopods",
        "Smoking in grandstands or suites, including e-cigarettes",
        "Stadium seats wider than 17 in or with armrests",
        "Sticks of any kind, including flag poles and brooms",
        "Umbrellas",
        "Video cameras",
        "Wagons and carts",
        "Weapons of any description, regardless of permit",
        "Drones and other unmanned aerial vehicles",
        "Golf carts and other multi-passenger vehicles inside spectator gates",
        "Any other item staff judge to be a safety hazard"
      ],
      allowed_items: [
        "Sunscreen, sun block, hand sanitiser and bug spray in aerosol form",
        "Banners, signs and flags up to 36 x 60 in (91.4 x 152.4 cm) held by one person"
      ],
      source: OFFICIAL_BRISTOL_MOTOR_SPEEDWAY,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [],
    sources: [OFFICIAL_BRISTOL_MOTOR_SPEEDWAY],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "texas-motor-speedway",
    bag_policy: {
      event_scope:
        "NASCAR race weekend policies for the 2027 events at Texas Motor Speedway (April 30–May 2, 2027), as published by the speedway",
      edition_year: 2027,
      size_limit: {
        status: "limit",
        max_length_cm: 45.7,
        max_width_cm: 45.7,
        max_height_cm: 35.6
      },
      other_rules: [
        "Maximum of two bags per person",
        "One soft-sided cooler per guest, up to 14 x 14 x 14 in (35.6 x 35.6 x 35.6 cm), may be combined with bags",
        "Foam or hard-sided coolers are not permitted at any size",
        "No glass is permitted at any time"
      ],
      prohibited_items: [
        "Foam or hard-sided coolers regardless of size",
        "Umbrellas",
        "Glass or ceramic containers of any kind",
        "Animals (unless service animals)",
        "Firearms",
        "Laser pointers, noisemakers and air horns",
        "Knives longer than 3 in (7.6 cm) closed or 6 in (15.2 cm) open",
        "Seat cushions with armrests",
        "Collapsible chairs",
        "Frisbees, balloons, beach balls and other projectiles",
        "Confederate flag or other offensive displays",
        "Fireworks",
        "Dry ice",
        "Obscene or indecent clothing",
        "Aerosol cans (except sunscreen, sun block, hand sanitiser and bug spray)",
        "Selfie sticks",
        "Tripods and monopods",
        "Illegal substances",
        "Wagons",
        "Drones (unmanned aerial vehicles)",
        "Skateboards, hoverboards, roller skates and bicycles"
      ],
      allowed_items: [
        "Soft-sided coolers up to 14 x 14 x 14 in",
        "Up to two bags per person",
        "Pre-packaged food and drink in bags or soft-sided coolers in the grandstands",
        "Cameras with detachable lenses (a length limit applies), kept in a bag within the size limit"
      ],
      source: OFFICIAL_TEXAS_MOTOR_SPEEDWAY,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "signal",
        text: "The speedway describes itself as a cashless venue, with no ATMs available and cashless concession stands on the concourse.",
        source: OFFICIAL_TEXAS_MOTOR_SPEEDWAY_2
      },
      {
        topic: "walking",
        text: "Trams drop guests at the speedway gates from the Express parking lot.",
        source: OFFICIAL_TEXAS_MOTOR_SPEEDWAY_2
      }
    ],
    sources: [OFFICIAL_TEXAS_MOTOR_SPEEDWAY, OFFICIAL_TEXAS_MOTOR_SPEEDWAY_2],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "dover-motor-speedway",
    bag_policy: {
      event_scope:
        "Dover Motor Speedway's general event policies page, which currently features the May 15–16, 2027 NASCAR weekend; the page is not tied to one event",
      edition_year: null,
      size_limit: {
        status: "limit",
        max_length_cm: 45.7,
        max_width_cm: 45.7,
        max_height_cm: 35.6
      },
      other_rules: [
        "Maximum of two bags per person",
        "One soft-sided cooler per guest, up to 14 x 14 x 14 in (35.6 x 35.6 x 35.6 cm)",
        "Foam or hard-sided coolers are not permitted",
        "Bags and a cooler may be combined"
      ],
      prohibited_items: [
        "Foam or hard-sided coolers",
        "Glass or ceramic containers",
        "Animals (except service animals)",
        "Firearms",
        "Fireworks",
        "Laser pointers, noisemakers and air horns",
        "Knives longer than 3 in (7.6 cm) closed or 6 in (15.2 cm) open",
        "Metal seat cushions",
        "Collapsible chairs",
        "Frisbees, balloons, beach balls and other projectiles",
        "Confederate flags or other offensive displays",
        "Dry ice",
        "Obscene clothing",
        "Illegal substances",
        "Tripods and monopods",
        "Drones",
        "Aerosol cans (except sunscreen, sun block, hand sanitiser and bug spray)",
        "Bicycles, skateboards, roller skates and scooters inside the gates",
        "Strollers and wagons inside the gates",
        "Selfie sticks inside the gates",
        "Umbrellas inside the gates",
        "Smoking inside the gates, except on the mezzanine level"
      ],
      allowed_items: [
        "Sunscreen, hand sanitiser and bug spray in aerosol, gel or liquid form",
        "Pre-packaged food and drink in a bag or soft-sided cooler, including alcohol but not glass",
        "Insulated cups up to 64 oz (1.9 litres)",
        "Seat cushions without armrests",
        "Clothing and blankets",
        "Tablets and laptops",
        "Approved flags on pencil-sized wooden sticks that do not block other fans' view",
        "Service animals",
        "Cameras, binoculars, scanners and headsets worn or carried in a bag"
      ],
      source: OFFICIAL_DOVER_MOTOR_SPEEDWAY,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "signal",
        text: "Complimentary Wi-Fi is offered in the most populated areas of the facility, on the FansFirst network.",
        source: OFFICIAL_DOVER_MOTOR_SPEEDWAY
      }
    ],
    sources: [OFFICIAL_DOVER_MOTOR_SPEEDWAY],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  },
  {
    circuit_slug: "pocono-raceway",
    bag_policy: {
      event_scope:
        "2026 NASCAR race weekend at Pocono Raceway, as published by the raceway; the page shows 2026 dates and is marked subject to change",
      edition_year: 2026,
      size_limit: {
        status: "limit",
        max_length_cm: 45.7,
        max_width_cm: 45.7,
        max_height_cm: 35.6
      },
      other_rules: [
        "Coolers up to 14 x 14 x 14 in (35.6 x 35.6 x 35.6 cm) are allowed in general fan areas",
        "Coolers are not permitted in Skybox, Terrace Club, Pit Road or Frontstretch",
        "No glass of any kind",
        "All bags and coolers are subject to inspection on entry and within the raceway"
      ],
      prohibited_items: [
        "Glass",
        "Kegs and beer balls",
        "Water balloon launchers and super soakers",
        "Umbrellas",
        "Skateboards and rollerblades",
        "Beach balls and other inflatables",
        "Folding chairs",
        "Exposed metal stadium seats",
        "Bicycles",
        "Carts and wagons",
        "Pets, except trained service animals",
        "Items that obstruct others' views",
        "Weapons of any type",
        "Fireworks",
        "Unauthorised golf carts, scooters, ATVs and motorised two-wheel bikes",
        "Spotlights, stage lights, live bands and live DJs",
        "Public address systems, bullhorns and other loud noise devices",
        "Offensive or controversial signage, including Confederate flag displays",
        "Alcohol for anyone under 21 and illegal drugs",
        "Drones without written consent from the FAA and the raceway"
      ],
      allowed_items: [
        "Coolers up to 14 x 14 x 14 in, with no glass",
        "Beer, soda, water and food",
        "Baby seats on Friday and Saturday in general admission only",
        "Strollers Friday to Sunday, not in the grandstand",
        "Seat cushions without exposed metal",
        "Sunscreen",
        "Flags not attached to flagpoles, and pencil-sized stick flags",
        "Trained service animals, leashed or harnessed"
      ],
      source: OFFICIAL_POCONO_RACEWAY,
      verified_at: PACKING_VERIFIED_AT,
      review_by: BAG_POLICY_REVIEW_BY
    },
    notes: [
      {
        topic: "signal",
        text: "Free Wi-Fi (#PoconoFreeFanWiFi) is available in the grandstand, midway, paddock, Club Pocono, Fan Fair and the Infield Block Party.",
        source: OFFICIAL_POCONO_RACEWAY
      },
      {
        topic: "signal",
        text: "ATMs are located at Fan Fair (Gate 8), Gates 10, 11 and 12, and the Paddock Cafe.",
        source: OFFICIAL_POCONO_RACEWAY
      },
      {
        topic: "signal",
        text: "Credit and debit cards are accepted at some concession and merchandise points of sale.",
        source: OFFICIAL_POCONO_RACEWAY
      }
    ],
    sources: [OFFICIAL_POCONO_RACEWAY],
    verified_at: PACKING_VERIFIED_AT,
    review_by: BAG_POLICY_REVIEW_BY
  }
]
