import type { Source } from "@/lib/companion/provenance"

/**
 * Official sources reused across companion records. Each one was read on the
 * `verified_at` day of the records that cite it.
 */

export const IEC_WORLD_PLUGS: Source = {
  url: "https://www.iec.ch/world-plugs",
  publisher: "International Electrotechnical Commission (IEC)",
  licence: "© IEC. Facts cited with attribution; page text not reproduced."
}

export const ECB_EURO_AREA: Source = {
  url: "https://www.ecb.europa.eu/euro/intro/html/map.en.html",
  publisher: "European Central Bank",
  licence:
    "© European Central Bank. Reuse permitted with the source acknowledged."
}

export const IANA_TZDB_ZONE1970: Source = {
  url: "https://data.iana.org/time-zones/tzdb/zone1970.tab",
  publisher: "Internet Assigned Numbers Authority (IANA)",
  licence: "Public domain (tz database)"
}

export const BELGIUM_112: Source = {
  url: "https://112.be/en",
  publisher: "Federal Public Service Home Affairs, Belgium (112.be)",
  licence: "© FPS Home Affairs. Facts cited with attribution."
}

export const FCDO_BELGIUM_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/belgium/getting-help",
  publisher: "Foreign, Commonwealth & Development Office (UK)",
  licence: "Open Government Licence v3.0"
}

export const FCDO_BELGIUM_SAFETY: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/belgium/safety-and-security",
  publisher: "Foreign, Commonwealth & Development Office (UK)",
  licence: "Open Government Licence v3.0"
}

export const SPA_GP_HOME: Source = {
  url: "https://www.spagrandprix.com/en",
  publisher: "Spa Grand Prix (Belgian Grand Prix organiser)",
  licence: "© Spa Grand Prix. Facts cited with attribution."
}

export const SPA_GP_FAQS: Source = {
  url: "https://www.spagrandprix.com/en/faqs",
  publisher: "Spa Grand Prix (Belgian Grand Prix organiser)",
  licence: "© Spa Grand Prix. Facts cited with attribution."
}

export const KMI_STAVELOT_CLIMATE: Source = {
  url: "https://www.meteo.be/resources/climatology/climateCity/pdf/climate_INS63073_9120_nl.pdf",
  publisher: "Royal Meteorological Institute of Belgium (KMI/IRM)",
  licence:
    "© KMI/IRM. Source must be credited; the data may not be used to provide meteorological or climatological services."
}

/** Country practicalities: ISO, CLDR and IANA standards, then per-country official pages. */

export const ISO_4217_LIST_ONE: Source = {
  url: "https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/lists/list-one.xml",
  publisher: "SIX Group, maintenance agency for ISO 4217 currency codes",
  licence: "© SIX Group. Currency codes and names cited with attribution."
}

export const UNICODE_CLDR_EN_CURRENCIES: Source = {
  url: "https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-numbers-full/main/en/currencies.json",
  publisher: "Unicode Consortium (CLDR)",
  licence: "Unicode License v3"
}

export const IANA_TZDB_ZONE_TAB: Source = {
  url: "https://data.iana.org/time-zones/tzdb/zone.tab",
  publisher: "Internet Assigned Numbers Authority (IANA)",
  licence: "Public domain (tz database)"
}

export const TAIPEI_DIPLOMATIE_BELGIUM_BE_EN_TRAVEL_BELGIUM_COUNTRY_FACTS: Source =
  {
    url: "https://taipei.diplomatie.belgium.be/en/travel-belgium/country-facts",
    publisher:
      "FPS Foreign Affairs, Foreign Trade and Development Cooperation (Belgium)",
    licence:
      "© 2026 FPS Foreign Affairs, Foreign Trade and Development Cooperation. Facts cited with attribution."
  }

export const GOV_UK_GOVERNMENT_NEWS_DRIVING_SAFELY_IN_BELGIUM_AND_ACROSS_EUROPE: Source =
  {
    url: "https://www.gov.uk/government/news/driving-safely-in-belgium-and-across-europe",
    publisher:
      "Foreign, Commonwealth & Development Office (UK Government), GOV.UK",
    licence: "Open Government Licence v3.0"
  }

export const VISIT_BRUSSELS_VISITORS_PLAN_YOUR_TRIP_PRACTICAL_INFO_MONEY_CURR_A7E8EA: Source =
  {
    url: "https://www.visit.brussels/en/visitors/plan-your-trip/practical-info/money-currency-and-change",
    publisher: "visit.brussels (Brussels regional tourism body)",
    licence: "© visit.brussels. Facts cited with attribution."
  }

export const VISIT_BRUSSELS_PLAN_YOUR_TRIP_PRACTICAL_INFO_GETTING_AROUND_TAXIS: Source =
  {
    url: "https://www.visit.brussels/en/visitors/plan-your-trip/practical-info/getting-around/taxis",
    publisher: "visit.brussels (Brussels regional tourism body)",
    licence: "© visit.brussels. Facts cited with attribution."
  }

export const VISITQATAR_COM_INTL_EN_PLAN_YOUR_TRIP_TRAVEL_TIPS: Source = {
  url: "https://visitqatar.com/intl-en/plan-your-trip/travel-tips",
  publisher: "Qatar Tourism (Visit Qatar)",
  licence:
    "© 2026 Qatar Tourism. All rights reserved (as stated on site). Facts cited with attribution."
}

export const TRAVEL_GC_CA_DESTINATIONS_QATAR: Source = {
  url: "https://travel.gc.ca/destinations/qatar",
  publisher: "Government of Canada (Global Affairs Canada), travel.gc.ca",
  licence: "© Government of Canada. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_QATAR_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/qatar/getting-help",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), GOV.UK",
  licence: "Open Government Licence v3.0"
}

export const BAHRAIN_COM_EN_ABOUT_BAHRAIN: Source = {
  url: "https://www.bahrain.com/en/about-bahrain",
  publisher: "Bahrain Tourism & Exhibitions Authority (bahrain.com)",
  licence:
    "© Bahrain Tourism & Exhibitions Authority. All rights reserved (as stated on site). Facts cited with attribution."
}

export const BAHRAIN_COM_EN_GET_AROUND_BAHRAIN: Source = {
  url: "https://www.bahrain.com/en/get-around-bahrain",
  publisher: "Bahrain Tourism & Exhibitions Authority (bahrain.com)",
  licence:
    "© Bahrain Tourism & Exhibitions Authority. All rights reserved (as stated on site). Facts cited with attribution."
}

export const BAHRAIN_COM_EN_CURRENCY_AND_PAYMENTS: Source = {
  url: "https://www.bahrain.com/en/currency-and-payments",
  publisher: "Bahrain Tourism & Exhibitions Authority (bahrain.com)",
  licence:
    "© Bahrain Tourism & Exhibitions Authority. All rights reserved (as stated on site). Facts cited with attribution."
}

export const BAHRAIN_COM_EN_FAQS: Source = {
  url: "https://www.bahrain.com/en/faqs",
  publisher: "Bahrain Tourism & Exhibitions Authority (bahrain.com)",
  licence:
    "© Bahrain Tourism & Exhibitions Authority. All rights reserved (as stated on site). Facts cited with attribution."
}

export const BAHRAIN_COM_EN_SAFETY_IN_BAHRAIN: Source = {
  url: "https://www.bahrain.com/en/safety-in-bahrain",
  publisher: "Bahrain Tourism & Exhibitions Authority (bahrain.com)",
  licence:
    "© Bahrain Tourism & Exhibitions Authority. All rights reserved (as stated on site). Facts cited with attribution."
}

export const BAHRAIN_COM_EN_TRAVEL_TO_BAHRAIN: Source = {
  url: "https://www.bahrain.com/en/travel-to-bahrain",
  publisher: "Bahrain Tourism & Exhibitions Authority (bahrain.com)",
  licence:
    "© Bahrain Tourism & Exhibitions Authority. All rights reserved (as stated on site). Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_BAHRAIN_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/bahrain/getting-help",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), GOV.UK",
  licence: "Open Government Licence v3.0"
}

export const MOFA_GOV_SA_EN_KSA_PAGES_DEFAULT: Source = {
  url: "https://www.mofa.gov.sa/en/ksa/Pages/default.aspx",
  publisher: "Ministry of Foreign Affairs, Kingdom of Saudi Arabia",
  licence:
    "© Ministry of Foreign Affairs, Kingdom of Saudi Arabia. Facts cited with attribution."
}

export const VISITSAUDI_COM_EN_STORIES_WOMEN_DRIVING_IN_SAUDI: Source = {
  url: "https://www.visitsaudi.com/en/stories/women-driving-in-saudi",
  publisher: "Saudi Tourism Authority (visitsaudi.com)",
  licence:
    "© Saudi Tourism Authority. Facts cited with attribution (site states copyright; no reuse licence read)."
}

export const VISITSAUDI_COM_EN_PLAN_YOUR_TRIP_TRAVEL_GUIDE: Source = {
  url: "https://www.visitsaudi.com/en/plan-your-trip/travel-guide",
  publisher: "Saudi Tourism Authority (visitsaudi.com)",
  licence:
    "© Saudi Tourism Authority. Facts cited with attribution (site states copyright; no reuse licence read)."
}

export const VISITSAUDI_COM_EN_STORIES_CURRENCIES_AND_PAYMENTS: Source = {
  url: "https://www.visitsaudi.com/en/stories/currencies-and-payments",
  publisher: "Saudi Tourism Authority (visitsaudi.com)",
  licence:
    "© Saudi Tourism Authority. Facts cited with attribution (site states copyright; no reuse licence read)."
}

