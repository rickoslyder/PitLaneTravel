import {
  deriveAdapterGuidance,
  type PlugLetter
} from "@/lib/companion/plug-guidance"
import type { Country } from "@/lib/companion/schemas"
import {
  ARGENTINA_GOB_AR_NORMATIVA_NACIONAL_818_TEXTO,
  ARGENTINA_GOB_AR_PAIS,
  ARGENTINA_TRAVEL_NOVEDADES_CUANTA_PROPINA_HAY_QUE_DEJAR_EN_UN_BA_A71E9F,
  AUSTRALIA_COM_EN_MY_FACTS_AND_PLANNING_ABOUT_AUSTRALIA_KEY_FACTS_EEF6D4,
  AUSTRIA_INFO_EN_UK_PLANNING_CURRENCY_MONEY_EXCHANGE,
  AZERBAIJAN_TRAVEL_PRACTICAL_INFORMATION,
  BAHRAIN_COM_EN_ABOUT_BAHRAIN,
  BAHRAIN_COM_EN_CURRENCY_AND_PAYMENTS,
  BAHRAIN_COM_EN_FAQS,
  BAHRAIN_COM_EN_GET_AROUND_BAHRAIN,
  BAHRAIN_COM_EN_SAFETY_IN_BAHRAIN,
  BAHRAIN_COM_EN_TRAVEL_TO_BAHRAIN,
  BELGIUM_112,
  BKK_HU_EN_TRAVEL_INFORMATION_TAXI_SERVICES,
  BUNDESREGIERUNG_DE_BREG_EN_FEDERAL_GOVERNMENT_GERMANY_820098,
  CANADA_CA_IMMIGRATION_REFUGEES_CITIZENSHIP_SERVICES_SETTLE_CANADA_MONEY,
  CANADA_CA_IMMIGRATION_REFUGEES_CITIZENSHIP_SERVICES_SETTLE_CANAD_0237F0,
  CANADA_CA_IMMIGRATION_REFUGEES_CITIZENSHIP_SERVICES_SETTLE_CANAD_8EE4A5,
  CENSUS_GOV_NEWSROOM_PRESS_RELEASES_2023_LANGUAGE_AT_HOME_ACS_5_YEAR,
  CULTURE_GOUV_FR_THEMATIQUES_LANGUE_FRANCAISE_ET_LANGUES_DE_FRANC_396426,
  DEUTSCHLAND_DE_EN_TOPIC_LIFE_USEFUL_INFORMATION_FOR_TRAVELLERS_I_7E9FF6,
  DOF_GOB_MX_NOTA_DETALLE_POPUP,
  ECB_EURO_AREA,
  EMBASSY_TO_UK_GOUV_MC_EN_DESTINATION_MONACO,
  EMEL_PT_FOTOS_LEGISLACAO_CODIGO_DA_ESTRADA_148921037459D3BCAA45E9E,
  ENGLISH_BEIJING_GOV_CN_LIVINGINBEIJING_TRANSPORTATION_202005_T20_519BFF,
  EN_MOE_GOV_CN_DOCUMENTS_LAWS_POLICIES_201506_T20150626_191388,
  FCDO_BELGIUM_GETTING_HELP,
  FRANCE_FR_EN_ARTICLE_MONEY_FRANCE,
  GERMANY_TRAVEL_EN_INFORMATION_ON_GERMANY,
  GERMANY_TRAVEL_REDAKTION_TRADE_RELAUNCH_NEWS_SERVICES_GNTO_GERMA_9E82A2,
  GOVERNMENT_NL_02_09_PARTICIPATING_IN_DUTCH_TRAFFIC_PARTICIPATING_05450E,
  GOV_SCOT_POLICIES_LANGUAGES,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_ARGENTINA_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_AUSTRALIA_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_AUSTRIA_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_AZERBAIJAN_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_BAHRAIN_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_BRAZIL_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_CANADA_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_CHINA_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_CHINA_SAFETY_AND_SECURITY,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_CZECH_REPUBLIC_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_FRANCE_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_GERMANY_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_HUNGARY_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_HUNGARY_SAFETY_AND_SECURITY,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_INDONESIA_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_ITALY_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_JAPAN_ENTRY_REQUIREMENTS,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_JAPAN_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_JAPAN_SAFETY_AND_SECURITY,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_MALAYSIA_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_MEXICO_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_MONACO_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_NETHERLANDS_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_PORTUGAL_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_QATAR_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_SAUDI_ARABIA_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_SINGAPORE_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_SPAIN_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_THAILAND_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_TURKEY_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_TURKEY_SAFETY_AND_SECURITY,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_UNITED_ARAB_EMIRATES_GETTING_HELP,
  GOV_UK_FOREIGN_TRAVEL_ADVICE_USA_GETTING_HELP,
  GOV_UK_GOVERNMENT_NEWS_DRIVING_SAFELY_IN_BELGIUM_AND_ACROSS_EUROPE,
  GOV_UK_GOVERNMENT_NEWS_DRIVING_SAFELY_IN_GERMANY_2,
  GOV_UK_GUIDANCE_THE_HIGHWAY_CODE_USING_THE_ROAD_159_TO_203,
  HOLLAND_COM_TOURISM_GETTING_AROUND_INFORMATION_TIPPING_AND_CASH,
  HOLLAND_COM_TOURISM_TRAVEL_TIPS_BEFORE_YOU_GO_FREQUENTLY_ASKED_QUESTIONS,
  IAMSTERDAM_COM_EN_TRAVEL_STAY_VISITOR_INFORMATION_COMMUNICATION__F78E5E,
  IANA_TZDB_ZONE_TAB,
  IEC_WORLD_PLUGS,
  IMAGE_MFA_GO_TH_0_GH2PYNUJXI_MIGRATE_DIRECTORY_RELATION_20190726_D5068B,
  INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_BAHASA,
  INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_CURRENCY,
  INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_PAYMENT_SYSTEM,
  INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_STAYING_SAFE_IN_INDONESIA,
  IRELAND_IE_DFA_OVERSEAS_TRAVEL_ADVICE_BRAZIL,
  IRELAND_IE_DFA_OVERSEAS_TRAVEL_ADVICE_CANADA,
  IRELAND_IE_DFA_OVERSEAS_TRAVEL_ADVICE_UNITED_STATES_OF_AMERICA,
  ISO_4217_LIST_ONE,
  ITALIA_IT_EN_ITALY_PRACTICAL_INFORMATION_EMERGENCY_AND_ASSISTANCE,
  ITALIA_IT_EN_ITALY_PRACTICAL_INFORMATION_MONEY_PAYMENTS_AND_TIPP_8A7913,
  ITALIA_IT_EN_ITALY_THINGS_TO_DO_TUTTO_QUELLO_CHE_CE_DA_SAPERE_PE_A0C508,
  JAPAN_TRAVEL_EN_FAQ,
  JAPAN_TRAVEL_EN_PLAN_GETTING_AROUND_TAXIS,
  JLC_GOV_AZ_STORAGE_PAGES_1485_CONSTITUTION_OF_THE_REPUBLIC_OF_AZERBAIJAN,
  LAMONCLOA_GOB_ES_EN_ESPANA_PAGINAS_CONSTITUTION,
  LEGISLATION_GOV_UK_2011_1_SECTION_1,
  MALAYSIA_GOV_MY_EN_GOVERNMENT_LEARN_ABOUT_MALAYSIA_OFFICIAL_LANGUAGE,
  MCCY_GOV_SG_ABOUT_US_NEWS_AND_RESOURCES_PROMOTING_THE_USE_AND_AP_94F197,
  MEDIA_TRADE_VISITMONACO_COM_EDITORIAL_RESOURCES_DESTINATION_GENE_B9EBCD,
  MEVZUAT_GOV_TR_MEVZUATMETIN_1_5_2709,
  MEVZUAT_GOV_TR_MEVZUATMETIN_1_5_2918,
  MOFA_GOV_SA_EN_KSA_PAGES_DEFAULT,
  NORMATTIVA_IT_URI_RES_N2LS,
  OESTERREICH_GV_AT_DE_LEXICON_A_AMTSSPRACHE,
  OESTERREICH_GV_AT_MOBILITAET_KFZ_10_SEITE_063310,
  ONISR_SECURITE_ROUTIERE_GOUV_FR_EN_NODE_497,
  ONS_GOV_UK_LANGUAGE_BULLETINS_LANGUAGEENGLANDANDWALES_CENSUS2021,
  PLANALTO_GOV_BR_CCIVIL_03_CONSTITUICAO_CONSTITUICAO,
  PLANALTO_GOV_BR_CCIVIL_03_LEIS_L9503COMPILADO,
  PROCON_SP_GOV_BR_UPLOADS_2022_07_CONSUMIDORTURISTAINGLESJULHO_BR_CCC667,
  RAI_MALAYSIA_GOV_MY_ENTER,
  SPAIN_INFO_EN_ABOUT_SPAIN,
  SPAIN_INFO_EN_TRAVEL_TIPS_COINS_BANKNOTES,
  SPAIN_INFO_EN_TRAVEL_TIPS_DRIVING_REGULATIONS,
  TAIPEI_DIPLOMATIE_BELGIUM_BE_EN_TRAVEL_BELGIUM_COUNTRY_FACTS,
  TRAVEL_DESTINATIONCANADA_COM_EN_US_COMING_TO_CANADA,
  TRAVEL_GC_CA_DESTINATIONS_ARGENTINA,
  TRAVEL_GC_CA_DESTINATIONS_AUSTRALIA,
  TRAVEL_GC_CA_DESTINATIONS_AUSTRIA,
  TRAVEL_GC_CA_DESTINATIONS_AZERBAIJAN,
  TRAVEL_GC_CA_DESTINATIONS_BRAZIL,
  TRAVEL_GC_CA_DESTINATIONS_CHINA,
  TRAVEL_GC_CA_DESTINATIONS_CZECH_REPUBLIC,
  TRAVEL_GC_CA_DESTINATIONS_GERMANY,
  TRAVEL_GC_CA_DESTINATIONS_HUNGARY,
  TRAVEL_GC_CA_DESTINATIONS_INDONESIA,
  TRAVEL_GC_CA_DESTINATIONS_JAPAN,
  TRAVEL_GC_CA_DESTINATIONS_MALAYSIA,
  TRAVEL_GC_CA_DESTINATIONS_MEXICO,
  TRAVEL_GC_CA_DESTINATIONS_NETHERLANDS,
  TRAVEL_GC_CA_DESTINATIONS_QATAR,
  TRAVEL_GC_CA_DESTINATIONS_SAUDI_ARABIA,
  TRAVEL_GC_CA_DESTINATIONS_SINGAPORE,
  TRAVEL_GC_CA_DESTINATIONS_THAILAND,
  TRAVEL_GC_CA_DESTINATIONS_TURKEY,
  TRAVEL_GC_CA_DESTINATIONS_UNITED_KINGDOM,
  TRAVEL_GC_CA_DESTINATIONS_UNITED_STATES,
  TRIBUNALCONSTITUCIONAL_PT_TC_CRP,
  TURISMO_BUENOSAIRES_GOB_AR_EN_ARTICLE_GETTING_AROUND,
  UNICODE_CLDR_EN_CURRENCIES,
  U_AE_INFORMATION_AND_SERVICES_JUSTICE_SAFETY_AND_THE_LAW_SAFETY__2F39F9,
  U_AE_INFORMATION_AND_SERVICES_VISITING_AND_EXPLORING_THE_UAE_ARR_F41C6D,
  VISITABUDHABI_AE_EN_PLAN_YOUR_TRIP_ARTICLE_HUB_THINGS_TO_KNOW_BE_687B3D,
  VISITABUDHABI_AE_EN_PLAN_YOUR_TRIP_ESSENTIAL_INFO,
  VISITBRITAIN_COM_GB_EN_PLAN_YOUR_TRIP_PRACTICAL_INFORMATION,
  VISITCZECHIA_COM_EN_US_TRAVEL_INFO,
  VISITCZECHIA_COM_EN_US_TRAVEL_INFO_CURRENCY_PAYMENTS_PRICES_AND_TIPS,
  VISITCZECHIA_COM_EN_US_TRAVEL_INFO_LANGUAGE,
  VISITCZECHIA_COM_EN_US_TRAVEL_INFO_TRANSPORT_IN_THE_CZECH_REPUBLIC,
  VISITMEXICO_COM_EN_PAGINA_PREGUNTAS_FRECUENTES,
  VISITMONACO_COM_EN_PLAN_YOUR_STAY_PRACTICAL_INFORMATION_EMERGENC_E3D576,
  VISITPORTUGAL_COM_EN_SOBRE_PORTUGAL_INFO_UTIL,
  VISITQATAR_COM_INTL_EN_PLAN_YOUR_TRIP_TRAVEL_TIPS,
  VISITSAUDI_COM_EN_GETTING_AROUND,
  VISITSAUDI_COM_EN_PLAN_YOUR_TRIP_TRAVEL_GUIDE,
  VISITSAUDI_COM_EN_STORIES_CURRENCIES_AND_PAYMENTS,
  VISITSAUDI_COM_EN_STORIES_WOMEN_DRIVING_IN_SAUDI,
  VISITSINGAPORE_COM_TRAVEL_TIPS_ESSENTIAL_TRAVEL_INFORMATION,
  VISITTHEUSA_COM_TRAVEL_TRADE_FAQ,
  VISIT_BRUSSELS_PLAN_YOUR_TRIP_PRACTICAL_INFO_GETTING_AROUND_TAXIS,
  VISIT_BRUSSELS_VISITORS_PLAN_YOUR_TRIP_PRACTICAL_INFO_MONEY_CURR_A7E8EA,
  WASHINGTON_MFA_GOV_HU_EN_ABOUT_HUNGARY,
  WHITEHOUSE_GOV_PRESIDENTIAL_ACTIONS_2025_03_DESIGNATING_ENGLISH__F6A945,
  WIEN_INFO_TRAVEL_INFO_ARRIVAL_DEPARTURE_AIRPORT_TO_CENTER_TAXI_360908,
  WWW150_STATCAN_GC_CA_N1_DAILY_QUOTIDIEN_220817_DQ220817A_ENG
} from "@/data/companion/sources"

