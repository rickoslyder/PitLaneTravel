/**
 * On-sale facts for 2027 MotoGP, WEC and Formula E rounds.
 * Taken from the guide
 * content/guides/2027-ticket-on-sale-dates-motogp-wec-formula-e.mdx
 * (checked November 28, 2026; Assen re-checked December 7, 2026). A round with
 * no opening date keeps onSaleDate null.
 */

export type SeriesTicketSaleStatus = "on_sale" | "not_on_sale"

export interface SeriesTicketSale {
  status: SeriesTicketSaleStatus
  /** yyyy-MM-dd when the guide gives an opening or "on sale since" date. */
  onSaleDate: string | null
  sellerName: string
  sellerUrl: string
}

function sale(
  status: SeriesTicketSaleStatus,
  sellerName: string,
  sellerUrl: string,
  onSaleDate: string | null = null
): SeriesTicketSale {
  return { status, onSaleDate, sellerName, sellerUrl }
}

const onSale = (sellerName: string, sellerUrl: string, onSaleDate?: string) =>
  sale("on_sale", sellerName, sellerUrl, onSaleDate ?? null)

const notOnSale = (sellerName: string, sellerUrl: string) =>
  sale("not_on_sale", sellerName, sellerUrl)

const MOTOGP = "MotoGP ticket store"

function assign(
  target: Record<string, SeriesTicketSale>,
  slugs: readonly string[],
  entry: SeriesTicketSale
) {
  for (const slug of slugs) target[slug] = entry
}