export const VISITSAUDI_COM_EN_GETTING_AROUND: Source = {
  url: "https://www.visitsaudi.com/en/getting-around",
  publisher: "Saudi Tourism Authority (visitsaudi.com)",
  licence:
    "© Saudi Tourism Authority. Facts cited with attribution (site states copyright; no reuse licence read)."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_SAUDI_ARABIA_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/saudi-arabia/getting-help",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), GOV.UK",
  licence: "Open Government Licence v3.0"
}

export const TRAVEL_GC_CA_DESTINATIONS_SAUDI_ARABIA: Source = {
  url: "https://travel.gc.ca/destinations/saudi-arabia",
  publisher: "Government of Canada (Global Affairs Canada), travel.gc.ca",
  licence: "© Government of Canada. Facts cited with attribution."
}

export const VISITABUDHABI_AE_EN_PLAN_YOUR_TRIP_ESSENTIAL_INFO: Source = {
  url: "https://visitabudhabi.ae/en/plan-your-trip/essential-info",
  publisher: "Department of Culture and Tourism - Abu Dhabi (Visit Abu Dhabi)",
  licence:
    "Copyright © 2026 Abu Dhabi. All Rights Reserved (as stated on site). Facts cited with attribution."
}

export const U_AE_INFORMATION_AND_SERVICES_VISITING_AND_EXPLORING_THE_UAE_ARR_F41C6D: Source =
  {
    url: "https://u.ae/en/information-and-services/visiting-and-exploring-the-uae/Arrival-and-accommodation/how-to-get-to-the-uae",
    publisher: "The Official Platform of the UAE Government (u.ae)",
    licence:
      "© 2026 U.ae. All rights reserved (as stated on site). Facts cited with attribution."
  }

export const VISITABUDHABI_AE_EN_PLAN_YOUR_TRIP_ARTICLE_HUB_THINGS_TO_KNOW_BE_687B3D: Source =
  {
    url: "https://visitabudhabi.ae/en/plan-your-trip/article-hub/things-to-know-before-travelling-to-abudhabi",
    publisher:
      "Department of Culture and Tourism - Abu Dhabi (Visit Abu Dhabi)",
    licence:
      "Copyright © 2026 Abu Dhabi. All Rights Reserved (as stated on site). Facts cited with attribution."
  }