/**
 * One record for every country that hosts a Formula 1, MotoGP, Formula E,
 * WEC, IndyCar or NASCAR race, or has a circuit hub. Static facts (currency,
 * languages, time zones, emergency numbers, driving side, payment norms) are
 * reviewed yearly.
 *
 * - Currency names are the ISO 4217 names. Symbols are the CLDR English
 *   symbols; where CLDR's English symbol is the bare ISO code, its narrow
 *   symbol is used when one exists.
 * - Time zones list every IANA zone that `zone.tab` gives the country.
 * - Plugs, voltage and frequency mirror the `world_plugs` rows for the
 *   country (the IEC World Plugs data). The IEC pages block scripted access,
 *   so they were not re-read on the verification day.
 * - `emergency.general` is the number an official source gives for any
 *   emergency. Where no source names one number for every service, it holds
 *   the police number, and the separate numbers are listed beside it.
 * - Languages, driving side and payment norms stay absent until an official
 *   page backs them. `npm run companion:validate` lists what is missing.
 */

const VERIFIED_ON = "2026-12-24"
const ANNUAL_REVIEW_BY = "2027-12-23"

type Electricity = {
  plugTypes: PlugLetter[]
  voltageRaw: string[]
  nominalV: number[]
  frequencyRaw: string[]
  hz: Array<50 | 60>
}