function buildSeriesTicketSales(): Record<string, SeriesTicketSale> {
  const sales: Record<string, SeriesTicketSale> = {}

  assign(
    sales,
    ["grand-prix-of-thailand-2027-motogp-2027"],
    onSale(
      MOTOGP,
      "https://tickets.motogp.com/en/22001-thailand/",
      "2026-11-09"
    )
  )
  assign(
    sales,
    ["grand-prix-of-qatar-2027-motogp-2027"],
    onSale("Lusail", "https://tickets.lcsc.qa", "2026-11-10")
  )
  assign(
    sales,
    ["grand-prix-of-brazil-2027-motogp-2027"],
    onSale(MOTOGP, "https://tickets.motogp.com/en/74829-grand-prix-brazil/")
  )
  assign(
    sales,
    ["grand-prix-of-argentina-2027-motogp-2027"],
    onSale(MOTOGP, "https://tickets.motogp.com/en/87469-argentina/")
  )
  assign(
    sales,
    ["grand-prix-of-the-united-states-2027-motogp-2027"],
    onSale(MOTOGP, "https://tickets.motogp.com/en/20981-americas/")
  )
  assign(
    sales,
    ["grand-prix-of-spain-2027-motogp-2027"],
    notOnSale(MOTOGP, "https://tickets.motogp.com/en/21131-spain/")
  )
  assign(
    sales,
    ["grand-prix-of-france-2027-motogp-2027"],
    onSale(MOTOGP, "https://tickets.motogp.com/en/21051-france/")
  )
  assign(
    sales,
    ["grand-prix-of-italy-2027-motogp-2027"],
    notOnSale(MOTOGP, "https://tickets.motogp.com/en/21081-italy/")
  )
  assign(
    sales,
    ["grand-prix-of-catalunya-2027-motogp-2027"],
    onSale(MOTOGP, "https://tickets.motogp.com/en/21031-catalunya/")
  )
  assign(
    sales,
    ["grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027"],
    onSale(MOTOGP, "https://tickets.motogp.com/en/21141-netherlands/")
  )
  assign(
    sales,
    ["grand-prix-of-germany-2027-motogp-2027"],
    onSale(MOTOGP, "https://tickets.motogp.com/en/21061-germany/")
  )
  assign(
    sales,
    ["grand-prix-of-czechia-2027-motogp-2027"],
    onSale(MOTOGP, "https://tickets.motogp.com/en/21041-czech-republic/")
  )
  assign(
    sales,
    ["grand-prix-of-great-britain-2027-motogp-2027"],
    onSale(MOTOGP, "https://tickets.motogp.com/en/21071-great-britain/")
  )
  assign(
    sales,
    ["grand-prix-of-austria-2027-motogp-2027"],
    onSale(MOTOGP, "https://tickets.motogp.com/en/21021-austria/")
  )
  assign(
    sales,
    ["grand-prix-of-san-marino-and-the-rimini-riviera-2027-motogp-2027"],
    onSale(MOTOGP, "https://tickets.motogp.com/en/21121-san-marino/")
  )
  assign(
    sales,
    ["grand-prix-of-aragon-2027-motogp-2027"],
    onSale(MOTOGP, "https://tickets.motogp.com/en/20991-aragon/")
  )
  assign(
    sales,
    ["grand-prix-of-portugal-2027-motogp-2027"],
    notOnSale(MOTOGP, "https://tickets.motogp.com/en/53277-portugal/")
  )
  assign(
    sales,
    ["grand-prix-of-japan-2027-motogp-2027"],
    notOnSale(MOTOGP, "https://tickets.motogp.com/en/21091-japan/")
  )
  assign(
    sales,
    ["grand-prix-of-malaysia-2027-motogp-2027"],
    notOnSale(MOTOGP, "https://tickets.motogp.com/en/21101-malaysia/")
  )
  assign(
    sales,
    ["grand-prix-of-indonesia-2027-motogp-2027"],
    notOnSale(MOTOGP, "https://tickets.motogp.com/en/50127-indonesia/")
  )
  assign(
    sales,
    ["grand-prix-of-australia-2027-motogp-2027"],
    notOnSale(MOTOGP, "https://tickets.motogp.com/en/79989-australian-lead/")
  )
  assign(
    sales,
    ["grand-prix-of-valencia-2027-motogp-2027"],
    notOnSale(MOTOGP, "https://tickets.motogp.com/en/80129-valencia-lead/")
  )

  assign(
    sales,
    ["qatar-1812km-2027-wec-2027"],
    onSale("Lusail tickets", "https://tickets.lcsc.qa", "2026-11-10")
  )
  assign(
    sales,
    ["6-hours-of-imola-2027-wec-2027"],
    onSale(
      "Autodromo Imola",
      "https://www.autodromoimola.it/en/wec/tickets-wec/"
    )
  )
  assign(
    sales,
    ["6-hours-of-silverstone-2027-wec-2027"],
    onSale(
      "Silverstone",
      "https://www.silverstone.co.uk/events/world-endurance-championship"
    )
  )
  assign(
    sales,
    ["totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027"],
    onSale(
      "Ticketmaster Belgium",
      "https://www.ticketmaster.be/artist/totalenergies-6-hours-of-spa-francorchamps-tickets/965907",
      "2026-06-16"
    )
  )
  assign(
    sales,
    ["24-hours-of-le-mans-2027-wec-2027"],
    onSale("24h-lemans.com", "https://www.24h-lemans.com/en/tickets")
  )
  assign(
    sales,
    ["rolex-6-hours-of-sao-paulo-2027-wec-2027"],
    onSale(
      "Ticketmaster Brasil",
      "https://www.ticketmaster.com.br/event/fiawecsaopaulo"
    )
  )
  assign(
    sales,
    ["lone-star-le-mans-2027-wec-2027"],
    onSale(
      "Circuit of The Americas",
      "https://circuitoftheamericas.com/event/fia-world-endurance-championship/tickets/"
    )
  )
  assign(
    sales,
    ["6-hours-of-fuji-2027-wec-2027"],
    onSale(
      "Fuji Speedway",
      "https://fujispeedway.jp/motorsports/2027-wec-rd8",
      "2026-11-17"
    )
  )
  assign(
    sales,
    ["bapco-energies-8-hours-of-bahrain-2027-wec-2027"],
    notOnSale("FIA WEC", "https://www.fiawec.com/en/page/ticketing")
  )

  const formulaE = "Formula E"
  const formulaETickets = "https://www.fiaformulae.com/en/tickets"
  assign(
    sales,
    ["mexico-city-e-prix-2027-formula-e-2027"],
    onSale(formulaE, "https://www.fiaformulae.com/en/mexicocity")
  )
  assign(
    sales,
    ["austin-e-prix-2027-formula-e-2027"],
    onSale(formulaE, "https://www.fiaformulae.com/en/austin")
  )
  assign(
    sales,
    ["miami-e-prix-2027-formula-e-2027"],
    onSale(formulaE, "https://www.fiaformulae.com/en/miami")
  )
  assign(
    sales,
    ["sao-paulo-e-prix-2027-formula-e-2027"],
    onSale(formulaE, "https://www.fiaformulae.com/en/sao-paulo")
  )
  assign(
    sales,
    ["sanya-e-prix-2027-formula-e-2027"],
    notOnSale(formulaE, formulaETickets)
  )
  assign(
    sales,
    [
      "jeddah-e-prix-2027-race-1-formula-e-2027",
      "jeddah-e-prix-2027-race-2-formula-e-2027"
    ],
    onSale(formulaE, formulaETickets)
  )
  assign(
    sales,
    [
      "monaco-e-prix-2027-race-1-formula-e-2027",
      "monaco-e-prix-2027-race-2-formula-e-2027"
    ],
    onSale("Monaco E-Prix", "https://monaco-eprix.com", "2026-12-09")
  )
  assign(
    sales,
    [
      "berlin-e-prix-2027-race-1-formula-e-2027",
      "berlin-e-prix-2027-race-2-formula-e-2027"
    ],
    notOnSale(formulaE, formulaETickets)
  )
  assign(
    sales,
    [
      "london-e-prix-2027-race-1-formula-e-2027",
      "london-e-prix-2027-race-2-formula-e-2027"
    ],
    onSale(
      "MotorSport Vision",
      "https://formulae.msv.com/2027/brands-hatch/may/tickets"
    )
  )
  assign(
    sales,
    [
      "zandvoort-e-prix-2027-race-1-formula-e-2027",
      "zandvoort-e-prix-2027-race-2-formula-e-2027"
    ],
    notOnSale(formulaE, formulaETickets)
  )
  assign(
    sales,
    [
      "madrid-e-prix-2027-race-1-formula-e-2027",
      "madrid-e-prix-2027-race-2-formula-e-2027"
    ],
    onSale(formulaE, "https://www.fiaformulae.com/en/madrid")
  )
  assign(
    sales,
    [
      "shanghai-e-prix-2027-race-1-formula-e-2027",
      "shanghai-e-prix-2027-race-2-formula-e-2027"
    ],
    notOnSale(formulaE, formulaETickets)
  )
  assign(
    sales,
    [
      "tokyo-e-prix-2027-race-1-formula-e-2027",
      "tokyo-e-prix-2027-race-2-formula-e-2027"
    ],
    notOnSale(formulaE, formulaETickets)
  )

  return sales
}

export const SERIES_TICKET_SALES: Readonly<Record<string, SeriesTicketSale>> =
  buildSeriesTicketSales()

export function seriesTicketSale(
  slug: string | null | undefined
): SeriesTicketSale | null {
  if (!slug) return null
  return SERIES_TICKET_SALES[slug] ?? null
}