export const U_AE_INFORMATION_AND_SERVICES_JUSTICE_SAFETY_AND_THE_LAW_SAFETY__2F39F9: Source =
  {
    url: "https://u.ae/en/information-and-services/justice-safety-and-the-law/safety/handling-emergencies",
    publisher: "The Official Platform of the UAE Government (u.ae)",
    licence:
      "© 2026 U.ae. All rights reserved (as stated on site). Facts cited with attribution."
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_UNITED_ARAB_EMIRATES_GETTING_HELP: Source =
  {
    url: "https://www.gov.uk/foreign-travel-advice/united-arab-emirates/getting-help",
    publisher:
      "Foreign, Commonwealth & Development Office (UK Government), GOV.UK",
    licence: "Open Government Licence v3.0"
  }

export const LEGISLATION_GOV_UK_2011_1_SECTION_1: Source = {
  url: "https://www.legislation.gov.uk/mwa/2011/1/section/1",
  publisher:
    "legislation.gov.uk (The National Archives), Welsh Language (Wales) Measure 2011",
  licence: "Open Government Licence v3.0"
}

export const ONS_GOV_UK_LANGUAGE_BULLETINS_LANGUAGEENGLANDANDWALES_CENSUS2021: Source =
  {
    url: "https://www.ons.gov.uk/peoplepopulationandcommunity/culturalidentity/language/bulletins/languageenglandandwales/census2021",
    publisher: "Office for National Statistics",
    licence: "Open Government Licence v3.0"
  }

export const GOV_SCOT_POLICIES_LANGUAGES: Source = {
  url: "https://www.gov.scot/policies/languages/",
  publisher: "Scottish Government",
  licence: "© Crown copyright. Facts cited with attribution."
}

export const GOV_UK_GUIDANCE_THE_HIGHWAY_CODE_USING_THE_ROAD_159_TO_203: Source =
  {
    url: "https://www.gov.uk/guidance/the-highway-code/using-the-road-159-to-203",
    publisher: "Department for Transport / DVSA, The Highway Code, GOV.UK",
    licence: "Open Government Licence v3.0"
  }

export const TRAVEL_GC_CA_DESTINATIONS_UNITED_KINGDOM: Source = {
  url: "https://travel.gc.ca/destinations/united-kingdom",
  publisher: "Global Affairs Canada (Travel.gc.ca)",
  licence:
    "© Global Affairs Canada (Travel.gc.ca). Facts cited with attribution."
}

export const VISITBRITAIN_COM_GB_EN_PLAN_YOUR_TRIP_PRACTICAL_INFORMATION: Source =
  {
    url: "https://www.visitbritain.com/gb/en/plan-your-trip/practical-information",
    publisher: "VisitBritain",
    licence: "© VisitBritain. Facts cited with attribution."
  }

export const WHITEHOUSE_GOV_PRESIDENTIAL_ACTIONS_2025_03_DESIGNATING_ENGLISH__F6A945: Source =
  {
    url: "https://www.whitehouse.gov/presidential-actions/2025/03/designating-english-as-the-official-language-of-the-united-states/",
    publisher: "The White House (Executive Office of the President)",
    licence:
      "Official U.S. Government publication. Facts cited with attribution."
  }

export const CENSUS_GOV_NEWSROOM_PRESS_RELEASES_2023_LANGUAGE_AT_HOME_ACS_5_YEAR: Source =
  {
    url: "https://www.census.gov/newsroom/press-releases/2023/language-at-home-acs-5-year.html",
    publisher: "U.S. Census Bureau",
    licence:
      "Official U.S. Government publication. Facts cited with attribution."
  }

export const IRELAND_IE_DFA_OVERSEAS_TRAVEL_ADVICE_UNITED_STATES_OF_AMERICA: Source =
  {
    url: "https://www.ireland.ie/en/dfa/overseas-travel/advice/united-states-of-america/",
    publisher:
      "Department of Foreign Affairs, Government of Ireland (Ireland.ie)",
    licence: "© Government of Ireland. Facts cited with attribution."
  }

export const VISITTHEUSA_COM_TRAVEL_TRADE_FAQ: Source = {
  url: "https://www.visittheusa.com/travel-trade/faq/",
  publisher: "Brand USA (Visit The USA)",
  licence: "© Brand USA. Facts cited with attribution."
}

export const TRAVEL_GC_CA_DESTINATIONS_UNITED_STATES: Source = {
  url: "https://travel.gc.ca/destinations/united-states",
  publisher: "Global Affairs Canada (Travel.gc.ca)",
  licence:
    "© Global Affairs Canada (Travel.gc.ca). Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_USA_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/usa/getting-help",
  publisher: "Foreign, Commonwealth & Development Office (FCDO), GOV.UK",
  licence: "Open Government Licence v3.0"
}

export const WWW150_STATCAN_GC_CA_N1_DAILY_QUOTIDIEN_220817_DQ220817A_ENG: Source =
  {
    url: "https://www150.statcan.gc.ca/n1/daily-quotidien/220817/dq220817a-eng.htm",
    publisher: "Statistics Canada",
    licence: "© Statistics Canada. Facts cited with attribution."
  }

export const TRAVEL_DESTINATIONCANADA_COM_EN_US_COMING_TO_CANADA: Source = {
  url: "https://travel.destinationcanada.com/en-us/coming-to-canada",
  publisher: "Destination Canada",
  licence: "© Destination Canada. Facts cited with attribution."
}

export const CANADA_CA_IMMIGRATION_REFUGEES_CITIZENSHIP_SERVICES_SETTLE_CANAD_8EE4A5: Source =
  {
    url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/settle-canada/driving.html",
    publisher: "Immigration, Refugees and Citizenship Canada (Canada.ca)",
    licence:
      "© His Majesty the King in Right of Canada. Facts cited with attribution."
  }

export const IRELAND_IE_DFA_OVERSEAS_TRAVEL_ADVICE_CANADA: Source = {
  url: "https://www.ireland.ie/en/dfa/overseas-travel/advice/canada/",
  publisher:
    "Department of Foreign Affairs, Government of Ireland (Ireland.ie)",
  licence: "© Government of Ireland. Facts cited with attribution."
}

export const CANADA_CA_IMMIGRATION_REFUGEES_CITIZENSHIP_SERVICES_SETTLE_CANADA_MONEY: Source =
  {
    url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/settle-canada/money.html",
    publisher: "Immigration, Refugees and Citizenship Canada (Canada.ca)",
    licence:
      "© His Majesty the King in Right of Canada. Facts cited with attribution."
  }

export const CANADA_CA_IMMIGRATION_REFUGEES_CITIZENSHIP_SERVICES_SETTLE_CANAD_0237F0: Source =
  {
    url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/settle-canada/transportation.html",
    publisher: "Immigration, Refugees and Citizenship Canada (Canada.ca)",
    licence:
      "© His Majesty the King in Right of Canada. Facts cited with attribution."
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_CANADA_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/canada/getting-help",
  publisher: "Foreign, Commonwealth & Development Office (FCDO), GOV.UK",
  licence: "Open Government Licence v3.0"
}

export const VISITMEXICO_COM_EN_PAGINA_PREGUNTAS_FRECUENTES: Source = {
  url: "https://visitmexico.com/en/pagina/preguntas-frecuentes",
  publisher: "Secretaría de Turismo de México (VisitMexico)",
  licence:
    "© Secretaría de Turismo de México (VisitMexico). Facts cited with attribution."
}

export const DOF_GOB_MX_NOTA_DETALLE_POPUP: Source = {
  url: "https://dof.gob.mx/nota_detalle_popup.php?codigo=5278684",
  publisher:
    "Diario Oficial de la Federación (Gobierno de México), Reglamento de Tránsito en Carreteras y Puentes de Jurisdicción Federal",
  licence:
    "© Diario Oficial de la Federación (Gobierno de México), Reglamento de Tránsito en Carreteras y Puentes de Jurisdicción Federal. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_MEXICO_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/mexico/getting-help",
  publisher: "Foreign, Commonwealth & Development Office (FCDO), GOV.UK",
  licence: "Open Government Licence v3.0"
}

export const TRAVEL_GC_CA_DESTINATIONS_MEXICO: Source = {
  url: "https://travel.gc.ca/destinations/mexico",
  publisher: "Global Affairs Canada (Travel.gc.ca)",
  licence:
    "© Global Affairs Canada (Travel.gc.ca). Facts cited with attribution."
}

export const PLANALTO_GOV_BR_CCIVIL_03_CONSTITUICAO_CONSTITUICAO: Source = {
  url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
  publisher:
    "Presidência da República do Brasil (Palácio do Planalto), Constituição Federal de 1988",
  licence:
    "© Presidência da República do Brasil (Palácio do Planalto), Constituição Federal de 1988. Facts cited with attribution."
}

export const PLANALTO_GOV_BR_CCIVIL_03_LEIS_L9503COMPILADO: Source = {
  url: "https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm",
  publisher:
    "Presidência da República do Brasil (Palácio do Planalto), Código de Trânsito Brasileiro (Lei 9.503/1997)",
  licence:
    "© Presidência da República do Brasil (Palácio do Planalto), Código de Trânsito Brasileiro (Lei 9.503/1997). Facts cited with attribution."
}

export const TRAVEL_GC_CA_DESTINATIONS_BRAZIL: Source = {
  url: "https://travel.gc.ca/destinations/brazil",
  publisher: "Global Affairs Canada (Travel.gc.ca)",
  licence:
    "© Global Affairs Canada (Travel.gc.ca). Facts cited with attribution."
}

export const PROCON_SP_GOV_BR_UPLOADS_2022_07_CONSUMIDORTURISTAINGLESJULHO_BR_CCC667: Source =
  {
    url: "https://www.procon.sp.gov.br/wp-content/uploads/2022/07/consumidorturistainglesjulho-brasao-2022.pdf",
    publisher:
      "Procon-SP and Secretaria de Turismo, Governo do Estado de São Paulo",
    licence:
      "© Procon-SP and Secretaria de Turismo, Governo do Estado de São Paulo. Facts cited with attribution."
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_BRAZIL_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/brazil/getting-help",
  publisher: "Foreign, Commonwealth & Development Office (FCDO), GOV.UK",
  licence: "Open Government Licence v3.0"
}

export const IRELAND_IE_DFA_OVERSEAS_TRAVEL_ADVICE_BRAZIL: Source = {
  url: "https://www.ireland.ie/en/dfa/overseas-travel/advice/brazil/",
  publisher:
    "Department of Foreign Affairs, Government of Ireland (Ireland.ie)",
  licence: "© Government of Ireland. Facts cited with attribution."
}

export const LAMONCLOA_GOB_ES_EN_ESPANA_PAGINAS_CONSTITUTION: Source = {
  url: "https://www.lamoncloa.gob.es/lang/en/espana/Paginas/constitution.aspx",
  publisher:
    "Gobierno de España, La Moncloa (Presidency of the Government of Spain)",
  licence:
    "© Gobierno de España, La Moncloa (Presidency of the Government of Spain). Facts cited with attribution."
}

export const SPAIN_INFO_EN_TRAVEL_TIPS_DRIVING_REGULATIONS: Source = {
  url: "https://www.spain.info/en/travel-tips/driving-regulations/",
  publisher: "Spain.info (Spain's official tourism website, Turespaña)",
  licence:
    "© Spain.info. All rights reserved per site footer; facts cited with attribution."
}

export const SPAIN_INFO_EN_TRAVEL_TIPS_COINS_BANKNOTES: Source = {
  url: "https://www.spain.info/en/travel-tips/coins-banknotes/",
  publisher: "Spain.info (Spain's official tourism website, Turespaña)",
  licence:
    "© Spain.info. All rights reserved per site footer; facts cited with attribution."
}

export const SPAIN_INFO_EN_ABOUT_SPAIN: Source = {
  url: "https://www.spain.info/en/about-spain/",
  publisher: "Spain.info (Spain's official tourism website, Turespaña)",
  licence:
    "© Spain.info. All rights reserved per site footer; facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_SPAIN_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/spain/getting-help",
  publisher: "Foreign, Commonwealth & Development Office (FCDO), UK Government",
  licence: "Open Government Licence v3.0"
}

export const CULTURE_GOUV_FR_THEMATIQUES_LANGUE_FRANCAISE_ET_LANGUES_DE_FRANC_396426: Source =
  {
    url: "https://www.culture.gouv.fr/thematiques/langue-francaise-et-langues-de-france/la-langue-francaise-un-bien-commun",
    publisher: "Ministère de la Culture (France)",
    licence:
      "© Ministère de la Culture (France). Facts cited with attribution."
  }

export const ONISR_SECURITE_ROUTIERE_GOUV_FR_EN_NODE_497: Source = {
  url: "https://www.onisr.securite-routiere.gouv.fr/en/node/497",
  publisher:
    "ONISR - Observatoire national interministériel de la sécurité routière (French Government)",
  licence:
    "© ONISR. All rights reserved per site footer; facts cited with attribution."
}

export const FRANCE_FR_EN_ARTICLE_MONEY_FRANCE: Source = {
  url: "https://www.france.fr/en/article/money-france/",
  publisher: "Atout France (France.fr, France's official tourism site)",
  licence:
    "© 2024 France.fr. All rights reserved per site footer; facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_FRANCE_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/france/getting-help",
  publisher: "Foreign, Commonwealth & Development Office (FCDO), UK Government",
  licence: "Open Government Licence v3.0"
}

export const EMBASSY_TO_UK_GOUV_MC_EN_DESTINATION_MONACO: Source = {
  url: "https://embassy-to-uk.gouv.mc/en/destination-monaco",
  publisher:
    "Government of the Principality of Monaco (Embassy of Monaco to the United Kingdom)",
  licence:
    "© Government of the Principality of Monaco (Embassy of Monaco to the United Kingdom). Facts cited with attribution."
}

export const MEDIA_TRADE_VISITMONACO_COM_EDITORIAL_RESOURCES_DESTINATION_GENE_B9EBCD: Source =
  {
    url: "https://media-trade.visitmonaco.com/en/editorial-resources/destination/general-information-on-the-destination/factsheet-on-the-principality-of-monaco",
    publisher:
      "VisitMonaco (Monaco Government Tourist and Convention Authority)",
    licence:
      "© VisitMonaco (Monaco Government Tourist and Convention Authority). Facts cited with attribution."
  }

export const VISITMONACO_COM_EN_PLAN_YOUR_STAY_PRACTICAL_INFORMATION_EMERGENC_E3D576: Source =
  {
    url: "https://www.visitmonaco.com/en/plan-your-stay/practical-information/emergency-numbers",
    publisher:
      "VisitMonaco (Monaco Government Tourist and Convention Authority)",
    licence:
      "© VisitMonaco (Monaco Government Tourist and Convention Authority). Facts cited with attribution."
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_MONACO_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/monaco/getting-help",
  publisher: "Foreign, Commonwealth & Development Office (FCDO), UK Government",
  licence: "Open Government Licence v3.0"
}

export const TRIBUNALCONSTITUCIONAL_PT_TC_CRP: Source = {
  url: "https://www.tribunalconstitucional.pt/tc/crp.html",
  publisher:
    "Tribunal Constitucional (Portugal), Constituição da República Portuguesa",
  licence:
    "© Tribunal Constitucional (Portugal), Constituição da República Portuguesa. Facts cited with attribution."
}

export const EMEL_PT_FOTOS_LEGISLACAO_CODIGO_DA_ESTRADA_148921037459D3BCAA45E9E: Source =
  {
    url: "https://www.emel.pt/fotos/legislacao/codigo_da_estrada_148921037459d3bcaa45e9e.pdf",
    publisher:
      "EMEL - Empresa Municipal de Mobilidade e Estacionamento de Lisboa (hosting Código da Estrada, Decreto-Lei n.º 114/94, updated version)",
    licence:
      "© EMEL - Empresa Municipal de Mobilidade e Estacionamento de Lisboa (hosting Código da Estrada, Decreto-Lei n.º 114/94, updated version). Facts cited with attribution."
  }

export const VISITPORTUGAL_COM_EN_SOBRE_PORTUGAL_INFO_UTIL: Source = {
  url: "https://www.visitportugal.com/en/sobre-portugal/info-util",
  publisher:
    "Turismo de Portugal (Visit Portugal, Portugal's official tourism website)",
  licence: "© Turismo de Portugal. Facts cited with attribution.",
  fetched_at: "2025-12-29"
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_PORTUGAL_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/portugal/getting-help",
  publisher: "Foreign, Commonwealth & Development Office (FCDO), UK Government",
  licence: "Open Government Licence v3.0"
}

export const NORMATTIVA_IT_URI_RES_N2LS: Source = {
  url: "https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:1999-12-15;482",
  publisher:
    "Presidenza del Consiglio dei Ministri (Normattiva), Legge 15 dicembre 1999, n. 482",
  licence:
    "© Presidenza del Consiglio dei Ministri (Normattiva), Legge 15 dicembre 1999, n. 482. Facts cited with attribution."
}

export const ITALIA_IT_EN_ITALY_THINGS_TO_DO_TUTTO_QUELLO_CHE_CE_DA_SAPERE_PE_A0C508: Source =
  {
    url: "https://www.italia.it/en/italy/things-to-do/tutto-quello-che-ce-da-sapere-per-guidare-in-italia-regole-stradali-consigli-e-informazioni-utili",
    publisher: "ENIT S.p.A. (Italia.it, Italy's official tourism portal)",
    licence: "© ENIT S.p.A. Facts cited with attribution."
  }

export const ITALIA_IT_EN_ITALY_PRACTICAL_INFORMATION_MONEY_PAYMENTS_AND_TIPP_8A7913: Source =
  {
    url: "https://www.italia.it/en/italy/practical-information/money-payments-and-tipping-in-italy",
    publisher: "ENIT S.p.A. (Italia.it, Italy's official tourism portal)",
    licence: "© ENIT S.p.A. Facts cited with attribution."
  }

export const ITALIA_IT_EN_ITALY_PRACTICAL_INFORMATION_EMERGENCY_AND_ASSISTANCE: Source =
  {
    url: "https://www.italia.it/en/italy/practical-information/emergency-and-assistance",
    publisher: "ENIT S.p.A. (Italia.it, Italy's official tourism portal)",
    licence: "© ENIT S.p.A. Facts cited with attribution."
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_ITALY_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/italy/getting-help",
  publisher: "Foreign, Commonwealth & Development Office (FCDO), UK Government",
  licence: "Open Government Licence v3.0"
}

export const GERMANY_TRAVEL_EN_INFORMATION_ON_GERMANY: Source = {
  url: "https://www.germany.travel/en/information-on-germany.html",
  publisher: "Germany Travel (German National Tourist Board)",
  licence:
    "© Germany Travel (German National Tourist Board). Facts cited with attribution."
}

export const BUNDESREGIERUNG_DE_BREG_EN_FEDERAL_GOVERNMENT_GERMANY_820098: Source =
  {
    url: "https://www.bundesregierung.de/breg-en/federal-government/germany-820098",
    publisher: "Federal Government of Germany (Bundesregierung)",
    licence:
      "© Federal Government of Germany (Bundesregierung). Facts cited with attribution."
  }

export const GOV_UK_GOVERNMENT_NEWS_DRIVING_SAFELY_IN_GERMANY_2: Source = {
  url: "https://www.gov.uk/government/news/driving-safely-in-germany-2",
  publisher:
    "Foreign, Commonwealth & Development Office (UK), British Embassy Berlin",
  licence: "Open Government Licence v3.0"
}

export const GERMANY_TRAVEL_REDAKTION_TRADE_RELAUNCH_NEWS_SERVICES_GNTO_GERMA_9E82A2: Source =
  {
    url: "https://www.germany.travel/media/redaktion/trade_relaunch/news_services/GNTO_Germany_Resource_Guide_2024.pdf",
    publisher:
      "German National Tourist Board (GNTB), Destination Germany resource guide (PDF dated Dec 2024)",
    licence: "© German National Tourist Board. Facts cited with attribution."
  }

export const DEUTSCHLAND_DE_EN_TOPIC_LIFE_USEFUL_INFORMATION_FOR_TRAVELLERS_I_7E9FF6: Source =
  {
    url: "https://www.deutschland.de/en/topic/life/useful-information-for-travellers-in-germany-getting-around-in-germany",
    publisher:
      "deutschland.de (official Germany portal), article dated 07.10.2025",
    licence:
      "© deutschland.de (official Germany portal), article dated 07.10.2025. Facts cited with attribution."
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_GERMANY_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/germany/getting-help",
  publisher: "UK Foreign, Commonwealth & Development Office (GOV.UK)",
  licence: "Open Government Licence v3.0"
}

export const TRAVEL_GC_CA_DESTINATIONS_GERMANY: Source = {
  url: "https://travel.gc.ca/destinations/germany",
  publisher: "Government of Canada (Global Affairs Canada), travel.gc.ca",
  licence:
    "© Government of Canada. Facts cited with attribution. (Canada.ca terms page could not be fetched.)"
}

export const HOLLAND_COM_TOURISM_TRAVEL_TIPS_BEFORE_YOU_GO_FREQUENTLY_ASKED_QUESTIONS: Source =
  {
    url: "https://www.holland.com/global/tourism/travel-tips/before-you-go/frequently-asked-questions",
    publisher:
      "Holland.com, managed by the Netherlands Board of Tourism & Conventions",
    licence:
      "© Netherlands Board of Tourism & Conventions (Holland.com). Facts cited with attribution. (Terms of use page not read.)"
  }

export const IAMSTERDAM_COM_EN_TRAVEL_STAY_VISITOR_INFORMATION_COMMUNICATION__F78E5E: Source =
  {
    url: "https://iamsterdam.com/en/travel-stay/visitor-information/communication-and-money",
    publisher:
      "I amsterdam (Amsterdam & Partners, city marketing organisation)",
    licence: "© 2025 I amsterdam. Facts cited with attribution."
  }

export const GOVERNMENT_NL_02_09_PARTICIPATING_IN_DUTCH_TRAFFIC_PARTICIPATING_05450E: Source =
  {
    url: "https://www.government.nl/site/binaries/site-content/collections/documents/2024/02/09/participating-in-dutch-traffic/participating-in-dutch-traffic.pdf",
    publisher:
      "Government of the Netherlands (government.nl), 'Participating in Dutch Traffic' brochure (PDF, 2024)",
    licence:
      "© Government of the Netherlands (government.nl), 'Participating in Dutch Traffic' brochure (PDF, 2024). Facts cited with attribution."
  }

export const HOLLAND_COM_TOURISM_GETTING_AROUND_INFORMATION_TIPPING_AND_CASH: Source =
  {
    url: "https://www.holland.com/global/tourism/getting-around/information/tipping-and-cash",
    publisher:
      "Holland.com, managed by the Netherlands Board of Tourism & Conventions",
    licence:
      "© Netherlands Board of Tourism & Conventions (Holland.com). Facts cited with attribution. (Terms of use page not read.)"
  }

export const TRAVEL_GC_CA_DESTINATIONS_NETHERLANDS: Source = {
  url: "https://travel.gc.ca/destinations/netherlands",
  publisher: "Government of Canada (Global Affairs Canada), travel.gc.ca",
  licence:
    "© Government of Canada. Facts cited with attribution. (Canada.ca terms page could not be fetched.)"
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_NETHERLANDS_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/netherlands/getting-help",
  publisher: "UK Foreign, Commonwealth & Development Office (GOV.UK)",
  licence: "Open Government Licence v3.0"
}

export const OESTERREICH_GV_AT_DE_LEXICON_A_AMTSSPRACHE: Source = {
  url: "https://www.oesterreich.gv.at/de/lexicon/A/amtssprache",
  publisher: "oesterreich.gv.at (Austrian federal government portal)",
  licence:
    "© oesterreich.gv.at (Austrian federal government portal). Facts cited with attribution."
}

export const OESTERREICH_GV_AT_MOBILITAET_KFZ_10_SEITE_063310: Source = {
  url: "https://www.oesterreich.gv.at/en/themen/mobilitaet/kfz/10/Seite.063310",
  publisher:
    "oesterreich.gv.at (Austrian federal government portal; content: Federal Ministry of Innovation, Mobility and Infrastructure)",
  licence:
    "© oesterreich.gv.at (Austrian federal government portal; content: Federal Ministry of Innovation, Mobility and Infrastructure). Facts cited with attribution."
}

export const AUSTRIA_INFO_EN_UK_PLANNING_CURRENCY_MONEY_EXCHANGE: Source = {
  url: "https://austria.info/en-uk/planning/currency-money-exchange",
  publisher: "Austrian National Tourist Office (Austria Tourism), austria.info",
  licence: "© 2026 Austria Tourism. Facts cited with attribution."
}

export const WIEN_INFO_TRAVEL_INFO_ARRIVAL_DEPARTURE_AIRPORT_TO_CENTER_TAXI_360908: Source =
  {
    url: "https://www.wien.info/en/travel-info/arrival-departure/airport-to-center/taxi-360908",
    publisher: "Vienna Tourist Board (wien.info)",
    licence: "© Copyright Vienna Tourist Board. Facts cited with attribution."
  }

export const TRAVEL_GC_CA_DESTINATIONS_AUSTRIA: Source = {
  url: "https://travel.gc.ca/destinations/austria",
  publisher: "Government of Canada (Global Affairs Canada), travel.gc.ca",
  licence:
    "© Government of Canada. Facts cited with attribution. (Canada.ca terms page could not be fetched.)"
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_AUSTRIA_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/austria/getting-help",
  publisher: "UK Foreign, Commonwealth & Development Office (GOV.UK)",
  licence: "Open Government Licence v3.0"
}

export const VISITCZECHIA_COM_EN_US_TRAVEL_INFO: Source = {
  url: "https://www.visitczechia.com/en-us/travel-info",
  publisher: "CzechTourism (VisitCzechia)",
  licence: "Copyright © 2026 CzechTourism. Facts cited with attribution."
}

export const VISITCZECHIA_COM_EN_US_TRAVEL_INFO_LANGUAGE: Source = {
  url: "https://www.visitczechia.com/en-us/travel-info/language",
  publisher: "CzechTourism (VisitCzechia)",
  licence: "Copyright © 2026 CzechTourism. Facts cited with attribution."
}

export const VISITCZECHIA_COM_EN_US_TRAVEL_INFO_TRANSPORT_IN_THE_CZECH_REPUBLIC: Source =
  {
    url: "https://www.visitczechia.com/en-us/travel-info/transport-in-the-czech-republic",
    publisher: "CzechTourism (VisitCzechia)",
    licence: "Copyright © 2026 CzechTourism. Facts cited with attribution."
  }

export const VISITCZECHIA_COM_EN_US_TRAVEL_INFO_CURRENCY_PAYMENTS_PRICES_AND_TIPS: Source =
  {
    url: "https://www.visitczechia.com/en-us/travel-info/currency-payments-prices-and-tips",
    publisher: "CzechTourism (VisitCzechia)",
    licence: "Copyright © 2026 CzechTourism. Facts cited with attribution."
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_CZECH_REPUBLIC_GETTING_HELP: Source =
  {
    url: "https://www.gov.uk/foreign-travel-advice/czech-republic/getting-help",
    publisher: "UK Foreign, Commonwealth & Development Office (GOV.UK)",
    licence: "Open Government Licence v3.0"
  }

export const TRAVEL_GC_CA_DESTINATIONS_CZECH_REPUBLIC: Source = {
  url: "https://travel.gc.ca/destinations/czech-republic",
  publisher: "Government of Canada (Global Affairs Canada), travel.gc.ca",
  licence:
    "© Government of Canada. Facts cited with attribution. (Canada.ca terms page could not be fetched.)"
}

export const WASHINGTON_MFA_GOV_HU_EN_ABOUT_HUNGARY: Source = {
  url: "https://washington.mfa.gov.hu/en/about-hungary",
  publisher:
    "Embassy of Hungary in Washington, D.C. (Hungarian Ministry of Foreign Affairs, Külügyminisztérium)",
  licence: "© 2026 Külügyminisztérium. Facts cited with attribution."
}

export const TRAVEL_GC_CA_DESTINATIONS_HUNGARY: Source = {
  url: "https://travel.gc.ca/destinations/hungary",
  publisher: "Government of Canada (Global Affairs Canada), travel.gc.ca",
  licence:
    "© Government of Canada. Facts cited with attribution. (Canada.ca terms page could not be fetched.)"
}

export const BKK_HU_EN_TRAVEL_INFORMATION_TAXI_SERVICES: Source = {
  url: "https://bkk.hu/en/travel-information/taxi-services/",
  publisher: "BKK Centre for Budapest Transport (Budapest transport authority)",
  licence: "© 2011-2026 BKK. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_HUNGARY_SAFETY_AND_SECURITY: Source =
  {
    url: "https://www.gov.uk/foreign-travel-advice/hungary/safety-and-security",
    publisher: "UK Foreign, Commonwealth & Development Office (GOV.UK)",
    licence: "Open Government Licence v3.0"
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_HUNGARY_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/hungary/getting-help",
  publisher: "UK Foreign, Commonwealth & Development Office (GOV.UK)",
  licence: "Open Government Licence v3.0"
}

export const MEVZUAT_GOV_TR_MEVZUATMETIN_1_5_2709: Source = {
  url: "https://www.mevzuat.gov.tr/MevzuatMetin/1.5.2709.pdf",
  publisher:
    "Presidency of the Republic of Türkiye, Legislation Information System (mevzuat.gov.tr): Constitution of the Republic of Türkiye (Law 2709)",
  licence:
    "© Presidency of the Republic of Türkiye, Legislation Information System (mevzuat.gov.tr): Constitution of the Republic of Türkiye (Law 2709). Facts cited with attribution."
}

export const MEVZUAT_GOV_TR_MEVZUATMETIN_1_5_2918: Source = {
  url: "https://www.mevzuat.gov.tr/MevzuatMetin/1.5.2918.htm",
  publisher:
    "Presidency of the Republic of Türkiye, Legislation Information System (mevzuat.gov.tr): Highways Traffic Law No. 2918 (Karayolları Trafik Kanunu)",
  licence:
    "© Presidency of the Republic of Türkiye, Legislation Information System (mevzuat.gov.tr): Highways Traffic Law No. 2918 (Karayolları Trafik Kanunu). Facts cited with attribution."
}

export const TRAVEL_GC_CA_DESTINATIONS_TURKEY: Source = {
  url: "https://travel.gc.ca/destinations/turkey",
  publisher:
    "Global Affairs Canada (Government of Canada), travel advice and advisories",
  licence: "© Government of Canada. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_TURKEY_SAFETY_AND_SECURITY: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/turkey/safety-and-security",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), FCDO travel advice",
  licence: "Open Government Licence v3.0"
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_TURKEY_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/turkey/getting-help",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), FCDO travel advice",
  licence: "Open Government Licence v3.0"
}

export const AZERBAIJAN_TRAVEL_PRACTICAL_INFORMATION: Source = {
  url: "https://azerbaijan.travel/practical-information",
  publisher:
    "Azerbaijan Tourism Board (azerbaijan.travel), practical information",
  licence:
    "AzerbaijanTravel © All rights reserved 2026. Facts cited with attribution."
}

export const JLC_GOV_AZ_STORAGE_PAGES_1485_CONSTITUTION_OF_THE_REPUBLIC_OF_AZERBAIJAN: Source =
  {
    url: "https://jlc.gov.az/storage/pages/1485/constitution-of-the-republic-of-azerbaijan.pdf",
    publisher:
      "Judicial-Legal Council of the Republic of Azerbaijan (jlc.gov.az): Constitution of the Republic of Azerbaijan",
    licence:
      "© Judicial-Legal Council of the Republic of Azerbaijan (jlc.gov.az): Constitution of the Republic of Azerbaijan. Facts cited with attribution."
  }

export const TRAVEL_GC_CA_DESTINATIONS_AZERBAIJAN: Source = {
  url: "https://travel.gc.ca/destinations/azerbaijan",
  publisher:
    "Global Affairs Canada (Government of Canada), travel advice and advisories",
  licence: "© Government of Canada. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_AZERBAIJAN_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/azerbaijan/getting-help",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), FCDO travel advice",
  licence: "Open Government Licence v3.0"
}

export const JAPAN_TRAVEL_EN_FAQ: Source = {
  url: "https://www.japan.travel/en/faq/",
  publisher:
    "Japan National Tourism Organization (JNTO), Travel Japan FAQ (page shows 'Last updated: Tuesday, March 3, 2026')",
  licence:
    "© Japan National Tourism Organization (JNTO), Travel Japan FAQ (page shows 'Last updated: Tuesday, March 3, 2026'). Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_JAPAN_SAFETY_AND_SECURITY: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/japan/safety-and-security",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), FCDO travel advice",
  licence: "Open Government Licence v3.0"
}

