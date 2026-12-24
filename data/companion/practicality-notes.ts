import type { PracticalityNote } from "@/lib/companion/schemas"
import {
  ARGENTINA_TRAVEL_EN_NEWS_HOW_TO_GET_INTERNET_IN_ARGENTINA_A_GUID_D50C74,
  ARGENTINA_TRAVEL_EN_NEWS_USEFUL_APPS_TO_GET_AROUND_ARGENTINA_UBE_CE075F,
  AUSTRALIA_COM_EN_MY_FACTS_AND_PLANNING_ABOUT_AUSTRALIA_KEY_FACTS_EEF6D4,
  AUSTRALIA_COM_EN_NZ_PLACES_MELBOURNE_AND_SURROUNDS_GETTING_AROUN_AAA96E,
  AUSTRALIA_COM_EN_US_PLACES_BRISBANE_AND_SURROUNDS_GETTING_AROUND_29FCB5,
  AZERBAIJAN_TRAVEL_PRACTICAL_INFORMATION,
  BAHRAINAIRPORT_BH_AIRPORT_PROCESS_ARRIVAL_PROCESS,
  BAHRAIN_COM_EN_GET_AROUND_BAHRAIN,
  BELGIUM_112,
  BIPT_BE_USERS_TELEPHONE_INTERNET_TV_CONSUMER_PROTECTION_PREPAID_CARDS,
  BKK_HU_EN_TRAVEL_INFORMATION_TAXI_SERVICES,
  CHANGIAIRPORT_COM_EN_AT_CHANGI_FACILITIES_AND_SERVICES_DIRECTORY_1B9A16,
  DOHAHAMADAIRPORT_COM_AIRPORT_GUIDE_FACILITIES_SERVICES_CONNECTIVITY,
  ENGLISH_BEIJING_GOV_CN_ESSENTIALTIPSFORNEWARRIVALS_TRANSPORTATIO_8BBC25,
  ENGLISH_BEIJING_GOV_CN_LATEST_NEWS_202503_T20250304_4024775,
  ENGLISH_BEIJING_GOV_CN_LATEST_NEWS_202605_T20260507_4639364,
  ESMADRID_COM_VTC_MADRID,
  FCDO_BELGIUM_SAFETY,
  FRANCE_FR_EN_ARTICLE_MY_EUROPEAN_SIM,
  GERMANY_TRAVEL_REDAKTION_TRADE_RELAUNCH_NEWS_SERVICES_GNTO_GERMA_9E82A2,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_ARGENTINA_SAFETY_AND_SECURITY,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_AZERBAIJAN_ENTRY_REQUIREMENTS,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_AZERBAIJAN_SAFETY_AND_SECURITY,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_BRAZIL_SAFETY_AND_SECURITY,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_INDONESIA_SAFETY_AND_SECURITY,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_MALAYSIA_SAFETY_AND_SECURITY,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_TURKEY_SAFETY_AND_SECURITY,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_UNITED_ARAB_EMIRATES_SAFETY_AND_SECURITY,
  IAMSTERDAM_COM_EN_TRAVEL_STAY_GETTING_AROUND_TAXIS_IN_AMSTERDAM,
  INDONESIA_TRAVEL_EN_TRAVEL_IDEAS_ADVENTURE_COMMUTING_OPTIONS_ARO_5B490D,
  INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_WIFI_CONNECTIVITY,
  ITALIA_IT_EN_ITALY_PRACTICAL_INFORMATION_PHONES_INTERNET_AND_DAT_BDBBC7,
  JAPAN_TRAVEL_EN_FAQ,
  JAPAN_TRAVEL_EN_PLAN_GETTING_AROUND_TAXIS,
  LTA_GOV_SG_EN_GETTING_AROUND_POINT_TO_POINT_TRANSPORT_AND_CROSS__35D580,
  MONSERVICEPUBLIC_GOUV_MC_HOUSING_HOME_UNIFIED_MOBILE_NETWORK_DAT_15F34B,
  MONSERVICEPUBLIC_GOUV_MC_TRANSPORT_AND_MOBILITY_ACCESS_TRAFFIC_A_23DA3A,
  RAI_MALAYSIA_GOV_MY_ENTER,
  SPAIN_INFO_EN_ABOUT_SPAIN,
  SPAIN_INFO_EN_TRAVEL_TIPS_CONNECTIONS,
  SPA_GP_FAQS,
  TFL_GOV_UK_MODES_TAXIS_AND_MINICABS_BOOK_A_TAXI,
  THAILAND_GO_TH_ISSUE_FOCUS_DETAIL_001_08_017,
  THAILAND_GO_TH_ISSUE_FOCUS_DETAIL_009_028,
  TRAVEL_GC_CA_DESTINATIONS_AZERBAIJAN,
  TRAVEL_GC_CA_DESTINATIONS_BRAZIL,
  TRAVEL_GC_CA_DESTINATIONS_CHINA,
  TRAVEL_GC_CA_DESTINATIONS_MEXICO,
  TRAVEL_GC_CA_DESTINATIONS_TURKEY,
  TUKETICI_BTK_GOV_TR_MERKEZI_CIHAZ_KAYIT_SISTEMI,
  TURISMO_BUENOSAIRES_GOB_AR_EN_ARTICLE_GETTING_AROUND,
  U_AE_INFORMATION_AND_SERVICES_VISITING_AND_EXPLORING_THE_UAE_ARR_B4BD6C,
  VISITABUDHABI_AE_EN_PLAN_YOUR_TRIP_ARTICLE_HUB_THINGS_TO_KNOW_BE_687B3D,
  VISITBERLIN_DE_EN_TAXIS_BERLIN,
  VISITBRITAIN_COM_EN_PLAN_YOUR_TRIP_PRACTICAL_INFORMATION_INTERNET,
  VISITBRITAIN_COM_EN_PLAN_YOUR_TRIP_TRAVELLING_AROUND_BRITAIN,
  VISITCZECHIA_COM_EN_US_TRAVEL_INFO,
  VISITCZECHIA_COM_EN_US_TRAVEL_INFO_INTERNET_PHONES_AND_ELECTRICITY,
  VISITCZECHIA_COM_EN_US_TRAVEL_INFO_TRANSPORT_IN_THE_CZECH_REPUBLIC,
  VISITMEXICO_COM_EN_PAGINA_CONECTIVIDAD,
  VISITMEXICO_COM_EN_PAGINA_PREGUNTAS_FRECUENTES,
  VISITMONACO_COM_EN_7522_GETTING_AROUND_BY_TAXI,
  VISITMONACO_COM_EN_PLAN_YOUR_STAY_PRACTICAL_INFORMATION,
  VISITMONACO_COM_EN_PLAN_YOUR_STAY_PRACTICAL_INFORMATION_USEFUL_A_C48AE2,
  VISITPORTUGAL_COM_EN_SOBRE_PORTUGAL_INFO_UTIL,
  VISITQATAR_COM_INTL_EN_PLAN_YOUR_TRIP_GETTING_AROUND,
  VISITSAUDI_COM_EN_GETTING_AROUND,
  VISITSAUDI_COM_EN_PLAN_YOUR_TRIP_TRAVEL_GUIDE,
  VISITSINGAPORE_COM_TRAVEL_TIPS_ESSENTIAL_TRAVEL_INFORMATION,
  WIEN_INFO_TRAVEL_INFO_ARRIVAL_DEPARTURE_AIRPORT_TO_CENTER_TAXI_360908
} from "@/data/companion/sources"