function electricity(
  input: Electricity
): Pick<Country, "plugs" | "adapter_guidance"> {
  return {
    plugs: {
      plug_types: input.plugTypes,
      voltage: {
        raw: input.voltageRaw,
        nominal_v: input.nominalV,
        min_v: Math.min(...input.nominalV),
        max_v: Math.max(...input.nominalV)
      },
      frequency: { raw: input.frequencyRaw, hz: input.hz }
    },
    adapter_guidance: deriveAdapterGuidance({
      plugTypes: input.plugTypes,
      nominalVoltages: input.nominalV,
      frequenciesHz: input.hz
    })
  }
}

export const countries: Country[] = [
  {
    code: "BE",
    name: "Belgium",
    aliases: ["Belgique", "België", "Belgien"],
    ...electricity({
      plugTypes: ["C", "E"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "EUR", name: "Euro", symbol: "€" },
    time_zones: ["Europe/Brussels"],
    emergency: { general: "112", police: "101", ambulance: "112", fire: "112" },
    languages: ["Dutch", "French", "German", "English"],
    driving_side: "right",
    payment_norms: [
      "In Brussels many shops and restaurants accept credit cards but not all, so ask before ordering or carry enough cash to cover the bill.",
      "In Brussels restaurants and bars service is always included, but tipping is customary: 5 to 10% is acceptable and not mandatory.",
      "Brussels taxi rates are shown on the meter and include service; tips are at the passenger's discretion."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      TAIPEI_DIPLOMATIE_BELGIUM_BE_EN_TRAVEL_BELGIUM_COUNTRY_FACTS,
      GOV_UK_GOVERNMENT_NEWS_DRIVING_SAFELY_IN_BELGIUM_AND_ACROSS_EUROPE,
      VISIT_BRUSSELS_VISITORS_PLAN_YOUR_TRIP_PRACTICAL_INFO_MONEY_CURR_A7E8EA,
      VISIT_BRUSSELS_PLAN_YOUR_TRIP_PRACTICAL_INFO_GETTING_AROUND_TAXIS,
      BELGIUM_112,
      FCDO_BELGIUM_GETTING_HELP,
      ECB_EURO_AREA
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "QA",
    name: "Qatar",
    aliases: [],
    ...electricity({
      plugTypes: ["D", "G"],
      voltageRaw: ["240 V"],
      nominalV: [240],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "QAR", name: "Qatari Rial", symbol: "QAR" },
    time_zones: ["Asia/Qatar"],
    emergency: { general: "999", police: "999", ambulance: "999", fire: "999" },
    languages: ["Arabic", "English"],
    driving_side: "right",
    payment_norms: [
      "The Qatari riyal is the only currency used, and ATMs are widely available in malls, hotels and around Doha.",
      "Credit cards are widely accepted.",
      "Most hospitality outlets include a service charge in the bill, but a tip of 10-15% is appreciated, and carrying cash for tipping is advisable."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      VISITQATAR_COM_INTL_EN_PLAN_YOUR_TRIP_TRAVEL_TIPS,
      TRAVEL_GC_CA_DESTINATIONS_QATAR,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_QATAR_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "BH",
    name: "Bahrain",
    aliases: [],
    ...electricity({
      plugTypes: ["G"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "BHD", name: "Bahraini Dinar", symbol: "BHD" },
    time_zones: ["Asia/Bahrain"],
    emergency: { general: "999", police: "999", ambulance: "999", fire: "999" },
    languages: ["Arabic", "English", "Hindi", "Urdu", "French", "Tagalog"],
    payment_norms: [
      "Major credit cards (Visa, Mastercard, American Express) are widely accepted at ATMs, malls, restaurants and hotels, but carry some cash for smaller purchases in local markets or small shops.",
      "Many businesses also accept Saudi riyals alongside the Bahraini dinar.",
      "Tipping is not mandatory; about 10-15% is generally considered appropriate for good service."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      BAHRAIN_COM_EN_ABOUT_BAHRAIN,
      BAHRAIN_COM_EN_GET_AROUND_BAHRAIN,
      BAHRAIN_COM_EN_CURRENCY_AND_PAYMENTS,
      BAHRAIN_COM_EN_FAQS,
      BAHRAIN_COM_EN_SAFETY_IN_BAHRAIN,
      BAHRAIN_COM_EN_TRAVEL_TO_BAHRAIN,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_BAHRAIN_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "SA",
    name: "Saudi Arabia",
    aliases: [],
    ...electricity({
      plugTypes: ["G"],
      voltageRaw: ["220 V, 230 V"],
      nominalV: [220, 230],
      frequencyRaw: ["60 Hz"],
      hz: [60]
    }),
    currency: { code: "SAR", name: "Saudi Riyal", symbol: "SAR" },
    time_zones: ["Asia/Riyadh"],
    emergency: { general: "911", police: "999", ambulance: "997", fire: "998" },
    languages: ["Arabic"],
    driving_side: "right",
    payment_norms: [
      "Cash and credit cards (Visa, Mastercard, American Express) are widely accepted, and retailers also use Apple Pay.",
      "ATMs are found all over the country.",
      "Visitors are advised to keep a backup payment method such as an additional card or some emergency cash.",
      "Ride-hailing apps and taxis can be paid by card or cash."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      MOFA_GOV_SA_EN_KSA_PAGES_DEFAULT,
      VISITSAUDI_COM_EN_STORIES_WOMEN_DRIVING_IN_SAUDI,
      VISITSAUDI_COM_EN_PLAN_YOUR_TRIP_TRAVEL_GUIDE,
      VISITSAUDI_COM_EN_STORIES_CURRENCIES_AND_PAYMENTS,
      VISITSAUDI_COM_EN_GETTING_AROUND,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_SAUDI_ARABIA_GETTING_HELP,
      TRAVEL_GC_CA_DESTINATIONS_SAUDI_ARABIA
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    aliases: ["UAE", "U.A.E.", "Emirates"],
    ...electricity({
      plugTypes: ["C", "D", "G"],
      voltageRaw: ["220 V"],
      nominalV: [220],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "AED", name: "UAE Dirham", symbol: "AED" },
    time_zones: ["Asia/Dubai"],
    emergency: { general: "999", police: "999", ambulance: "998", fire: "997" },
    languages: ["Arabic", "English"],
    driving_side: "right",
    payment_norms: [
      "Most shops, hotels and restaurants in Abu Dhabi accept major credit and debit cards; check first if no card sign is visible.",
      "Cards are widely accepted, but carry some cash for smaller purchases and taxis; ATMs are available throughout the city.",
      "Tipping is not expected but commonly practised; fine dining often adds about 10% service and 6% tourism levies, and if not included 10-15% is appreciated."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      VISITABUDHABI_AE_EN_PLAN_YOUR_TRIP_ESSENTIAL_INFO,
      U_AE_INFORMATION_AND_SERVICES_VISITING_AND_EXPLORING_THE_UAE_ARR_F41C6D,
      VISITABUDHABI_AE_EN_PLAN_YOUR_TRIP_ARTICLE_HUB_THINGS_TO_KNOW_BE_687B3D,
      U_AE_INFORMATION_AND_SERVICES_JUSTICE_SAFETY_AND_THE_LAW_SAFETY__2F39F9,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_UNITED_ARAB_EMIRATES_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "GB",
    name: "United Kingdom",
    aliases: [
      "UK",
      "U.K.",
      "Great Britain",
      "Britain",
      "England",
      "Scotland",
      "Wales",
      "Northern Ireland",
      "United Kingdom of Great Britain and Northern Ireland"
    ],
    ...electricity({
      plugTypes: ["G"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "GBP", name: "Pound Sterling", symbol: "£" },
    time_zones: ["Europe/London"],
    emergency: { general: "999", police: "999", ambulance: "999", fire: "999" },
    languages: ["English", "Welsh"],
    driving_side: "left",
    payment_norms: [
      "Credit, debit and contactless cards (and mobile wallets) are widely used across Britain; Visa and Mastercard are the most common, while American Express and Diners Club are only sometimes accepted.",
      "Some small shops, markets and cafes may not accept card or digital payments, or may set a minimum spend, so a little cash can still be useful.",
      "Cash machines are common, but some charge a small fee for cash withdrawals.",
      "Tipping is not expected as it is in some countries, but it is normal to tip taxi drivers by rounding the fare up to the nearest pound; restaurants sometimes add an optional service charge, which is noted on the bill."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      LEGISLATION_GOV_UK_2011_1_SECTION_1,
      ONS_GOV_UK_LANGUAGE_BULLETINS_LANGUAGEENGLANDANDWALES_CENSUS2021,
      GOV_SCOT_POLICIES_LANGUAGES,
      GOV_UK_GUIDANCE_THE_HIGHWAY_CODE_USING_THE_ROAD_159_TO_203,
      TRAVEL_GC_CA_DESTINATIONS_UNITED_KINGDOM,
      VISITBRITAIN_COM_GB_EN_PLAN_YOUR_TRIP_PRACTICAL_INFORMATION
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "US",
    name: "United States",
    aliases: [
      "USA",
      "U.S.",
      "U.S.A.",
      "US",
      "United States of America",
      "America"
    ],
    ...electricity({
      plugTypes: ["A", "B"],
      voltageRaw: ["120 V"],
      nominalV: [120],
      frequencyRaw: ["60 Hz"],
      hz: [60]
    }),
    currency: { code: "USD", name: "US Dollar", symbol: "$" },
    time_zones: [
      "America/New_York",
      "America/Detroit",
      "America/Kentucky/Louisville",
      "America/Kentucky/Monticello",
      "America/Indiana/Indianapolis",
      "America/Indiana/Vincennes",
      "America/Indiana/Winamac",
      "America/Indiana/Marengo",
      "America/Indiana/Petersburg",
      "America/Indiana/Vevay",
      "America/Chicago",
      "America/Indiana/Tell_City",
      "America/Indiana/Knox",
      "America/Menominee",
      "America/North_Dakota/Center",
      "America/North_Dakota/New_Salem",
      "America/North_Dakota/Beulah",
      "America/Denver",
      "America/Boise",
      "America/Phoenix",
      "America/Los_Angeles",
      "America/Anchorage",
      "America/Juneau",
      "America/Sitka",
      "America/Metlakatla",
      "America/Yakutat",
      "America/Nome",
      "America/Adak",
      "Pacific/Honolulu"
    ],
    emergency: { general: "911", police: "911", ambulance: "911", fire: "911" },
    languages: ["English", "Spanish"],
    driving_side: "right",
    payment_norms: [
      "Tipping is common throughout the United States, especially at restaurants: Visit The USA suggests 15-20 percent for a sit-down meal or 10 percent for a buffet.",
      "Visit The USA suggests about $1 per drink or 15-20 percent of the tab for bartenders, $2-$5 per night for hotel maids and 10-20 percent for tour guides.",
      "Some restaurants add a gratuity or service charge automatically for parties of six or more (usually noted on the menu or check), and many service employees rely on tips for much of their income.",
      "The currency is the U.S. dollar; Canadian currency and personal checks from Canadian banks are not widely accepted."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      WHITEHOUSE_GOV_PRESIDENTIAL_ACTIONS_2025_03_DESIGNATING_ENGLISH__F6A945,
      CENSUS_GOV_NEWSROOM_PRESS_RELEASES_2023_LANGUAGE_AT_HOME_ACS_5_YEAR,
      IRELAND_IE_DFA_OVERSEAS_TRAVEL_ADVICE_UNITED_STATES_OF_AMERICA,
      VISITTHEUSA_COM_TRAVEL_TRADE_FAQ,
      TRAVEL_GC_CA_DESTINATIONS_UNITED_STATES,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_USA_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "CA",
    name: "Canada",
    aliases: [],
    ...electricity({
      plugTypes: ["A", "B"],
      voltageRaw: ["120 V"],
      nominalV: [120],
      frequencyRaw: ["60 Hz"],
      hz: [60]
    }),
    currency: { code: "CAD", name: "Canadian Dollar", symbol: "CA$" },
    time_zones: [
      "America/St_Johns",
      "America/Halifax",
      "America/Glace_Bay",
      "America/Moncton",
      "America/Goose_Bay",
      "America/Blanc-Sablon",
      "America/Toronto",
      "America/Iqaluit",
      "America/Atikokan",
      "America/Winnipeg",
      "America/Resolute",
      "America/Rankin_Inlet",
      "America/Regina",
      "America/Swift_Current",
      "America/Edmonton",
      "America/Cambridge_Bay",
      "America/Inuvik",
      "America/Vancouver",
      "America/Creston",
      "America/Dawson_Creek",
      "America/Fort_Nelson",
      "America/Whitehorse",
      "America/Dawson"
    ],
    emergency: { general: "911", police: "911", ambulance: "911", fire: "911" },
    languages: ["English", "French"],
    driving_side: "right",
    payment_norms: [
      "Tipping for good service is common; the Government of Canada's settlement guidance gives the standard tip as usually 15 percent of the bill.",
      "Foreign debit or credit cards can be used to withdraw cash from automated banking machines (ABMs).",
      "Taxi fares are metered, with the amount shown on the meter paid at the end of the trip; tips for the driver are optional."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      WWW150_STATCAN_GC_CA_N1_DAILY_QUOTIDIEN_220817_DQ220817A_ENG,
      TRAVEL_DESTINATIONCANADA_COM_EN_US_COMING_TO_CANADA,
      CANADA_CA_IMMIGRATION_REFUGEES_CITIZENSHIP_SERVICES_SETTLE_CANAD_8EE4A5,
      IRELAND_IE_DFA_OVERSEAS_TRAVEL_ADVICE_CANADA,
      CANADA_CA_IMMIGRATION_REFUGEES_CITIZENSHIP_SERVICES_SETTLE_CANADA_MONEY,
      CANADA_CA_IMMIGRATION_REFUGEES_CITIZENSHIP_SERVICES_SETTLE_CANAD_0237F0,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_CANADA_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "MX",
    name: "Mexico",
    aliases: [],
    ...electricity({
      plugTypes: ["A", "B"],
      voltageRaw: ["127 V"],
      nominalV: [127],
      frequencyRaw: ["60 Hz"],
      hz: [60]
    }),
    currency: { code: "MXN", name: "Mexican Peso", symbol: "MX$" },
    time_zones: [
      "America/Mexico_City",
      "America/Cancun",
      "America/Merida",
      "America/Monterrey",
      "America/Matamoros",
      "America/Chihuahua",
      "America/Ciudad_Juarez",
      "America/Ojinaga",
      "America/Mazatlan",
      "America/Bahia_Banderas",
      "America/Hermosillo",
      "America/Tijuana"
    ],
    emergency: { general: "911", police: "911", ambulance: "911", fire: "911" },
    languages: ["Spanish", "English"],
    driving_side: "right",
    payment_norms: [
      "Mexican pesos are the currency in use; carry at least some pesos in cash for smaller day-to-day expenses, though credit and debit cards are accepted in bigger towns, cities and tourist areas.",
      "Most visitors find it more convenient and cheaper to withdraw pesos from ATMs with international cards than to exchange money; paying in US dollars is widely discouraged.",
      "Tipping is customary: 10-15 percent of the cost of meals or drinks in restaurants, bars and street food stands, and a few coins for porters, cab drivers and cleaning staff."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      VISITMEXICO_COM_EN_PAGINA_PREGUNTAS_FRECUENTES,
      DOF_GOB_MX_NOTA_DETALLE_POPUP,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_MEXICO_GETTING_HELP,
      TRAVEL_GC_CA_DESTINATIONS_MEXICO
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "BR",
    name: "Brazil",
    aliases: [],
    ...electricity({
      plugTypes: ["C", "N"],
      voltageRaw: ["127 V, 220 V"],
      nominalV: [127, 220],
      frequencyRaw: ["60 Hz"],
      hz: [60]
    }),
    currency: { code: "BRL", name: "Brazilian Real", symbol: "R$" },
    time_zones: [
      "America/Noronha",
      "America/Belem",
      "America/Fortaleza",
      "America/Recife",
      "America/Araguaina",
      "America/Maceio",
      "America/Bahia",
      "America/Sao_Paulo",
      "America/Campo_Grande",
      "America/Cuiaba",
      "America/Santarem",
      "America/Porto_Velho",
      "America/Boa_Vista",
      "America/Manaus",
      "America/Eirunepe",
      "America/Rio_Branco"
    ],
    emergency: { general: "190", police: "190", ambulance: "192", fire: "193" },
    languages: ["Portuguese"],
    driving_side: "right",
    payment_norms: [
      "Credit and debit cards are widely accepted in cities, restaurants and stores, but less so in rural or informal markets.",
      "ATMs are scarcely available in rural areas, so carry cash for small transactions and when visiting remote areas.",
      "In bars and restaurants the 10 percent service fee or tip is optional, according to a São Paulo state government consumer guide for tourists."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      PLANALTO_GOV_BR_CCIVIL_03_CONSTITUICAO_CONSTITUICAO,
      PLANALTO_GOV_BR_CCIVIL_03_LEIS_L9503COMPILADO,
      TRAVEL_GC_CA_DESTINATIONS_BRAZIL,
      PROCON_SP_GOV_BR_UPLOADS_2022_07_CONSUMIDORTURISTAINGLESJULHO_BR_CCC667,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_BRAZIL_GETTING_HELP,
      IRELAND_IE_DFA_OVERSEAS_TRAVEL_ADVICE_BRAZIL
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "ES",
    name: "Spain",
    aliases: [],
    ...electricity({
      plugTypes: ["C", "F"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "EUR", name: "Euro", symbol: "€" },
    time_zones: ["Europe/Madrid", "Africa/Ceuta", "Atlantic/Canary"],
    emergency: { general: "112" },
    languages: [
      "Spanish",
      "Catalan",
      "Galician",
      "Basque",
      "Valencian",
      "Aranese"
    ],
    driving_side: "right",
    payment_norms: [
      "Cash is accepted almost everywhere and usually only euros are taken; card payment (mainly Visa and Mastercard) is very widespread, though some places may require a minimum spend of around 10 euros for card payments and your card issuer may add fees.",
      "Some machines can only be paid for by card.",
      "Tipping is not obligatory because establishments include the service charge, but it is common in bars, restaurants, hotels and taxis, usually five to ten percent of the bill.",
      "ATMs are easy to find at bank branches, shopping centres and shopping areas, large urban centres and historic centres in small towns; haggling over marked prices is not acceptable."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      LAMONCLOA_GOB_ES_EN_ESPANA_PAGINAS_CONSTITUTION,
      SPAIN_INFO_EN_TRAVEL_TIPS_DRIVING_REGULATIONS,
      SPAIN_INFO_EN_TRAVEL_TIPS_COINS_BANKNOTES,
      SPAIN_INFO_EN_ABOUT_SPAIN,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_SPAIN_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "FR",
    name: "France",
    aliases: [],
    ...electricity({
      plugTypes: ["C", "E"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "EUR", name: "Euro", symbol: "€" },
    time_zones: ["Europe/Paris"],
    emergency: { general: "112" },
    languages: ["French"],
    driving_side: "right",
    payment_norms: [
      "Credit cards are accepted in a large number of shops, hotels and restaurants, but shopkeepers often state a minimum charge.",
      "ATMs often offer the best exchange rates; virtually all ATMs in France take MasterCard and Visa.",
      "Restaurant prices normally already include a service charge (service compris); leaving a further 2-3% for particularly good service, or the small change from a cash payment, is customary, and about 15% is appropriate where service is not included.",
      "Taxi drivers are suggested to be given 10-15% of the metered fare; hotel porters about 1.50 euros per bag and chambermaids about 1.50 euros a day."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      CULTURE_GOUV_FR_THEMATIQUES_LANGUE_FRANCAISE_ET_LANGUES_DE_FRANC_396426,
      ONISR_SECURITE_ROUTIERE_GOUV_FR_EN_NODE_497,
      FRANCE_FR_EN_ARTICLE_MONEY_FRANCE,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_FRANCE_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "MC",
    name: "Monaco",
    aliases: [],
    ...electricity({
      plugTypes: ["C", "D", "E", "F"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "EUR", name: "Euro", symbol: "€" },
    time_zones: ["Europe/Monaco"],
    emergency: { general: "112" },
    languages: ["French", "English", "Italian"],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      EMBASSY_TO_UK_GOUV_MC_EN_DESTINATION_MONACO,
      MEDIA_TRADE_VISITMONACO_COM_EDITORIAL_RESOURCES_DESTINATION_GENE_B9EBCD,
      VISITMONACO_COM_EN_PLAN_YOUR_STAY_PRACTICAL_INFORMATION_EMERGENC_E3D576,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_MONACO_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "PT",
    name: "Portugal",
    aliases: [],
    ...electricity({
      plugTypes: ["C", "F"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "EUR", name: "Euro", symbol: "€" },
    time_zones: ["Europe/Lisbon", "Atlantic/Madeira", "Atlantic/Azores"],
    emergency: { general: "112" },
    languages: ["Portuguese"],
    driving_side: "right",
    payment_norms: [
      "Restaurant service is included in the bill, but it is customary to leave an additional tip of about 5-10% of the total.",
      "It is also normal to tip taxi drivers 5-10% or to round the fare up to the nearest euro.",
      "The most commonly used cards are Visa, American Express, Diners Club, MasterCard, JCB and Maestro.",
      "There are two ATM networks, the national Multibanco (MB) network and an international network, allowing cash withdrawals 24 hours a day; motorway toll booths take cash or bank card."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      TRIBUNALCONSTITUCIONAL_PT_TC_CRP,
      EMEL_PT_FOTOS_LEGISLACAO_CODIGO_DA_ESTRADA_148921037459D3BCAA45E9E,
      VISITPORTUGAL_COM_EN_SOBRE_PORTUGAL_INFO_UTIL,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_PORTUGAL_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "IT",
    name: "Italy",
    aliases: [],
    ...electricity({
      plugTypes: ["C", "F", "L"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "EUR", name: "Euro", symbol: "€" },
    time_zones: ["Europe/Rome"],
    emergency: { general: "112", police: "113", ambulance: "118", fire: "115" },
    languages: ["Italian"],
    driving_side: "right",
    payment_norms: [
      "Besides cash, most popular credit cards are accepted (Visa, MasterCard/Cirrus/Maestro, American Express, Bancomat, Postamat, PagoBancomat); in larger centres you can also pay by smartphone app.",
      "Banks with 24/7 ATMs are spread across Italy.",
      "Tipping is not compulsory and there are no established rules, but it is customary to leave an amount close to 10% of the bill when satisfied with the service.",
      "Businesses must issue a receipt, which you should keep; haggling is not customary except at fairs and markets."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      NORMATTIVA_IT_URI_RES_N2LS,
      ITALIA_IT_EN_ITALY_THINGS_TO_DO_TUTTO_QUELLO_CHE_CE_DA_SAPERE_PE_A0C508,
      ITALIA_IT_EN_ITALY_PRACTICAL_INFORMATION_MONEY_PAYMENTS_AND_TIPP_8A7913,
      ITALIA_IT_EN_ITALY_PRACTICAL_INFORMATION_EMERGENCY_AND_ASSISTANCE,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_ITALY_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "DE",
    name: "Germany",
    aliases: [],
    ...electricity({
      plugTypes: ["C", "F"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "EUR", name: "Euro", symbol: "€" },
    time_zones: ["Europe/Berlin", "Europe/Busingen"],
    emergency: { general: "112", police: "110", ambulance: "112", fire: "112" },
    languages: ["German", "English"],
    driving_side: "right",
    payment_norms: [
      "The German National Tourist Board guide says a nationwide network of ATMs allows cash withdrawals 24/7 and that all major credit cards are accepted.",
      "Prices stated in shops and restaurants are prices including taxes.",
      "Restaurant bills include VAT and service charges, and the guide says a 10 percent tip is common."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      GERMANY_TRAVEL_EN_INFORMATION_ON_GERMANY,
      BUNDESREGIERUNG_DE_BREG_EN_FEDERAL_GOVERNMENT_GERMANY_820098,
      GOV_UK_GOVERNMENT_NEWS_DRIVING_SAFELY_IN_GERMANY_2,
      GERMANY_TRAVEL_REDAKTION_TRADE_RELAUNCH_NEWS_SERVICES_GNTO_GERMA_9E82A2,
      DEUTSCHLAND_DE_EN_TOPIC_LIFE_USEFUL_INFORMATION_FOR_TRAVELLERS_I_7E9FF6,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_GERMANY_GETTING_HELP,
      TRAVEL_GC_CA_DESTINATIONS_GERMANY
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "NL",
    name: "Netherlands",
    aliases: ["The Netherlands", "Holland"],
    ...electricity({
      plugTypes: ["C", "F"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "EUR", name: "Euro", symbol: "€" },
    time_zones: ["Europe/Amsterdam"],
    emergency: { general: "112", police: "112", ambulance: "112", fire: "112" },
    languages: ["Dutch", "Frisian", "English"],
    driving_side: "right",
    payment_norms: [
      "Visitors can pay by cash or debit card, often by phone via NFC, Apple Pay or Google Wallet; over three quarters of shops, pubs, bars and accommodation still offer cash, but pin-only (card or phone only) venues are rising, especially small hospitality businesses, so check in advance.",
      "Credit cards are not the most commonly used method; the Dutch mostly pay by debit card, though credit cards are still useful for car rental, hotels and flights and not all cards are accepted. The Government of Canada advises credit cards are not widely accepted and to carry enough cash.",
      "Yellow Geldmaat ATMs accept almost all bank cards, but the number of ATMs is falling because of contactless payment. Very few shops accept EUR 500 notes.",
      "A tip of about 10% is quite acceptable but not fixed; with a debit card the tip can be added to the bill."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      HOLLAND_COM_TOURISM_TRAVEL_TIPS_BEFORE_YOU_GO_FREQUENTLY_ASKED_QUESTIONS,
      IAMSTERDAM_COM_EN_TRAVEL_STAY_VISITOR_INFORMATION_COMMUNICATION__F78E5E,
      GOVERNMENT_NL_02_09_PARTICIPATING_IN_DUTCH_TRAFFIC_PARTICIPATING_05450E,
      HOLLAND_COM_TOURISM_GETTING_AROUND_INFORMATION_TIPPING_AND_CASH,
      TRAVEL_GC_CA_DESTINATIONS_NETHERLANDS,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_NETHERLANDS_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "AT",
    name: "Austria",
    aliases: [],
    ...electricity({
      plugTypes: ["C", "F"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "EUR", name: "Euro", symbol: "€" },
    time_zones: ["Europe/Vienna"],
    emergency: { general: "112", police: "133", ambulance: "144", fire: "122" },
    languages: ["German", "Croatian", "Slovene", "Hungarian"],
    driving_side: "right",
    payment_norms: [
      "Card payments are widely accepted but not everywhere; look for card logos at the entrance.",
      "Credit cards are accepted in hotels, major restaurants and stores but are used less in small shops, cafes and grocery stores; the tourist office recommends always having some cash on hand and checking with the venue beforehand.",
      "ATMs dispense cash 24/7 and accept Maestro, MasterCard, American Express, Visa and Diners cards, though fees may apply.",
      "In Vienna taxis you can pay by card or cash; the Vienna Tourist Board says there is no obligation to tip cab drivers but people generally like to."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      OESTERREICH_GV_AT_DE_LEXICON_A_AMTSSPRACHE,
      OESTERREICH_GV_AT_MOBILITAET_KFZ_10_SEITE_063310,
      AUSTRIA_INFO_EN_UK_PLANNING_CURRENCY_MONEY_EXCHANGE,
      WIEN_INFO_TRAVEL_INFO_ARRIVAL_DEPARTURE_AIRPORT_TO_CENTER_TAXI_360908,
      TRAVEL_GC_CA_DESTINATIONS_AUSTRIA,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_AUSTRIA_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "CZ",
    name: "Czechia",
    aliases: ["Czech Republic", "Czechia"],
    ...electricity({
      plugTypes: ["C", "E"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "CZK", name: "Czech Koruna", symbol: "Kč" },
    time_zones: ["Europe/Prague"],
    emergency: { general: "112" },
    languages: ["Czech", "English", "German", "Russian"],
    driving_side: "right",
    payment_norms: [
      "CzechTourism says card payments are widely accepted, with contactless and Apple Pay / Google Pay available.",
      "Many shops, restaurants and tourist centres accept euros, but change is likely to be returned in Czech crowns (halers are no longer used in cash payments).",
      "Customary tips are up to 10% (listed under restaurants and accommodation)."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      VISITCZECHIA_COM_EN_US_TRAVEL_INFO,
      VISITCZECHIA_COM_EN_US_TRAVEL_INFO_LANGUAGE,
      VISITCZECHIA_COM_EN_US_TRAVEL_INFO_TRANSPORT_IN_THE_CZECH_REPUBLIC,
      VISITCZECHIA_COM_EN_US_TRAVEL_INFO_CURRENCY_PAYMENTS_PRICES_AND_TIPS,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_CZECH_REPUBLIC_GETTING_HELP,
      TRAVEL_GC_CA_DESTINATIONS_CZECH_REPUBLIC
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "HU",
    name: "Hungary",
    aliases: [],
    ...electricity({
      plugTypes: ["C", "F"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "HUF", name: "Forint", symbol: "Ft" },
    time_zones: ["Europe/Budapest"],
    emergency: { general: "112", police: "107", ambulance: "104", fire: "105" },
    languages: ["Hungarian"],
    driving_side: "right",
    payment_norms: [
      "The currency is the forint; euros are accepted in Budapest and some other major cities where a sign is posted, though rates may not be very competitive (Government of Canada).",
      "Budapest taxis can be paid with cash, physical bankcards and digital bankcards (BKK).",
      "Keep cards in sight when paying in shops and restaurants (UK FCDO)."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      WASHINGTON_MFA_GOV_HU_EN_ABOUT_HUNGARY,
      TRAVEL_GC_CA_DESTINATIONS_HUNGARY,
      BKK_HU_EN_TRAVEL_INFORMATION_TAXI_SERVICES,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_HUNGARY_SAFETY_AND_SECURITY,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_HUNGARY_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "TR",
    name: "Türkiye",
    aliases: ["Turkey", "Turkiye"],
    ...electricity({
      plugTypes: ["C", "F"],
      voltageRaw: ["220 V"],
      nominalV: [220],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "TRY", name: "Turkish Lira", symbol: "₺" },
    time_zones: ["Europe/Istanbul"],
    emergency: { general: "112", police: "112", ambulance: "112", fire: "112" },
    languages: ["Turkish"],
    driving_side: "right",
    payment_norms: [
      "The currency is the Turkish lira; Canada's advice says many small vendors, taxi drivers and rural businesses prefer cash payments.",
      "Canada advises changing money at reputable banks or official exchange offices.",
      "FCDO warns that banks and money exchanges may not accept 50 or 100 US dollar bills because of a reported surge in counterfeit notes of those denominations."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      MEVZUAT_GOV_TR_MEVZUATMETIN_1_5_2709,
      MEVZUAT_GOV_TR_MEVZUATMETIN_1_5_2918,
      TRAVEL_GC_CA_DESTINATIONS_TURKEY,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_TURKEY_SAFETY_AND_SECURITY,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_TURKEY_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "AZ",
    name: "Azerbaijan",
    aliases: [],
    ...electricity({
      plugTypes: ["C", "F"],
      voltageRaw: ["220 V"],
      nominalV: [220],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "AZN", name: "Azerbaijan Manat", symbol: "₼" },
    time_zones: ["Asia/Baku"],
    emergency: { general: "112", police: "102", ambulance: "103", fire: "101" },
    languages: ["Azerbaijani", "Russian", "English"],
    payment_norms: [
      "Card payments are widely accepted in shops and restaurants in cities and popular tourist areas, although cash is often preferred in rural areas.",
      "ATMs accepting Visa and Mastercard are widely available in major towns and cities; currency can be exchanged at the airport, licensed exchange offices, banks and some shopping malls.",
      "Tips are welcomed for good service: around 5-10% is generally appreciated, but check first whether a service charge is already on the bill.",
      "Canada notes that outside major businesses credit cards may not always be accepted."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      AZERBAIJAN_TRAVEL_PRACTICAL_INFORMATION,
      JLC_GOV_AZ_STORAGE_PAGES_1485_CONSTITUTION_OF_THE_REPUBLIC_OF_AZERBAIJAN,
      TRAVEL_GC_CA_DESTINATIONS_AZERBAIJAN,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_AZERBAIJAN_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "JP",
    name: "Japan",
    aliases: [],
    ...electricity({
      plugTypes: ["A", "B"],
      voltageRaw: ["100 V"],
      nominalV: [100],
      frequencyRaw: ["50 Hz, 60 Hz"],
      hz: [50, 60]
    }),
    currency: { code: "JPY", name: "Yen", symbol: "¥" },
    time_zones: ["Asia/Tokyo"],
    emergency: { general: "110", police: "110", ambulance: "119", fire: "119" },
    languages: ["Japanese"],
    driving_side: "left",
    payment_norms: [
      "Most stores and restaurants accept credit cards such as Visa and Mastercard, but Japan is still a cash culture and small stores and guest houses may only accept cash; JNTO recommends having yen cash ready before arrival.",
      "JNTO says ATMs can be found everywhere; FCDO warns you may have difficulty using cards issued outside Japan and Canada says many ATMs do not accept foreign debit cards, and FCDO names post offices, 7-Eleven stores and JP Post Bank as having ATMs that accept some foreign cards.",
      "There is no tipping culture: in restaurants, hotels, taxis and other services you pay only the amount on the bill.",
      "Credit cards can generally be used in major-city taxis, but cash may be the only option in countryside cabs; taxi drivers do not expect or accept tips."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      JAPAN_TRAVEL_EN_FAQ,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_JAPAN_SAFETY_AND_SECURITY,
      JAPAN_TRAVEL_EN_PLAN_GETTING_AROUND_TAXIS,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_JAPAN_ENTRY_REQUIREMENTS,
      TRAVEL_GC_CA_DESTINATIONS_JAPAN,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_JAPAN_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "CN",
    name: "China",
    aliases: [],
    ...electricity({
      plugTypes: ["A", "C", "I"],
      voltageRaw: ["220 V"],
      nominalV: [220],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "CNY", name: "Yuan Renminbi", symbol: "CN¥" },
    time_zones: ["Asia/Shanghai", "Asia/Urumqi"],
    emergency: { general: "110", police: "110", ambulance: "120", fire: "119" },
    languages: ["Mandarin Chinese"],
    driving_side: "right",
    payment_norms: [
      "Cashless payment through smartphone apps such as WeChat or Alipay is almost universal; outside major cities credit cards are not always accepted and ATMs are limited.",
      "Major Chinese platforms allow foreign travellers to link an international credit card and pay by scanning QR codes in shops, restaurants, taxis and on public transport; cash is now used less frequently in large cities.",
      "It is illegal to use foreign currency for everyday transactions; exchange foreign currency at officially approved facilities only.",
      "International credit cards are accepted in many hotels and larger establishments but not universally; ATMs that accept foreign cards are widely available in major cities but may be limited in remote areas."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      EN_MOE_GOV_CN_DOCUMENTS_LAWS_POLICIES_201506_T20150626_191388,
      ENGLISH_BEIJING_GOV_CN_LIVINGINBEIJING_TRANSPORTATION_202005_T20_519BFF,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_CHINA_SAFETY_AND_SECURITY,
      TRAVEL_GC_CA_DESTINATIONS_CHINA,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_CHINA_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "AR",
    name: "Argentina",
    aliases: [],
    ...electricity({
      plugTypes: ["C", "I"],
      voltageRaw: ["220 V"],
      nominalV: [220],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "ARS", name: "Argentine Peso", symbol: "$" },
    time_zones: [
      "America/Argentina/Buenos_Aires",
      "America/Argentina/Cordoba",
      "America/Argentina/Salta",
      "America/Argentina/Jujuy",
      "America/Argentina/Tucuman",
      "America/Argentina/Catamarca",
      "America/Argentina/La_Rioja",
      "America/Argentina/San_Juan",
      "America/Argentina/Mendoza",
      "America/Argentina/San_Luis",
      "America/Argentina/Rio_Gallegos",
      "America/Argentina/Ushuaia"
    ],
    emergency: { general: "911", police: "911", ambulance: "107", fire: "100" },
    languages: ["Spanish"],
    driving_side: "right",
    payment_norms: [
      "Foreign credit and debit cards are accepted in main cities; you may be asked for photo ID (driving license or a photocopy of your passport) when paying by card.",
      "Cash withdrawals from foreign bank accounts at ATMs are subject to low limits per withdrawal and per day, and substantial service charges may apply.",
      "Tipping in bars and restaurants is not obligatory by law but customary: usually 10% of the bill, left in cash on the table or handed to the waiter, added to a card payment, or sent by transfer.",
      "Taxis run on meters with fares exclusively in Argentine pesos; Canada advises paying with exact change because some drivers swap counterfeit bills for good ones."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      ARGENTINA_GOB_AR_PAIS,
      ARGENTINA_GOB_AR_NORMATIVA_NACIONAL_818_TEXTO,
      TURISMO_BUENOSAIRES_GOB_AR_EN_ARTICLE_GETTING_AROUND,
      TRAVEL_GC_CA_DESTINATIONS_ARGENTINA,
      ARGENTINA_TRAVEL_NOVEDADES_CUANTA_PROPINA_HAY_QUE_DEJAR_EN_UN_BA_A71E9F,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_ARGENTINA_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "AU",
    name: "Australia",
    aliases: [],
    ...electricity({
      plugTypes: ["I"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "AUD", name: "Australian Dollar", symbol: "A$" },
    time_zones: [
      "Australia/Lord_Howe",
      "Antarctica/Macquarie",
      "Australia/Hobart",
      "Australia/Melbourne",
      "Australia/Sydney",
      "Australia/Broken_Hill",
      "Australia/Brisbane",
      "Australia/Lindeman",
      "Australia/Adelaide",
      "Australia/Darwin",
      "Australia/Perth",
      "Australia/Eucla"
    ],
    emergency: { general: "000", police: "000", ambulance: "000", fire: "000" },
    languages: ["English"],
    driving_side: "left",
    payment_norms: [
      "Credit cards are widely accepted and Cirrus-compatible ATMs are widespread, although merchants may add a card surcharge in some places, so carrying a little cash alongside several cards is suggested.",
      "Hotels and restaurants do not add service charges to bills; tipping is optional and not expected in most venues, though about 10 percent is common for waiters in upmarket restaurants."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      AUSTRALIA_COM_EN_MY_FACTS_AND_PLANNING_ABOUT_AUSTRALIA_KEY_FACTS_EEF6D4,
      TRAVEL_GC_CA_DESTINATIONS_AUSTRALIA,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_AUSTRALIA_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "SG",
    name: "Singapore",
    aliases: [],
    ...electricity({
      plugTypes: ["C", "G", "M"],
      voltageRaw: ["230 V"],
      nominalV: [230],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "SGD", name: "Singapore Dollar", symbol: "$" },
    time_zones: ["Asia/Singapore"],
    emergency: { general: "999", police: "999", ambulance: "995", fire: "995" },
    languages: ["English", "Mandarin", "Malay", "Tamil"],
    driving_side: "left",
    payment_norms: [
      "Contactless ('tap and go') payment is widely available: credit cards, Apple Pay, Samsung Pay and other options.",
      "Tipping is not customary, but visitors are encouraged to tip for good service.",
      "Public transport can be paid with contactless bank cards, mobile wallets, EZ-Link cards, cash, or a Singapore Tourist Pass."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      MCCY_GOV_SG_ABOUT_US_NEWS_AND_RESOURCES_PROMOTING_THE_USE_AND_AP_94F197,
      VISITSINGAPORE_COM_TRAVEL_TIPS_ESSENTIAL_TRAVEL_INFORMATION,
      TRAVEL_GC_CA_DESTINATIONS_SINGAPORE,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_SINGAPORE_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "MY",
    name: "Malaysia",
    aliases: [],
    ...electricity({
      plugTypes: ["A", "C", "G", "M"],
      voltageRaw: ["240 V"],
      nominalV: [240],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "MYR", name: "Malaysian Ringgit", symbol: "RM" },
    time_zones: ["Asia/Kuala_Lumpur", "Asia/Kuching"],
    emergency: { general: "999", police: "999", ambulance: "999", fire: "994" },
    languages: ["Malay", "English", "Mandarin", "Tamil"],
    driving_side: "left",
    payment_norms: [
      "Carry some Malaysian ringgit cash for initial expenses such as transport or food; ATMs are widely available in cities.",
      "Some major hotels do not accept credit cards; ATMs are readily available across the country."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      MALAYSIA_GOV_MY_EN_GOVERNMENT_LEARN_ABOUT_MALAYSIA_OFFICIAL_LANGUAGE,
      RAI_MALAYSIA_GOV_MY_ENTER,
      TRAVEL_GC_CA_DESTINATIONS_MALAYSIA,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_MALAYSIA_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "TH",
    name: "Thailand",
    aliases: [],
    ...electricity({
      plugTypes: ["A", "B", "C", "F", "O"],
      voltageRaw: ["220 V"],
      nominalV: [220],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "THB", name: "Baht", symbol: "฿" },
    time_zones: ["Asia/Bangkok"],
    emergency: {
      general: "191",
      police: "191",
      ambulance: "1669",
      fire: "199"
    },
    languages: ["Thai", "English"],
    driving_side: "left",
    payment_norms: [
      "ATMs are available throughout Thailand and most accept cards from the major international networks (Plus, Cirrus).",
      "Visa, MasterCard, JCB, American Express and UnionPay cards are widely accepted at most hotels, restaurants and upscale merchants.",
      "It is customary to tip hotel personnel who give personal service, and a 10% tip is appreciated in restaurants, particularly where service charge is not included."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      IMAGE_MFA_GO_TH_0_GH2PYNUJXI_MIGRATE_DIRECTORY_RELATION_20190726_D5068B,
      TRAVEL_GC_CA_DESTINATIONS_THAILAND,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_THAILAND_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  },
  {
    code: "ID",
    name: "Indonesia",
    aliases: [],
    ...electricity({
      plugTypes: ["C", "F"],
      voltageRaw: ["220 V 110 V"],
      nominalV: [110, 220],
      frequencyRaw: ["50 Hz"],
      hz: [50]
    }),
    currency: { code: "IDR", name: "Rupiah", symbol: "Rp" },
    time_zones: [
      "Asia/Jakarta",
      "Asia/Pontianak",
      "Asia/Makassar",
      "Asia/Jayapura"
    ],
    emergency: { general: "112", police: "110", ambulance: "118", fire: "113" },
    languages: ["Indonesian", "Javanese", "Sundanese", "English"],
    driving_side: "left",
    payment_norms: [
      "Visa and Mastercard are the most widely accepted cards, mainly in major cities and tourist hotspots such as Jakarta and Bali; carrying enough rupiah is highly advisable, especially in smaller towns and remote areas.",
      "ATMs on Plus, Cirrus or Alto networks are common in major cities and tourist destinations; machines dispense IDR 50,000 or 100,000 notes, which can be hard to split in rural areas.",
      "By law all transactions are required to be in rupiah; keep some small change for local markets and remote areas.",
      "Canada's travel advice says credit cards are not widely accepted outside large urban centres and tourist areas, so carry cash in remote areas."
    ],
    sources: [
      IEC_WORLD_PLUGS,
      ISO_4217_LIST_ONE,
      UNICODE_CLDR_EN_CURRENCIES,
      IANA_TZDB_ZONE_TAB,
      INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_BAHASA,
      TRAVEL_GC_CA_DESTINATIONS_INDONESIA,
      INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_PAYMENT_SYSTEM,
      INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_CURRENCY,
      INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_STAYING_SAFE_IN_INDONESIA,
      GOV_UK_FOREIGN_TRAVEL_ADVICE_INDONESIA_GETTING_HELP
    ],
    verified_at: VERIFIED_ON,
    review_by: ANNUAL_REVIEW_BY
  }
]