export const JAPAN_TRAVEL_EN_PLAN_GETTING_AROUND_TAXIS: Source = {
  url: "https://www.japan.travel/en/plan/getting-around/taxis",
  publisher: "Japan National Tourism Organization (JNTO), Taxis in Japan",
  licence:
    "© Japan National Tourism Organization (JNTO), Taxis in Japan. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_JAPAN_ENTRY_REQUIREMENTS: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/japan/entry-requirements",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), FCDO travel advice",
  licence: "Open Government Licence v3.0"
}

export const TRAVEL_GC_CA_DESTINATIONS_JAPAN: Source = {
  url: "https://travel.gc.ca/destinations/japan",
  publisher:
    "Global Affairs Canada (Government of Canada), travel advice and advisories",
  licence: "© Government of Canada. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_JAPAN_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/japan/getting-help",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), FCDO travel advice",
  licence: "Open Government Licence v3.0"
}

export const EN_MOE_GOV_CN_DOCUMENTS_LAWS_POLICIES_201506_T20150626_191388: Source =
  {
    url: "https://en.moe.gov.cn/documents/laws_policies/201506/t20150626_191388.html",
    publisher:
      "Ministry of Education of the People's Republic of China: Law on the Standard Spoken and Written Chinese Language",
    licence:
      "© Ministry of Education of the People's Republic of China: Law on the Standard Spoken and Written Chinese Language. Facts cited with attribution."
  }