const VERIFIED_ON = "2026-12-24"
/** Local apps and connectivity move faster than country facts: review quarterly. */
const QUARTERLY_REVIEW_BY = "2027-03-23"

export const practicalityNotes: PracticalityNote[] = [
  {
    id: "spa-francorchamps-cash-and-cards",
    kind: "money",
    scope: { type: "circuit", circuit_slug: "circuit-de-spa-francorchamps" },
    title: "No cash machine at the circuit",
    body: "There is no ATM at the circuit. The nearest are in Spa, Stavelot and Malmedy. Food and drink stands take credit cards (not American Express), debit cards and cashless cards. Cash only buys cashless cards at the cashless stands. It cannot pay at the food and drink stands directly.",
    sources: [SPA_GP_FAQS],
    verified_at: "2026-12-24",
    review_by: "2027-05-01"
  },
  {
    id: "spa-francorchamps-no-wifi",
    kind: "connectivity",
    scope: { type: "circuit", circuit_slug: "circuit-de-spa-francorchamps" },
    title: "No Wi-Fi on site",
    body: "The organiser says there is no Wi-Fi at the circuit.",
    sources: [SPA_GP_FAQS],
    verified_at: "2026-12-24",
    review_by: "2027-05-01"
  },
  {
    id: "belgium-112-app",
    kind: "apps",
    scope: { type: "country", country_code: "BE" },
    title: "112 BE emergency app",
    body: "The Belgian government's 112 BE app has one button each for the fire brigade, an ambulance and the police, so you do not need to remember the numbers. Dial 112 for an ambulance or the fire brigade and 101 for the police. 112 is free from any phone in Europe.",
    sources: [BELGIUM_112],
    verified_at: "2026-12-24",
    review_by: "2027-03-23"
  },
  {
    id: "belgium-carry-passport-uk",
    kind: "entry",
    scope: { type: "country", country_code: "BE" },
    applies_to_origins: ["UK"],
    title: "Carry your passport in Belgium",
    body: "UK government advice says you must carry your passport with you at all times in Belgium. Check the live travel advice before you travel.",
    expires_on: "2027-01-24",
    sources: [FCDO_BELGIUM_SAFETY],
    verified_at: "2026-12-24",
    review_by: "2027-01-24"
  },
  {
    id: "be-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "BE" },
    title: "Prepaid SIMs need ID",
    body: "Belgian rules require users of prepaid mobile cards to be identified. A valid international passport is accepted at the point of sale, or identification can be completed later through the operator.",
    sources: [
      BIPT_BE_USERS_TELEPHONE_INTERNET_TV_CONSUMER_PROTECTION_PREPAID_CARDS
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "qa-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "QA" },
    title: "Taxis and ride-hailing in Doha",
    body: "Karwa taxis can be hailed or booked on the Karwa Taxi app, and in certain areas a free shared ride to the nearest metro or tram station can be requested through the Karwa app. Uber is also widely used as a back-up.",
    sources: [VISITQATAR_COM_INTL_EN_PLAN_YOUR_TRIP_GETTING_AROUND],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "qa-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "QA" },
    title: "SIM cards at Hamad International Airport",
    body: "Passengers can buy SIM cards and top up at dedicated booths at the east and west ends of the Arrivals Hall at Hamad International Airport, and free Wi-Fi is available throughout the passenger terminal.",
    sources: [
      DOHAHAMADAIRPORT_COM_AIRPORT_GUIDE_FACILITIES_SERVICES_CONNECTIVITY
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "bh-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "BH" },
    title: "Taxis and ride-hailing",
    body: "Bahrain taxis run on government-set metered fares and can be booked in advance by phone or through an app. International ride-sharing apps such as Uber are also available.",
    sources: [BAHRAIN_COM_EN_GET_AROUND_BAHRAIN],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "bh-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "BH" },
    title: "Tourist SIMs and eSIM",
    body: "Batelco, STC and Zain offer plans designed for tourists, sold at the airport, from operator agencies or through authorized dealers. Bring your passport for registration; an eSIM gives faster activation. Free Wi-Fi is widespread in malls, restaurants and the airport.",
    sources: [
      BAHRAIN_COM_EN_GET_AROUND_BAHRAIN,
      BAHRAINAIRPORT_BH_AIRPORT_PROCESS_ARRIVAL_PROCESS
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "sa-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "SA" },
    title: "Ride-hailing apps",
    body: "Visit Saudi says Uber, Careem, Bolt and Jeeny all operate in major cities, with metered taxis as an alternative.",
    sources: [
      VISITSAUDI_COM_EN_GETTING_AROUND,
      VISITSAUDI_COM_EN_PLAN_YOUR_TRIP_TRAVEL_GUIDE
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "sa-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "SA" },
    title: "SIM cards",
    body: "SIM cards are sold at mobile network provider stores and authorized dealers. The major providers are STC (Saudi Telecom Company), Mobily and Zain. Free Wi-Fi is common in hotels, restaurants and coffee shops.",
    sources: [VISITSAUDI_COM_EN_PLAN_YOUR_TRIP_TRAVEL_GUIDE],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "ae-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "AE" },
    title: "Taxis and ride-hailing",
    body: "Use only licensed taxis or recognised transport, which includes apps such as Careem, Uber and Abu Dhabi Taxi. Visit Abu Dhabi says taxis are readily available and Uber and Careem are popular.",
    sources: [
      GOV_UK_FOREIGN_TRAVEL_ADVICE_UNITED_ARAB_EMIRATES_SAFETY_AND_SECURITY,
      VISITABUDHABI_AE_EN_PLAN_YOUR_TRIP_ARTICLE_HUB_THINGS_TO_KNOW_BE_687B3D
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "ae-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "AE" },
    title: "Visitor SIM plans",
    body: "Etisalat offers a Visitor Line plan and du a Tourist Plan, sold at their shops at UAE airports. Visitors need to provide a copy of their passport and UAE visa to obtain a local SIM.",
    sources: [
      U_AE_INFORMATION_AND_SERVICES_VISITING_AND_EXPLORING_THE_UAE_ARR_B4BD6C
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "gb-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "GB" },
    title: "Taxis and minicab apps",
    body: "VisitBritain names Uber and Bolt as minicab apps that operate in London and in many major towns and cities, and says taxi ranks are found outside most busy train stations. In London, TfL says minicabs must be booked in advance through a licensed private hire operator.",
    sources: [
      VISITBRITAIN_COM_EN_PLAN_YOUR_TRIP_TRAVELLING_AROUND_BRITAIN,
      TFL_GOV_UK_MODES_TAXIS_AND_MINICABS_BOOK_A_TAXI
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "gb-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "GB" },
    title: "Mobile data for visitors",
    body: "VisitBritain says Britain and Northern Ireland have 4G and 5G networks, with 2G still on some networks, and that visitors should check their phone supports the relevant UK bands. Visitors may use international roaming through their existing provider or buy a UK SIM card or eSIM.",
    sources: [
      VISITBRITAIN_COM_EN_PLAN_YOUR_TRIP_PRACTICAL_INFORMATION_INTERNET
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "mx-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "MX" },
    title: "Ride-hailing and taxi apps",
    body: "VisitMexico says drivers typically provide services through Uber, Didi, Cabify, InDriver and Beat, though not all are common in every city. Travel.gc.ca adds that official taxis in Mexico City can be reserved on the CDMX application (Spanish only) and advises using only reputable taxi companies or ride-sharing apps.",
    sources: [
      VISITMEXICO_COM_EN_PAGINA_PREGUNTAS_FRECUENTES,
      TRAVEL_GC_CA_DESTINATIONS_MEXICO
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "mx-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "MX" },
    title: "Mobile data for visitors",
    body: "VisitMexico says Telcel, AT&T and Movistar offer nationwide coverage, and that visitors can use roaming (which may be costly) or buy a prepaid Mexican SIM card, described as cheap and easy to obtain with unlimited or daily data plans. The phone must be unlocked.",
    sources: [VISITMEXICO_COM_EN_PAGINA_CONECTIVIDAD],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "br-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "BR" },
    title: "Ride-hailing apps",
    body: "The UK FCDO says ride-hailing apps such as Uber are widely available in Brazil and warns of unregulated drivers posing as app drivers, especially at airports. Travel.gc.ca likewise says ride-sharing applications are available and advises confirming the driver's identity and license plate before getting in.",
    sources: [
      GOV_UK_FOREIGN_TRAVEL_ADVICE_BRAZIL_SAFETY_AND_SECURITY,
      TRAVEL_GC_CA_DESTINATIONS_BRAZIL
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "es-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "ES" },
    title: "Ride-hailing (VTC) apps in Madrid",
    body: "Madrid's official city tourism site names Uber, Cabify and Bolt as the best-known ride-hailing (VTC) companies. VTC cars cannot be hailed on the street and only operate through their mobile apps, whereas licensed taxis can be hailed in the street and also have booking apps. This page covers Madrid only; rules vary by city and region.",
    sources: [ESMADRID_COM_VTC_MADRID],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "es-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "ES" },
    title: "Mobile data for visitors",
    body: "Mobile accounts contracted in the EU use their normal rate in Spain. For numbers from outside the EU, data and calls carry an extra charge, and spain.info suggests buying a prepaid SIM card with a data allowance that suits you. Wi-Fi is widely available in hotels, shops, restaurants and airports and stations, and 5G coverage is extensive.",
    sources: [SPAIN_INFO_EN_TRAVEL_TIPS_CONNECTIONS, SPAIN_INFO_EN_ABOUT_SPAIN],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "fr-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "FR" },
    title: "Tourist SIM from Bouygues Telecom",
    body: "France.fr, the official tourism site, promotes 'My European SIM', a prepaid tourist SIM from Bouygues Telecom. It can be ordered online for delivery before the trip or collected at a pick-up point on arrival, and is also sold in Relay shops at airports and railway stations, in tobacco shops (bureaux de tabac) and in partner stores. The page was published January 1, 2023, so check current terms.",
    sources: [FRANCE_FR_EN_ARTICLE_MY_EUROPEAN_SIM],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "mc-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "MC" },
    title: "Taxi Monaco app and local mobility apps",
    body: "Monaco's official taxi service is booked through the Taxi Monaco app (order, book, track and pay for a journey) or a 24/7 call service; you must be in Monaco, not across the border in Beausoleil or Cap d'Ail, to be picked up. Monaco's tourism site also lists Monapass (ticketing, parking and the MonaBike e-bikes), Monaco Bus (real-time bus times) and Citymapper as useful apps.",
    sources: [
      VISITMONACO_COM_EN_PLAN_YOUR_STAY_PRACTICAL_INFORMATION_USEFUL_A_C48AE2,
      VISITMONACO_COM_EN_7522_GETTING_AROUND_BY_TAXI,
      MONSERVICEPUBLIC_GOUV_MC_TRANSPORT_AND_MOBILITY_ACCESS_TRAFFIC_A_23DA3A
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "mc-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "MC" },
    title: "Mobile network and roaming in Monaco",
    body: "Mobile service in Monaco is provided by Monaco Telecom, whose 5G network covers the whole Principality. Since March 5, 2024 customers of the four main French operators connect to it automatically by roaming, and charges depend on each operator's plan. The government page does not describe a tourist SIM or eSIM for other visitors, who should check roaming terms with their own operator.",
    sources: [
      VISITMONACO_COM_EN_PLAN_YOUR_STAY_PRACTICAL_INFORMATION,
      MONSERVICEPUBLIC_GOUV_MC_HOUSING_HOME_UNIFIED_MOBILE_NETWORK_DAT_15F34B
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "pt-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "PT" },
    title: "SIM, eSIM and mobile networks",
    body: "Visit Portugal says the three main mobile networks are MEO, Vodafone and NOS. EU visitors pay home rates under free roaming; visitors from outside the EU may be charged roaming fees, or can buy a SIM card in shops, shopping centres or airports, or an eSIM online, with packages that usually include minutes, texts and data.",
    sources: [VISITPORTUGAL_COM_EN_SOBRE_PORTUGAL_INFO_UTIL],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "it-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "IT" },
    title: "Italian SIM cards, roaming and free Wi-Fi",
    body: "Italia.it recommends buying an Italian operator SIM card for longer stays to keep costs down, and advises checking roaming tariffs beforehand. It also points to the national free Piazza Wi-Fi Italia network, found through the wifi.italia.it app.",
    sources: [
      ITALIA_IT_EN_ITALY_PRACTICAL_INFORMATION_PHONES_INTERNET_AND_DAT_BDBBC7
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "de-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "DE" },
    title: "Taxi and ride-hailing apps (Berlin)",
    body: "visitBerlin, the Berlin tourism board, says conventional taxis can be requested by app, either through taxi companies' own apps or large providers such as Bolt or FreeNow. Uber is also available in Berlin; visitBerlin notes its drivers are private individuals who have not passed a taxi driver exam and that the fare is fixed before the journey. City-level source (Berlin only); no national German source found.",
    sources: [VISITBERLIN_DE_EN_TAXIS_BERLIN],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "de-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "DE" },
    title: "Tourist SIM cards",
    body: "The German National Tourist Board says a rechargeable German SIM card with a German number and its own data plan can be bought at mobile shops, supermarkets and drugstores, and that visiting smartphones must be unlocked by the provider. International roaming is named as another option.",
    sources: [
      GERMANY_TRAVEL_REDAKTION_TRADE_RELAUNCH_NEWS_SERVICES_GNTO_GERMA_9E82A2
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "nl-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "NL" },
    title: "Taxi and ride-hailing apps (Amsterdam)",
    body: "I amsterdam says ride-hailing apps such as Uber and Bolt are popular in Amsterdam; fares ordered through a platform app are normally fixed in advance, and feedback is given through the app. City-level source (Amsterdam only).",
    sources: [IAMSTERDAM_COM_EN_TRAVEL_STAY_GETTING_AROUND_TAXIS_IN_AMSTERDAM],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "at-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "AT" },
    title: "Taxi and ride-hailing apps (Vienna)",
    body: "The Vienna Tourist Board says taxis can be ordered by phone or app from the dispatch centres Taxi 40100 and Taxi 31300, whose apps are free on the App Store and Google Play in German and English. Rides can also be ordered through ride-service apps such as Uber and Bolt. City-level source (Vienna only).",
    sources: [
      WIEN_INFO_TRAVEL_INFO_ARRIVAL_DEPARTURE_AIRPORT_TO_CENTER_TAXI_360908
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "cz-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "CZ" },
    title: "Taxi and ride-hailing providers",
    body: "CzechTourism lists Uber, Bolt and Modrý anděl as taxi and shared-ride providers for the trip from Prague Airport to the city centre, with a reminder to follow the safety rules when ordering. Its transport page advises booking taxis by phone and using only clearly identified taxis rather than hailing in the street.",
    sources: [
      VISITCZECHIA_COM_EN_US_TRAVEL_INFO,
      VISITCZECHIA_COM_EN_US_TRAVEL_INFO_TRANSPORT_IN_THE_CZECH_REPUBLIC
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "cz-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "CZ" },
    title: "Prepaid SIM cards and roaming",
    body: "CzechTourism names O2, Vodafone, T-Mobile and U:fon as mobile operators offering postpaid packages and prepaid cards, and advises checking that your phone is not locked to another operator. It notes that EU rules ban extra roaming charges for EU visitors using their own home plans and that big cities have high-speed networks. No eSIM options are named. The operator list is from the page as published (not independently updated).",
    sources: [
      VISITCZECHIA_COM_EN_US_TRAVEL_INFO_INTERNET_PHONES_AND_ELECTRICITY
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "hu-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "HU" },
    title: "Taxi apps (Budapest)",
    body: "BKK, Budapest's transport authority, recommends ordering a taxi by app or phone, only from qualified licensed taxis, and lists Bolt, City Taxi, Elit Taxi, Főtaxi and Uber Taxi as licensed taxi companies. City-level source (Budapest only).",
    sources: [BKK_HU_EN_TRAVEL_INFORMATION_TAXI_SERVICES],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "tr-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "TR" },
    title: "Foreign phones and eSIM in Türkiye",
    body: "Phones brought in from abroad can be used for 120 days from the entry date without registration; after that unregistered devices are cut off from the network, per the telecoms regulator BTK. FCDO and Canada both say access to some e-SIM services is restricted in Türkiye and advise checking with your provider before travelling. None of these pages names a tourist SIM or eSIM product.",
    sources: [
      TUKETICI_BTK_GOV_TR_MERKEZI_CIHAZ_KAYIT_SISTEMI,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_TURKEY_SAFETY_AND_SECURITY,
      TRAVEL_GC_CA_DESTINATIONS_TURKEY
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "az-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "AZ" },
    title: "Taxi and ride-hailing apps in Baku",
    body: "The tourism board says Baku has licensed taxi firms (Baku Taxi Company and 189 Taxi are named) and that Uber, Yango, Bolt and other taxi apps are also available. FCDO says Uber and Bolt are widely available and advises agreeing a fare up front or making sure the meter is on, as some visitors report being overcharged by local taxis.",
    sources: [
      AZERBAIJAN_TRAVEL_PRACTICAL_INFORMATION,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_AZERBAIJAN_SAFETY_AND_SECURITY
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "az-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "AZ" },
    title: "Tourist SIM cards in Azerbaijan",
    body: "Visitors can buy a local SIM at Heydar Aliyev International Airport or at mobile operator shops in Baku and other cities; the tourism board recommends official operator sales offices only and points to Bakcell TravelSIM, Azercell tourist tariffs and Nar Tourist SIM. FCDO and Canada say a local SIM used for more than 30 days must be registered at a local post office for a fee.",
    sources: [
      AZERBAIJAN_TRAVEL_PRACTICAL_INFORMATION,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_AZERBAIJAN_ENTRY_REQUIREMENTS,
      TRAVEL_GC_CA_DESTINATIONS_AZERBAIJAN
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "jp-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "JP" },
    title: "Taxi apps in Japan",
    body: "JNTO recommends downloading a taxi app to make ordering a taxi easier and names S.RIDE, Uber, DiDi and GO as offering an English-language service once downloaded. It also advises having your destination written in Japanese for drivers.",
    sources: [JAPAN_TRAVEL_EN_PLAN_GETTING_AROUND_TAXIS],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "jp-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "JP" },
    title: "SIM, eSIM and pocket Wi-Fi in Japan",
    body: "JNTO lists the common options as buying or renting a SIM card, eSIM or pocket Wi-Fi at the airport, or reserving one online and collecting it at the airport, and says eSIMs and pocket Wi-Fi are especially convenient for short stays. It names no specific operators.",
    sources: [JAPAN_TRAVEL_EN_FAQ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "cn-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "CN" },
    title: "Ride-hailing in China (Beijing government guidance)",
    body: "The Beijing municipal government names Didi as Beijing's most popular ride-hailing platform, with an English interface; registration needs an active phone number (Chinese or foreign) and a payment method such as bank account, WeChat Pay or Alipay. Canada adds that some ride-hailing apps let foreign visitors book with international credit cards and foreign mobile numbers, and that availability varies by city. This is city-level guidance for Beijing, not a national page.",
    sources: [
      ENGLISH_BEIJING_GOV_CN_ESSENTIALTIPSFORNEWARRIVALS_TRANSPORTATIO_8BBC25,
      TRAVEL_GC_CA_DESTINATIONS_CHINA
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "cn-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "CN" },
    title: "Tourist SIM cards at Beijing airports",
    body: "The Beijing municipal government says arriving international visitors can buy a local SIM card at the 'Beijing Service' counters at Beijing Daxing International Airport, and in March 2025 reported China Unicom (Beijing) SIM plans valid for 7, 10, 15 and 30 days available at the airports against a passport and visa. This is city-level guidance for Beijing; the 2025 page is dated and offers may have changed.",
    sources: [
      ENGLISH_BEIJING_GOV_CN_LATEST_NEWS_202605_T20260507_4639364,
      ENGLISH_BEIJING_GOV_CN_LATEST_NEWS_202503_T20250304_4024775
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "ar-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "AR" },
    title: "Taxi and ride-hailing apps in Argentina",
    body: "The national tourism board says Uber, Cabify and DiDi operate mainly in major cities such as Buenos Aires, Rosario and Córdoba, with availability varying by city. The City of Buenos Aires tourism site names BA Taxi, the city government's own e-hailing app for regular taxis (Android and iPhone). FCDO advises booking taxis in advance and, if hailing in the street, using only a marked radio taxi.",
    sources: [
      ARGENTINA_TRAVEL_EN_NEWS_USEFUL_APPS_TO_GET_AROUND_ARGENTINA_UBE_CE075F,
      TURISMO_BUENOSAIRES_GOB_AR_EN_ARTICLE_GETTING_AROUND,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_ARGENTINA_SAFETY_AND_SECURITY
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "ar-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "AR" },
    title: "Tourist SIM and eSIM in Argentina",
    body: "The national tourism board says Claro, Movistar and Personal sell prepaid SIM cards to foreigners and offer eSIMs for compatible devices. A passport is required and registration is legally required; the board says even the local eSIM must be bought in person at a store with your passport. It describes Claro's 'Chip Turista' as sold at Claro stores and authorized resellers, and notes Ezeiza airport has no Claro stand (only Personal) at the time of writing.",
    sources: [
      ARGENTINA_TRAVEL_EN_NEWS_HOW_TO_GET_INTERNET_IN_ARGENTINA_A_GUID_D50C74
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "au-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "AU" },
    title: "Rideshare and taxi apps (Melbourne and Brisbane)",
    body: "Tourism Australia's city guides say most major rideshare platforms operate in Melbourne and Brisbane, including Uber, Ola and DiDi plus the local GoCatch app, with Shebah as a women-only option. Taxis can be booked via apps from 13cabs and GoCatch (Melbourne), or 13cabs and Black & White Cabs (Brisbane). Availability varies by city, so check the app for your destination.",
    sources: [
      AUSTRALIA_COM_EN_NZ_PLACES_MELBOURNE_AND_SURROUNDS_GETTING_AROUN_AAA96E,
      AUSTRALIA_COM_EN_US_PLACES_BRISBANE_AND_SURROUNDS_GETTING_AROUND_29FCB5
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "au-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "AU" },
    title: "Prepaid SIM on arrival",
    body: "Tourism Australia advises visitors with an unlocked phone to buy a prepaid Australian SIM card on arrival rather than pay roaming fees. Mobile data is available in most places, but signal may be absent in the outback. Australia's 3G networks closed in October 2024, so a 4G or 5G capable phone is needed.",
    sources: [
      AUSTRALIA_COM_EN_MY_FACTS_AND_PLANNING_ABOUT_AUSTRALIA_KEY_FACTS_EEF6D4
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "sg-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "SG" },
    title: "Ride-hailing apps",
    body: "The Singapore Tourism Board lists ComfortDelGro, Grab, Gojek, Ryde and TADA as ride-hailing options. The Land Transport Authority's list of operators also names CDG Zig, Geolah and Trans-cab. Private hire cars can only be booked through licensed operators, not hailed on the street, and fares should be shown in the app before the ride starts.",
    sources: [
      VISITSINGAPORE_COM_TRAVEL_TIPS_ESSENTIAL_TRAVEL_INFORMATION,
      LTA_GOV_SG_EN_GETTING_AROUND_POINT_TO_POINT_TRANSPORT_AND_CROSS__35D580
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "sg-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "SG" },
    title: "Tourist SIM and eSIM at Changi Airport",
    body: "Changi Airport's visitor page names Singtel, StarHub and M1 as the three SIM providers, each with tourist SIM or eSIM options, sold at Changi Recommends, Cheers, 7-Eleven and StarHub counters across the terminals (arrival halls included). SIM registration is mandatory, so bring a passport or other ID. Cash purchases at the airport are in Singapore dollars only; cards are accepted.",
    sources: [
      CHANGIAIRPORT_COM_EN_AT_CHANGI_FACILITIES_AND_SERVICES_DIRECTORY_1B9A16
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "my-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "MY" },
    title: "E-hailing apps",
    body: "The Malaysian government's portal for non-citizens names Grab and AirAsia Ride as popular e-hailing services. Airport taxis are paid with a fixed-price coupon bought at the terminal counter; elsewhere taxis should use the meter.",
    sources: [
      RAI_MALAYSIA_GOV_MY_ENTER,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_MALAYSIA_SAFETY_AND_SECURITY
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "my-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "MY" },
    title: "Local SIM or roaming",
    body: "The Malaysian government portal suggests visitors consider a Malaysian SIM card for local calls and data, or check whether their home carrier offers an affordable roaming plan. It does not name specific operators.",
    sources: [RAI_MALAYSIA_GOV_MY_ENTER],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "th-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "TH" },
    title: "Certified taxi and ride-hailing apps",
    body: "In 2023 Thailand's Department of Land Transport advised using legally compliant apps and named six certified ride-hailing applications: Hello Phuket Service, Bonku, Asia Cab, Robinhood, Grab and AirAsia Superapp. Complaints about app-booked taxi or car-hire trips can go to the 1584 hotline. The list dates from August 2023 and may have changed.",
    sources: [THAILAND_GO_TH_ISSUE_FOCUS_DETAIL_001_08_017],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "th-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "TH" },
    title: "Tourist SIM cards and airport counters",
    body: "Thai government travel guidance (credited to the Tourism Authority of Thailand) says SIM cards can be activated at operator counters at the airport, and that the three main networks are AIS, DTAC and TrueMove H with daily, weekly and monthly packages. A passport is needed to register a SIM, and top-ups are available at 7-Eleven and operator stores. Page dated January 2023.",
    sources: [THAILAND_GO_TH_ISSUE_FOCUS_DETAIL_009_028],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "id-ride-hailing-and-taxi-apps",
    kind: "apps",
    scope: { type: "country", country_code: "ID" },
    title: "Grab and Gojek ride-hailing",
    body: "Indonesia's national tourism site names Grab and Gojek as online car and motorcycle ride-hailing services (in its Jakarta Senayan guide). Fares are shown before booking and payment can be cash or in-app. FCDO advises checking that the driver matches the app and being wary of unlicensed drivers claiming to work for app companies.",
    sources: [
      INDONESIA_TRAVEL_EN_TRAVEL_IDEAS_ADVENTURE_COMMUTING_OPTIONS_ARO_5B490D,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_INDONESIA_SAFETY_AND_SECURITY
    ],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  },
  {
    id: "id-mobile-data-and-sims",
    kind: "connectivity",
    scope: { type: "country", country_code: "ID" },
    title: "Local SIM cards at airports",
    body: "Indonesia.Travel calls a local SIM card the more economical and practical option for a stay. Airports have operator booths for Telkomsel, XL, Smartfren, 3/Tri, Axis and Indosat/IM3, and foreigners register with a passport. Most international airports and major hotels offer Wi-Fi.",
    sources: [INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_WIFI_CONNECTIVITY],
    verified_at: VERIFIED_ON,
    review_by: QUARTERLY_REVIEW_BY
  }
]