export const ENGLISH_BEIJING_GOV_CN_LIVINGINBEIJING_TRANSPORTATION_202005_T20_519BFF: Source =
  {
    url: "https://english.beijing.gov.cn/livinginbeijing/transportation/202005/t20200513_1895880.html",
    publisher:
      "Beijing Municipal People's Government (english.beijing.gov.cn): Car-driving Tips (page dated 2023-04-11)",
    licence:
      "© Beijing Municipal People's Government (english.beijing.gov.cn): Car-driving Tips (page dated 2023-04-11). Facts cited with attribution."
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_CHINA_SAFETY_AND_SECURITY: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/china/safety-and-security",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), FCDO travel advice",
  licence: "Open Government Licence v3.0"
}

export const TRAVEL_GC_CA_DESTINATIONS_CHINA: Source = {
  url: "https://travel.gc.ca/destinations/china",
  publisher:
    "Global Affairs Canada (Government of Canada), travel advice and advisories",
  licence: "© Government of Canada. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_CHINA_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/china/getting-help",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), FCDO travel advice",
  licence: "Open Government Licence v3.0"
}

export const ARGENTINA_GOB_AR_PAIS: Source = {
  url: "https://www.argentina.gob.ar/pais",
  publisher:
    "Presidencia de la Nación, Argentina.gob.ar: Argentina, nuestro país",
  licence:
    "© Presidencia de la Nación, Argentina.gob.ar: Argentina, nuestro país. Facts cited with attribution."
}

export const ARGENTINA_GOB_AR_NORMATIVA_NACIONAL_818_TEXTO: Source = {
  url: "https://www.argentina.gob.ar/normativa/nacional/818/texto",
  publisher:
    "Presidencia de la Nación, Argentina.gob.ar (Información Legislativa): Ley 24.449 de Tránsito",
  licence:
    "© Presidencia de la Nación, Argentina.gob.ar (Información Legislativa): Ley 24.449 de Tránsito. Facts cited with attribution."
}

export const TURISMO_BUENOSAIRES_GOB_AR_EN_ARTICLE_GETTING_AROUND: Source = {
  url: "https://turismo.buenosaires.gob.ar/en/article/getting-around",
  publisher:
    "Government of the City of Buenos Aires, official tourism website: Getting around",
  licence:
    "© Government of the City of Buenos Aires, official tourism website: Getting around. Facts cited with attribution."
}

export const TRAVEL_GC_CA_DESTINATIONS_ARGENTINA: Source = {
  url: "https://travel.gc.ca/destinations/argentina",
  publisher:
    "Global Affairs Canada (Government of Canada), travel advice and advisories",
  licence: "© Government of Canada. Facts cited with attribution."
}

export const ARGENTINA_TRAVEL_NOVEDADES_CUANTA_PROPINA_HAY_QUE_DEJAR_EN_UN_BA_A71E9F: Source =
  {
    url: "https://www.argentina.travel/novedades/cuanta-propina-hay-que-dejar-en-un-bar-o-restaurante-en-argentina",
    publisher:
      "Instituto Nacional de Promoción Turística (Visit Argentina, argentina.travel): ¿Cuánta propina hay que dejar en un bar o restaurante en Argentina? (October 5, 2026)",
    licence:
      "© Instituto Nacional de Promoción Turística (Visit Argentina, argentina.travel): ¿Cuánta propina hay que dejar en un bar o restaurante en Argentina? (October 5, 2026). Facts cited with attribution."
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_ARGENTINA_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/argentina/getting-help",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), FCDO travel advice",
  licence: "Open Government Licence v3.0"
}

export const AUSTRALIA_COM_EN_MY_FACTS_AND_PLANNING_ABOUT_AUSTRALIA_KEY_FACTS_EEF6D4: Source =
  {
    url: "https://www.australia.com/en-my/facts-and-planning/about-australia/key-facts-about-australia.html",
    publisher: "Tourism Australia",
    licence: "© Tourism Australia. Facts cited with attribution."
  }

export const TRAVEL_GC_CA_DESTINATIONS_AUSTRALIA: Source = {
  url: "https://travel.gc.ca/destinations/australia",
  publisher: "Government of Canada, Global Affairs Canada (travel.gc.ca)",
  licence:
    "© His Majesty the King in Right of Canada, Global Affairs Canada. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_AUSTRALIA_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/australia/getting-help",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), GOV.UK",
  licence: "Open Government Licence v3.0"
}

export const MCCY_GOV_SG_ABOUT_US_NEWS_AND_RESOURCES_PROMOTING_THE_USE_AND_AP_94F197: Source =
  {
    url: "https://www.mccy.gov.sg/about-us/news-and-resources/promoting-the-use-and-appreciation-of-our-four-official-languages/",
    publisher: "Ministry of Culture, Community and Youth, Singapore",
    licence: "© Government of Singapore (MCCY). Facts cited with attribution."
  }

export const VISITSINGAPORE_COM_TRAVEL_TIPS_ESSENTIAL_TRAVEL_INFORMATION: Source =
  {
    url: "https://www.visitsingapore.com/travel-tips/essential-travel-information/",
    publisher: "Singapore Tourism Board (visitsingapore.com)",
    licence: "© Singapore Tourism Board. Facts cited with attribution."
  }

export const TRAVEL_GC_CA_DESTINATIONS_SINGAPORE: Source = {
  url: "https://travel.gc.ca/destinations/singapore",
  publisher: "Government of Canada, Global Affairs Canada (travel.gc.ca)",
  licence:
    "© His Majesty the King in Right of Canada, Global Affairs Canada. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_SINGAPORE_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/singapore/getting-help",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), GOV.UK",
  licence: "Open Government Licence v3.0"
}

export const MALAYSIA_GOV_MY_EN_GOVERNMENT_LEARN_ABOUT_MALAYSIA_OFFICIAL_LANGUAGE: Source =
  {
    url: "https://www.malaysia.gov.my/en/government/learn-about-malaysia/official-language",
    publisher: "MyGovernment, Government of Malaysia's Official Portal",
    licence: "© Government of Malaysia. Facts cited with attribution."
  }

export const RAI_MALAYSIA_GOV_MY_ENTER: Source = {
  url: "https://rai.malaysia.gov.my/enter",
  publisher:
    "MyGovernment Portal for Non-Citizen, National Digital Department, Government of Malaysia",
  licence: "© Government of Malaysia. Facts cited with attribution."
}

export const TRAVEL_GC_CA_DESTINATIONS_MALAYSIA: Source = {
  url: "https://travel.gc.ca/destinations/malaysia",
  publisher: "Government of Canada, Global Affairs Canada (travel.gc.ca)",
  licence:
    "© His Majesty the King in Right of Canada, Global Affairs Canada. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_MALAYSIA_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/malaysia/getting-help",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), GOV.UK",
  licence: "Open Government Licence v3.0"
}

export const IMAGE_MFA_GO_TH_0_GH2PYNUJXI_MIGRATE_DIRECTORY_RELATION_20190726_D5068B: Source =
  {
    url: "https://image.mfa.go.th/mfa/0/GH2PYnujXi/migrate_directory/relation-20190726-160035-210614.pdf",
    publisher:
      "Ministry of Foreign Affairs of Thailand (Thailand International Cooperation Agency), Administrative Information for the Directors-General Forum of ASEAN Countries on Development Cooperation, August 22–23, 2019",
    licence:
      "© Ministry of Foreign Affairs of Thailand. Facts cited with attribution."
  }

export const TRAVEL_GC_CA_DESTINATIONS_THAILAND: Source = {
  url: "https://travel.gc.ca/destinations/thailand",
  publisher: "Government of Canada, Global Affairs Canada (travel.gc.ca)",
  licence:
    "© His Majesty the King in Right of Canada, Global Affairs Canada. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_THAILAND_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/thailand/getting-help",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), GOV.UK",
  licence: "Open Government Licence v3.0"
}

export const INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_BAHASA: Source = {
  url: "https://www.indonesia.travel/gb-en/general-information/bahasa/",
  publisher:
    "Ministry of Tourism of the Republic of Indonesia (Indonesia.Travel, official national tourism website)",
  licence: "© Indonesia.Travel. Facts cited with attribution."
}

export const TRAVEL_GC_CA_DESTINATIONS_INDONESIA: Source = {
  url: "https://travel.gc.ca/destinations/indonesia",
  publisher: "Government of Canada, Global Affairs Canada (travel.gc.ca)",
  licence:
    "© His Majesty the King in Right of Canada, Global Affairs Canada. Facts cited with attribution."
}

export const INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_PAYMENT_SYSTEM: Source =
  {
    url: "https://www.indonesia.travel/gb-en/general-information/payment-system/",
    publisher:
      "Ministry of Tourism of the Republic of Indonesia (Indonesia.Travel, official national tourism website)",
    licence: "© Indonesia.Travel. Facts cited with attribution."
  }

export const INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_CURRENCY: Source = {
  url: "https://www.indonesia.travel/gb-en/general-information/currency/",
  publisher:
    "Ministry of Tourism of the Republic of Indonesia (Indonesia.Travel, official national tourism website)",
  licence: "© Indonesia.Travel. Facts cited with attribution."
}

export const INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_STAYING_SAFE_IN_INDONESIA: Source =
  {
    url: "https://www.indonesia.travel/gb-en/general-information/staying-safe-in-indonesia/",
    publisher:
      "Ministry of Tourism of the Republic of Indonesia (Indonesia.Travel, official national tourism website)",
    licence: "© Indonesia.Travel. Facts cited with attribution."
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_INDONESIA_GETTING_HELP: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/indonesia/getting-help",
  publisher:
    "Foreign, Commonwealth & Development Office (UK Government), GOV.UK",
  licence: "Open Government Licence v3.0"
}

export const BIPT_BE_USERS_TELEPHONE_INTERNET_TV_CONSUMER_PROTECTION_PREPAID_CARDS: Source =
  {
    url: "https://www.bipt.be/users/telephone-internet-tv/consumer-protection/prepaid-cards",
    publisher:
      "BIPT - Belgian Institute for Postal Services and Telecommunications",
    licence:
      "© BIPT (see 'Conditions of use and copyrights' on site). Facts cited with attribution."
  }

export const VISITQATAR_COM_INTL_EN_PLAN_YOUR_TRIP_GETTING_AROUND: Source = {
  url: "https://visitqatar.com/intl-en/plan-your-trip/getting-around",
  publisher: "Qatar Tourism (Visit Qatar)",
  licence:
    "© 2026 Qatar Tourism. All rights reserved (as stated on site). Facts cited with attribution."
}

export const DOHAHAMADAIRPORT_COM_AIRPORT_GUIDE_FACILITIES_SERVICES_CONNECTIVITY: Source =
  {
    url: "https://dohahamadairport.com/airport-guide/facilities-services/connectivity",
    publisher: "Hamad International Airport",
    licence:
      "© Copyright 2026 Hamad International Airport. All Rights Reserved. Facts cited with attribution."
  }

export const BAHRAINAIRPORT_BH_AIRPORT_PROCESS_ARRIVAL_PROCESS: Source = {
  url: "https://www.bahrainairport.bh/airport-process/arrival-process",
  publisher: "Bahrain Airport Company",
  licence:
    "©2026 Bahrain Airport Company, All Rights Reserved. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_UNITED_ARAB_EMIRATES_SAFETY_AND_SECURITY: Source =
  {
    url: "https://www.gov.uk/foreign-travel-advice/united-arab-emirates/safety-and-security",
    publisher:
      "Foreign, Commonwealth & Development Office (UK Government), GOV.UK",
    licence: "Open Government Licence v3.0"
  }

export const U_AE_INFORMATION_AND_SERVICES_VISITING_AND_EXPLORING_THE_UAE_ARR_B4BD6C: Source =
  {
    url: "https://u.ae/en/information-and-services/visiting-and-exploring-the-uae/Arrival-and-accommodation/mobile-and-internet-services",
    publisher: "The Official Platform of the UAE Government (u.ae)",
    licence:
      "© 2026 U.ae. All rights reserved (as stated on site). Facts cited with attribution."
  }

export const VISITBRITAIN_COM_EN_PLAN_YOUR_TRIP_TRAVELLING_AROUND_BRITAIN: Source =
  {
    url: "https://www.visitbritain.com/en/plan-your-trip/travelling-around-britain",
    publisher: "VisitBritain",
    licence: "© VisitBritain. Facts cited with attribution."
  }

export const TFL_GOV_UK_MODES_TAXIS_AND_MINICABS_BOOK_A_TAXI: Source = {
  url: "https://tfl.gov.uk/modes/taxis-and-minicabs/book-a-Taxi",
  publisher: "Transport for London (TfL)",
  licence: "Open Government Licence v3.0"
}

export const VISITBRITAIN_COM_EN_PLAN_YOUR_TRIP_PRACTICAL_INFORMATION_INTERNET: Source =
  {
    url: "https://www.visitbritain.com/gb/en/plan-your-trip/practical-information/internet",
    publisher: "VisitBritain",
    licence: "© VisitBritain. Facts cited with attribution."
  }

export const VISITMEXICO_COM_EN_PAGINA_CONECTIVIDAD: Source = {
  url: "https://visitmexico.com/en/pagina/conectividad",
  publisher: "Secretaría de Turismo de México (VisitMexico)",
  licence:
    "© Secretaría de Turismo de México (VisitMexico). Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_BRAZIL_SAFETY_AND_SECURITY: Source = {
  url: "https://www.gov.uk/foreign-travel-advice/brazil/safety-and-security",
  publisher: "Foreign, Commonwealth & Development Office (FCDO), GOV.UK",
  licence: "Open Government Licence v3.0"
}

export const ESMADRID_COM_VTC_MADRID: Source = {
  url: "https://www.esmadrid.com/vtc-madrid",
  publisher:
    "Madrid Destino Cultura Turismo y Negocio S.A. (EsMadrid, Madrid City Tourism official site)",
  licence:
    "© Madrid Destino Cultura Turismo y Negocio S.A. (EsMadrid, Madrid City Tourism official site). Facts cited with attribution."
}

export const SPAIN_INFO_EN_TRAVEL_TIPS_CONNECTIONS: Source = {
  url: "https://www.spain.info/en/travel-tips/connections/",
  publisher: "Spain.info (Spain's official tourism website, Turespaña)",
  licence:
    "© Spain.info. All rights reserved per site footer; facts cited with attribution."
}

export const FRANCE_FR_EN_ARTICLE_MY_EUROPEAN_SIM: Source = {
  url: "https://www.france.fr/en/article/my-european-sim/",
  publisher: "Atout France (France.fr, France's official tourism site)",
  licence:
    "© France.fr. All rights reserved per site footer; facts cited with attribution."
}

export const VISITMONACO_COM_EN_PLAN_YOUR_STAY_PRACTICAL_INFORMATION_USEFUL_A_C48AE2: Source =
  {
    url: "https://www.visitmonaco.com/en/plan-your-stay/practical-information/useful-applications",
    publisher:
      "VisitMonaco (Monaco Government Tourist and Convention Authority)",
    licence:
      "© VisitMonaco (Monaco Government Tourist and Convention Authority). Facts cited with attribution."
  }

export const VISITMONACO_COM_EN_7522_GETTING_AROUND_BY_TAXI: Source = {
  url: "https://www.visitmonaco.com/en/7522/getting-around-by-taxi",
  publisher: "VisitMonaco (Monaco Government Tourist and Convention Authority)",
  licence:
    "© VisitMonaco (Monaco Government Tourist and Convention Authority). Facts cited with attribution."
}

export const MONSERVICEPUBLIC_GOUV_MC_TRANSPORT_AND_MOBILITY_ACCESS_TRAFFIC_A_23DA3A: Source =
  {
    url: "https://monservicepublic.gouv.mc/en/themes/transport-and-mobility/access-traffic-and-parking/traffic/taxis-monaco",
    publisher: "Government of the Principality of Monaco (MonServicePublic)",
    licence:
      "© Government of the Principality of Monaco (MonServicePublic). Facts cited with attribution."
  }

export const VISITMONACO_COM_EN_PLAN_YOUR_STAY_PRACTICAL_INFORMATION: Source = {
  url: "https://www.visitmonaco.com/en/plan-your-stay/practical-information",
  publisher: "VisitMonaco (Monaco Government Tourist and Convention Authority)",
  licence:
    "© VisitMonaco (Monaco Government Tourist and Convention Authority). Facts cited with attribution."
}

export const MONSERVICEPUBLIC_GOUV_MC_HOUSING_HOME_UNIFIED_MOBILE_NETWORK_DAT_15F34B: Source =
  {
    url: "https://monservicepublic.gouv.mc/en/themes/housing/home/unified-mobile-network-data-roaming/faq-unified-mobile-network-data-roaming",
    publisher: "Government of the Principality of Monaco (MonServicePublic)",
    licence:
      "© Government of the Principality of Monaco (MonServicePublic). Facts cited with attribution."
  }

export const ITALIA_IT_EN_ITALY_PRACTICAL_INFORMATION_PHONES_INTERNET_AND_DAT_BDBBC7: Source =
  {
    url: "https://www.italia.it/en/italy/practical-information/phones-internet-and-data-roaming-italy",
    publisher: "ENIT S.p.A. (Italia.it, Italy's official tourism portal)",
    licence: "© ENIT S.p.A. Facts cited with attribution."
  }

export const VISITBERLIN_DE_EN_TAXIS_BERLIN: Source = {
  url: "https://www.visitberlin.de/en/taxis-berlin",
  publisher: "visitBerlin (Berlin Tourismus & Kongress GmbH)",
  licence: "© Berlin Tourismus & Kongress GmbH. Facts cited with attribution."
}

export const IAMSTERDAM_COM_EN_TRAVEL_STAY_GETTING_AROUND_TAXIS_IN_AMSTERDAM: Source =
  {
    url: "https://www.iamsterdam.com/en/travel-stay/getting-around/taxis-in-amsterdam",
    publisher:
      "I amsterdam (Amsterdam & Partners, city marketing organisation)",
    licence: "© 2025 I amsterdam. Facts cited with attribution."
  }

export const VISITCZECHIA_COM_EN_US_TRAVEL_INFO_INTERNET_PHONES_AND_ELECTRICITY: Source =
  {
    url: "https://www.visitczechia.com/en-us/travel-info/internet-phones-and-electricity",
    publisher: "CzechTourism (VisitCzechia)",
    licence: "Copyright © 2026 CzechTourism. Facts cited with attribution."
  }

export const TUKETICI_BTK_GOV_TR_MERKEZI_CIHAZ_KAYIT_SISTEMI: Source = {
  url: "https://tuketici.btk.gov.tr/merkezi-cihaz-kayit-sistemi?v=1.0.22",
  publisher:
    "Information and Communication Technologies Authority (BTK), Türkiye: consumer site",
  licence:
    "© Information and Communication Technologies Authority (BTK), Türkiye: consumer site. Facts cited with attribution."
}

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_AZERBAIJAN_SAFETY_AND_SECURITY: Source =
  {
    url: "https://www.gov.uk/foreign-travel-advice/azerbaijan/safety-and-security",
    publisher:
      "Foreign, Commonwealth & Development Office (UK Government), FCDO travel advice",
    licence: "Open Government Licence v3.0"
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_AZERBAIJAN_ENTRY_REQUIREMENTS: Source =
  {
    url: "https://www.gov.uk/foreign-travel-advice/azerbaijan/entry-requirements",
    publisher:
      "Foreign, Commonwealth & Development Office (UK Government), FCDO travel advice",
    licence: "Open Government Licence v3.0"
  }

export const ENGLISH_BEIJING_GOV_CN_ESSENTIALTIPSFORNEWARRIVALS_TRANSPORTATIO_8BBC25: Source =
  {
    url: "https://english.beijing.gov.cn/latest/specials/essentialtipsfornewarrivals/transportation/202408/t20240830_3785706.html",
    publisher:
      "Beijing Municipal People's Government (english.beijing.gov.cn): Essential Tips for New Arrivals, Transportation (2024-08-30)",
    licence:
      "© Beijing Municipal People's Government (english.beijing.gov.cn): Essential Tips for New Arrivals, Transportation (2024-08-30). Facts cited with attribution."
  }

export const ENGLISH_BEIJING_GOV_CN_LATEST_NEWS_202605_T20260507_4639364: Source =
  {
    url: "https://english.beijing.gov.cn/latest/news/202605/t20260507_4639364.html",
    publisher:
      "Beijing Municipal People's Government (english.beijing.gov.cn): From Arrival to Return: A Complete Guide for Foreign Visitors to Beijing (2026-05-07)",
    licence:
      "© Beijing Municipal People's Government (english.beijing.gov.cn): From Arrival to Return: A Complete Guide for Foreign Visitors to Beijing (2026-05-07). Facts cited with attribution."
  }

export const ENGLISH_BEIJING_GOV_CN_LATEST_NEWS_202503_T20250304_4024775: Source =
  {
    url: "https://english.beijing.gov.cn/latest/news/202503/t20250304_4024775.html",
    publisher:
      "Beijing Municipal People's Government (english.beijing.gov.cn): Payment and Communication Services Further Upgraded for Inbound Tourists in Beijing (2025-03-04)",
    licence:
      "© Beijing Municipal People's Government (english.beijing.gov.cn): Payment and Communication Services Further Upgraded for Inbound Tourists in Beijing (2025-03-04). Facts cited with attribution."
  }

export const ARGENTINA_TRAVEL_EN_NEWS_USEFUL_APPS_TO_GET_AROUND_ARGENTINA_UBE_CE075F: Source =
  {
    url: "https://www.argentina.travel/en/news/useful-apps-to-get-around-argentina-uber-cabify-or-didi",
    publisher:
      "Instituto Nacional de Promoción Turística (Visit Argentina, argentina.travel): Useful apps to get around Argentina (July 2, 2025)",
    licence:
      "© Instituto Nacional de Promoción Turística (Visit Argentina, argentina.travel): Useful apps to get around Argentina (July 2, 2025). Facts cited with attribution."
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_ARGENTINA_SAFETY_AND_SECURITY: Source =
  {
    url: "https://www.gov.uk/foreign-travel-advice/argentina/safety-and-security",
    publisher:
      "Foreign, Commonwealth & Development Office (UK Government), FCDO travel advice",
    licence: "Open Government Licence v3.0"
  }

export const ARGENTINA_TRAVEL_EN_NEWS_HOW_TO_GET_INTERNET_IN_ARGENTINA_A_GUID_D50C74: Source =
  {
    url: "https://www.argentina.travel/en/news/how-to-get-internet-in-argentina-a-guide-for-foreign-tourists-and-digital-nomads",
    publisher:
      "Instituto Nacional de Promoción Turística (Visit Argentina, argentina.travel): How to Get Internet in Argentina (May 21, 2025)",
    licence:
      "© Instituto Nacional de Promoción Turística (Visit Argentina, argentina.travel): How to Get Internet in Argentina (May 21, 2025). Facts cited with attribution."
  }

export const AUSTRALIA_COM_EN_NZ_PLACES_MELBOURNE_AND_SURROUNDS_GETTING_AROUN_AAA96E: Source =
  {
    url: "https://www.australia.com/en-nz/places/melbourne-and-surrounds/getting-around-melbourne.html",
    publisher: "Tourism Australia",
    licence: "© Tourism Australia. Facts cited with attribution."
  }

export const AUSTRALIA_COM_EN_US_PLACES_BRISBANE_AND_SURROUNDS_GETTING_AROUND_29FCB5: Source =
  {
    url: "https://www.australia.com/en-us/places/brisbane-and-surrounds/getting-around-brisbane.html",
    publisher: "Tourism Australia",
    licence: "© Tourism Australia. Facts cited with attribution."
  }

export const LTA_GOV_SG_EN_GETTING_AROUND_POINT_TO_POINT_TRANSPORT_AND_CROSS__35D580: Source =
  {
    url: "https://www.lta.gov.sg/content/ltagov/en/getting_around/point_to_point_transport_and_cross_border_services/getting_a_ride.html",
    publisher: "Land Transport Authority, Singapore",
    licence:
      "© Land Transport Authority, Singapore. Facts cited with attribution."
  }

export const CHANGIAIRPORT_COM_EN_AT_CHANGI_FACILITIES_AND_SERVICES_DIRECTORY_1B9A16: Source =
  {
    url: "https://www.changiairport.com/en/at-changi/facilities-and-services-directory/changi-airport-sim-card-purchase-buy-sim-card-singapore.html",
    publisher: "Changi Airport Group (Singapore), operator of Changi Airport",
    licence: "© Changi Airport Group. Facts cited with attribution."
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_MALAYSIA_SAFETY_AND_SECURITY: Source =
  {
    url: "https://www.gov.uk/foreign-travel-advice/malaysia/safety-and-security",
    publisher:
      "Foreign, Commonwealth & Development Office (UK Government), GOV.UK",
    licence: "Open Government Licence v3.0"
  }

export const THAILAND_GO_TH_ISSUE_FOCUS_DETAIL_001_08_017: Source = {
  url: "https://thailand.go.th/issue-focus-detail/001_08_017",
  publisher:
    "THAILAND.GO.TH (Thai government portal; article credits 'Source: The Office of the Permanent Secretary of the Ministry of Transport', Department of Land Transport)",
  licence: "© THAILAND.GO.TH. Facts cited with attribution."
}

export const THAILAND_GO_TH_ISSUE_FOCUS_DETAIL_009_028: Source = {
  url: "https://thailand.go.th/issue-focus-detail/009_028",
  publisher:
    "THAILAND.GO.TH (Thai government portal; article credits 'Source: Tourism Authority of Thailand')",
  licence: "© THAILAND.GO.TH. Facts cited with attribution."
}

export const INDONESIA_TRAVEL_EN_TRAVEL_IDEAS_ADVENTURE_COMMUTING_OPTIONS_ARO_5B490D: Source =
  {
    url: "https://www.indonesia.travel/in/en/travel-ideas/adventure/commuting-options-around-jakarta-from-senayan-mrt-trans-jakarta-and-beyond",
    publisher:
      "Ministry of Tourism of the Republic of Indonesia (Indonesia.Travel, official national tourism website)",
    licence: "© Indonesia.Travel. Facts cited with attribution."
  }

export const GOV_UK_FOREIGN_TRAVEL_ADVICE_INDONESIA_SAFETY_AND_SECURITY: Source =
  {
    url: "https://www.gov.uk/foreign-travel-advice/indonesia/safety-and-security",
    publisher:
      "Foreign, Commonwealth & Development Office (UK Government), GOV.UK",
    licence: "Open Government Licence v3.0"
  }

export const INDONESIA_TRAVEL_GB_EN_GENERAL_INFORMATION_WIFI_CONNECTIVITY: Source =
  {
    url: "https://www.indonesia.travel/gb-en/general-information/wifi-connectivity/",
    publisher:
      "Ministry of Tourism of the Republic of Indonesia (Indonesia.Travel, official national tourism website)",
    licence: "© Indonesia.Travel. Facts cited with attribution."
  }

export const US_ITA_ELECTRIC_CURRENT_ABROAD: Source = {
  url: "https://web.archive.org/web/2016/http://trade.gov/mas/ian/ECW/all.html",
  publisher:
    "U.S. Department of Commerce, International Trade Administration (Electric Current Abroad, 2002 edition, archived)",
  licence: "U.S. Government work, public domain."
}

export const THAI_TISI_TIS_166_NOTICE: Source = {
  url: "https://appdb.tisi.go.th/tis_devs/p12/file_pr/pr-126.pdf",
  publisher: "Thai Industrial Standards Institute (TISI), Ministry of Industry",
  licence: "© TISI. Facts cited with attribution; page text not reproduced."
}

export const THAI_TIS_166_2549_TEXT: Source = {
  url: "https://archive.org/download/th.cs.166.t.2549/th.cs.166.t.2549.pdf",
  publisher:
    "Thai Industrial Standards Institute, TIS 166-2549 (public.resource.org edition)",
  licence:
    "Thai government standard published under an edict of government. Facts cited with attribution."
}

export const INMETRO_NBR_14136: Source = {
  url: "https://www.gov.br/inmetro/pt-br/acesso-a-informacao/perguntas-frequentes/avaliacao-da-conformidade/plugues-e-tomadas/todos-os-fabricantes-deverao-fazer-as-alteracoes-nos-plugues-e-os-importados",
  publisher: "Inmetro, Government of Brazil",
  licence: "Brazilian government web content. Facts cited with attribution."
}

export const WORLD_PLUGS_REFERENCE: Source = {
  url: "https://www.iec.ch/world-plugs",
  publisher:
    "International Electrotechnical Commission (IEC) World Plugs, the reference listing the world_plugs table follows",
  licence: "© IEC. Facts cited with attribution; page text not reproduced."
}
