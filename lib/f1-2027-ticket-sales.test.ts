import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { F1TicketSaleTable } from "@/components/guides/f1-ticket-sale-table"
import { f1TicketSaleFaq } from "@/data/guides/f1-2027-ticket-on-sale-faq"
import { f1TicketSales2027 } from "@/data/guides/f1-2027-ticket-sales"
import { RACE_TICKET_STATUS } from "@/data/race-ticket-status"
import { getGuide } from "./guides"

function visibleFaq(body: string): Array<{ name: string; text: string }> {
  const faq = body.split("## FAQ")[1]?.split("## Change log")[0] ?? ""
  const blocks = faq
    .split(/\n\*\*/)
    .map(block => block.trim())
    .filter(Boolean)
  return blocks.map(block => {
    const [nameLine, ...rest] = block.split("\n")
    return {
      name: nameLine.replace(/\*\*$/, "").trim(),
      text: rest.join("\n").trim()
    }
  })
}

/** Same partition as the Nov 3 count: a row that names both labels counts as Reported. */
function statusBucket(
  status: string
):
  | "Confirmed"
  | "Reported"
  | "Not announced"
  | "Presale registration only"
  | "Sold out" {
  if (status.includes("Presale registration only"))
    return "Presale registration only"
  if (status.includes("Not announced")) return "Not announced"
  if (status.includes("Reported")) return "Reported"
  if (status.includes("Sold out")) return "Sold out"
  if (status.includes("Confirmed")) return "Confirmed"
  throw new Error(`Unclassified ticket status: ${status}`)
}

describe("2027 F1 ticket on-sale guide", () => {
  it("keeps 24 typed rows, including F1 store links", () => {
    expect(f1TicketSales2027).toHaveLength(24)
    const china = f1TicketSales2027.find(row => row.race.startsWith("China"))
    expect(china?.source).toContain("https://ticketing.formula1.com/china/")
    expect(
      f1TicketSales2027.some(row =>
        row.source.includes("https://ticketing.formula1.com/abu-dhabi/")
      )
    ).toBe(true)
  })

  it("matches the visible FAQ word for word and does not emit VideoObject", () => {
    const guide = getGuide("f1-2027-ticket-on-sale-dates")
    expect(guide).not.toBeNull()
    expect(guide!.body).toContain("{{f1-2027-ticket-sales}}")
    expect(guide!.body).not.toContain("| Race (2027) |")
    expect(guide!.body).not.toContain("VideoObject")
    expect(guide!.body).not.toContain("buying-f1-tickets-safely")
    expect(guide!.body).toContain("Our only affiliate link here is to Airalo")
    expect(guide!.body).toContain("https://airalo.pxf.io/PzEM6e")
    expect(guide!.updatedAt).toBe("2027-01-02")

    const buckets = {
      Confirmed: 0,
      Reported: 0,
      "Not announced": 0,
      "Presale registration only": 0,
      "Sold out": 0
    }
    for (const row of f1TicketSales2027) {
      buckets[statusBucket(row.status)] += 1
    }
    expect(buckets).toEqual({
      Confirmed: 18,
      Reported: 0,
      "Not announced": 4,
      "Presale registration only": 1,
      "Sold out": 1
    })
    expect(
      f1TicketSales2027
        .filter(row => statusBucket(row.status) === "Sold out")
        .map(row => row.race.split(" (")[0])
    ).toEqual(["Portugal"])
    expect(
      f1TicketSales2027
        .filter(row => statusBucket(row.status) === "Reported")
        .map(row => row.race)
    ).toEqual([])
    expect(
      f1TicketSales2027
        .filter(row => statusBucket(row.status) === "Not announced")
        .map(row => row.race.split(" (")[0])
    ).toEqual(["China", "Türkiye", "Las Vegas", "Qatar"])
    expect(guide!.body).toContain(
      "**Count on Dec 13, 2026:** 19 Confirmed, 0 Reported, 4 Not announced (China, Türkiye, Qatar and Las Vegas) and 1 Presale registration only (Abu Dhabi)."
    )
    const nextSales = guide!.body.split("## Next sales to watch")[1] ?? ""
    expect(nextSales.indexOf("**Suzuka:")).toBeLessThan(
      nextSales.indexOf("**Azerbaijan")
    )
    expect(nextSales.indexOf("**Mexico City:")).toBeLessThan(
      nextSales.indexOf("**São Paulo Amex:")
    )
    expect(nextSales.indexOf("**São Paulo Amex:")).toBeLessThan(
      nextSales.indexOf("**São Paulo general sale:")
    )
    expect(nextSales.indexOf("**São Paulo general sale:")).toBeLessThan(
      nextSales.indexOf("**Singapore:")
    )

    const mexico = f1TicketSales2027.find(row =>
      row.race.startsWith("Mexico City")
    )
    expect(mexico?.status).toBe("**Confirmed**")
    expect(mexico?.onSaleDate).toContain("Thu, Nov 5–Fri, Nov 6")
    expect(mexico?.onSaleDate).toContain("Mon, Nov 9–Tue, Nov 10")
    expect(mexico?.onSaleDate).toContain("Nov 11, 2026")
    expect(mexico?.onSaleDate).toContain("Limit 8 per transaction")
    expect(mexico?.seller).toContain("Ticketmaster")

    const saoPaulo = f1TicketSales2027.find(row =>
      row.race.startsWith("São Paulo")
    )
    expect(saoPaulo?.status).toBe(
      "On sale: **Confirmed** on the F1 store. Eventim: **Confirmed** closed for 12 of 13 areas. Phase dates: **Confirmed**"
    )
    expect(statusBucket(saoPaulo!.status)).toBe("Confirmed")
    expect(saoPaulo?.onSaleDate).toContain(
      "The promoter says the Porto Bank presale opened Mon, Nov 9, 2026"
    )
    expect(saoPaulo?.onSaleDate).toContain(
      "the American Express presale opened Thu, Nov 12, 2026"
    )
    expect(saoPaulo?.onSaleDate).toContain(
      "general sale opened Mon, Nov 16, 2026"
    )
    expect(saoPaulo?.onSaleDate).not.toContain("Reported")
    expect(saoPaulo?.source).toContain("f1saopaulo.com.br")
    expect(saoPaulo?.onSaleDate).toContain('"Encerrado" (sales closed)')
    expect(saoPaulo?.onSaleDate).toContain("up to 4 tickets per CPF")
    expect(saoPaulo?.onSaleDate).not.toContain("R$")
    expect(saoPaulo?.onSaleDate).toContain("Eventim")
    expect(saoPaulo?.seller).toContain("Eventim")
    expect(saoPaulo?.source).toContain("https://www.eventim.com.br/f1saopaulo")
    expect(saoPaulo?.onSaleDate).toContain(
      "On sale on the F1 store, which lists a 3-Day Pass"
    )
    expect(saoPaulo?.onSaleDate).toContain(
      "3-Day Pass in the Gabriel Bortoleto Grandstand (covered) at $1,313.00"
    )
    expect(saoPaulo?.onSaleDate).toContain(
      '12 of the 13 areas were marked "Encerrado" (sales closed)'
    )
    expect(saoPaulo?.onSaleDate).toContain("all but the F1 Fanzone")
    expect(saoPaulo?.onSaleDate.match(/checked Dec 15, 2026/g)).toHaveLength(2)
    expect(saoPaulo?.onSaleDate.length).toBeLessThanOrEqual(560)
    expect(saoPaulo?.status).not.toContain("Sales closed")
    expect(saoPaulo?.seller).toContain("F1 store")
    expect(saoPaulo?.source).toContain("https://ticketing.formula1.com/brazil/")
    expect(guide!.body).toContain(
      "**Last full check: Sunday, December 13, 2026. São Paulo was re-checked against both of its sellers on Tuesday, December 15, 2026, Portugal on Wednesday, December 16, 2026, Australia on Thursday, December 17, 2026, seven more F1 store listings (Austria, Azerbaijan, Belgium, Britain, Hungary, Italy and Monaco) ticket type by ticket type the same day, and the store's other seven listings (Bahrain, Saudi Arabia, Japan, Miami, Spain, Singapore and Mexico City) later that day.**"
    )
    expect(guide!.body).toContain(
      "> - **São Paulo (re-checked Dec 15, 2026):**"
    )
    expect(guide!.body).toContain(
      "- **São Paulo:** the two sellers disagree (checked Dec 15, 2026)."
    )
    expect(guide!.body).toContain(
      "- **Dec 15, 2026:** São Paulo was re-checked"
    )
    expect(guide!.body).toContain("> - **Portugal (re-checked Dec 16, 2026):**")
    expect(guide!.body).toContain(
      "- **Dec 16, 2026, Portugal:** Portugal was re-checked"
    )
    expect(guide!.body).toContain(
      "- **Portimão phase 3: on sale in February 2027, no date yet (checked Dec 16, 2026).**"
    )
    expect(guide!.body).not.toContain("**Portimão phase 2:")

    const portugal = f1TicketSales2027.find(row =>
      row.race.startsWith("Portugal")
    )
    expect(portugal?.status).toBe(
      "**Sold out** (phase 2). Phase 3: February 2027"
    )
    expect(statusBucket(portugal!.status)).toBe("Sold out")
    expect(portugal?.onSaleDate).toContain(
      "Phase 2 (grandstands and general admission): sold out"
    )
    expect(portugal?.onSaleDate).toContain(
      "Phase 3: on sale in February 2027, no date yet"
    )
    expect(portugal?.onSaleDate).toContain(
      '"Tickets for this event are no longer available"'
    )
    expect(portugal?.onSaleDate).toContain("checked December 16, 2026")
    expect(portugal?.onSaleDate).not.toContain("Tickets on sale now")
    expect(portugal?.onSaleDate.length).toBeLessThanOrEqual(560)
    expect(portugal?.seller).toContain("Autódromo Internacional do Algarve")
    expect(portugal?.source).toContain(
      "https://portugalf1gp.com/en/events/formula1-portuguese-grand-prix-2027"
    )
    expect(portugal?.source).toContain(
      "https://ticketing.formula1.com/tickets/en/portugal/general-admission-f1-portimao"
    )

    const australia = f1TicketSales2027.find(row =>
      row.race.startsWith("Australia")
    )
    expect(statusBucket(australia!.status)).toBe("Confirmed")
    expect(australia?.onSaleDate).toContain("Re-checked Dec 17, 2026")
    expect(australia?.onSaleDate).toContain(
      "the F1 store's ticket page is closed"
    )
    expect(australia?.onSaleDate.length).toBeLessThanOrEqual(560)
    expect(australia?.source).toContain(
      "https://www.grandprix.com.au/en/tickets"
    )
    expect(australia?.source).toContain(
      "https://ticketing.formula1.com/tickets/en/australia/general-admission-f1-albert-park"
    )
    expect(guide!.body).toContain(
      "> - **Australia (re-checked Dec 17, 2026):**"
    )
    expect(guide!.body).toContain("- **Dec 17, 2026, Australia:**")
    expect(guide!.body).toContain(
      "- **Australia:** the F1 store's front page and its ticket page disagree (checked Dec 17, 2026)."
    )

    const published = [
      guide!.body,
      ...f1TicketSales2027.flatMap(row => Object.values(row))
    ].join("\n")
    for (const word of ["Scout", "Writer", "Grawk", "HOLD", "TODO", "P1"]) {
      expect(published).not.toMatch(new RegExp(`\\b${word}\\b`))
    }
    expect(published).not.toMatch(/\bvia (Scout|Writer|Grawk)\b/)

    const visible = visibleFaq(guide!.body)
    expect(f1TicketSaleFaq["@type"]).toBe("FAQPage")
    expect(f1TicketSaleFaq.mainEntity).toHaveLength(visible.length)
    f1TicketSaleFaq.mainEntity.forEach((entity, index) => {
      expect(entity.name).toBe(visible[index].name)
      expect(entity.acceptedAnswer.text).toBe(visible[index].text)
    })

    const source = readFileSync(
      path.join(
        process.cwd(),
        "content/guides/f1-2027-ticket-on-sale-dates.mdx"
      ),
      "utf8"
    )
    expect(source).not.toContain("<!--")
  })

  it("sends Australia to the organiser's ticket page after the F1 store's listing closed", () => {
    const australia = RACE_TICKET_STATUS["australian-grand-prix-2027-f1-2027"]
    expect(australia.status).toBe("on_sale")
    expect(australia.checkedOn).toBe("2026-12-17")
    expect(australia.sellerUrl).toBe("https://www.grandprix.com.au/en/tickets")
    expect(australia.replacesStoredListing).toBe(true)
    expect(australia.prices?.headline).toContain("from A$425")

    const f1StoreRows = Object.entries(RACE_TICKET_STATUS).filter(([slug]) =>
      slug.endsWith("-f1-2027")
    )
    expect(f1StoreRows.length).toBe(24)
    for (const [slug, entry] of f1StoreRows) {
      expect(entry.checkedOn, slug).not.toBe("2026-11-28")
    }
  })

  it("says which F1 store passes are sold out for seven races read ticket type by ticket type", () => {
    const headlines: Record<string, string[]> = {
      "monaco-grand-prix-2027-f1-2027": [
        "no Monaco 3-day passes are listed",
        "from €285"
      ],
      "british-grand-prix-2027-f1-2027": [
        "10 of 16 3-day grandstand products are sold out",
        "from £635"
      ],
      "austrian-grand-prix-2027-f1-2027": [
        "Tickets selling fast",
        "eight 3-day grandstand passes are on sale, in T10 at €520",
        "49 of 57 products are sold out"
      ],
      "belgian-grand-prix-2027-f1-2027": ["29 of 34 ticket types", "€170"],
      "hungarian-grand-prix-2027-f1-2027": [
        "2 of 19 3-day products",
        "HUF 198,600",
        "HUF 311,100"
      ],
      "italian-grand-prix-2027-f1-2027": ["8 of 19 3-day grandstands", "€899"],
      "azerbaijan-grand-prix-2027-f1-2027": [
        "16 of 18 4-day grandstand products",
        "US$504.12"
      ]
    }
    for (const [slug, parts] of Object.entries(headlines)) {
      const entry = RACE_TICKET_STATUS[slug]
      expect(entry.status, slug).toBe("on_sale")
      const jan1 =
        slug === "british-grand-prix-2027-f1-2027" ||
        slug === "hungarian-grand-prix-2027-f1-2027"
      const jan2 = slug === "austrian-grand-prix-2027-f1-2027"
      const dec30 =
        slug === "monaco-grand-prix-2027-f1-2027" ||
        slug === "belgian-grand-prix-2027-f1-2027" ||
        slug === "italian-grand-prix-2027-f1-2027"
      expect(entry.checkedOn, slug).toBe(
        jan2
          ? "2027-01-02"
          : jan1
            ? "2027-01-01"
            : dec30
              ? "2026-12-30"
              : "2026-12-17"
      )
      expect(entry.prices?.lines.length ?? 0, slug).toBeGreaterThan(0)
      for (const part of parts) {
        expect(entry.prices?.headline, `${slug}: ${part}`).toContain(part)
      }
      expect(entry.prices?.note, slug).toMatch(/sold out/i)
      expect(entry.prices?.note, slug).not.toMatch(/\bmi\b/)
    }

    const rows: Record<string, string> = {
      Monaco: "no Monaco 3-day passes are listed",
      Britain:
        "10 of 16 3-day grandstand products are sold out, including Abbey A and Woodcote B",
      Austria: "eight 3-day grandstand passes are on sale: T10 adult €520",
      Belgium: "The other 29 ticket types are on sale, from €170",
      Hungary: "17 of 19 3-day products are sold out",
      Italy: "11 of 19 3-day grandstands are sold out",
      Azerbaijan:
        "16 of 18 4-day grandstand products are on sale, from US$504.12"
    }
    for (const [race, part] of Object.entries(rows)) {
      const row = f1TicketSales2027.find(r => r.race.startsWith(race))!
      const jan2 = race === "Austria"
      const jan1 = race === "Britain" || race === "Hungary"
      const dec30 = race === "Monaco" || race === "Belgium" || race === "Italy"
      const storeCheck = jan2
        ? "January 2, 2027"
        : jan1
          ? "January 1, 2027"
          : dec30
            ? "December 30, 2026"
            : "December 17, 2026"
      const sourceDate = jan2
        ? "Jan 2"
        : jan1
          ? "Jan 1"
          : dec30
            ? "Dec 30"
            : "Dec 17"
      expect(row.onSaleDate, race).toContain(
        `On the F1 store (checked ${storeCheck})`
      )
      expect(row.onSaleDate, race).toContain(part)
      expect(row.onSaleDate.length, race).toBeLessThanOrEqual(560)
      expect(row.source, race).toContain(
        "https://ticketing.formula1.com/tickets/en/"
      )
      expect(row.source, race).toContain(sourceDate)
    }

    const guide = getGuide("f1-2027-ticket-on-sale-dates")
    expect(guide!.body).toContain(
      "> - **Seven more F1 store listings, read in full (Dec 17, 2026):**"
    )
    expect(guide!.body).toContain("- **Dec 17, 2026, F1 store listings:**")
  })

  it("says what is left on the store's other seven listings, read ticket type by ticket type", () => {
    const headlines: Record<string, string[]> = {
      "bahrain-grand-prix-2027-f1-2027": [
        "all 5 three-day grandstand passes",
        "10% off",
        "US$167.12"
      ],
      "saudi-arabian-grand-prix-2027-f1-2027": [
        "all 4 three-day products",
        "US$145.13"
      ],
      "japanese-grand-prix-2027-f1-2027": [
        "41 of 42 four-day passes are sold out",
        "US$180.00",
        "checked December 21, 2026"
      ],
      "miami-grand-prix-2027-f1-2027": [
        "Turn 1 grandstand is sold out",
        "from US$895.00"
      ],
      "spanish-grand-prix-2027-f1-2027": [
        "Straight 3 bronze grandstand is sold out",
        "from US$741.70"
      ],
      "singapore-grand-prix-2027-f1-2027": [
        "all 17 three-day tickets",
        "US$504.56"
      ],
      "mexico-city-grand-prix-2027-f1-2027": [
        "all 18 three-day products",
        "US$630.00"
      ]
    }
    for (const [slug, parts] of Object.entries(headlines)) {
      const entry = RACE_TICKET_STATUS[slug]
      expect(entry.status, slug).toBe("on_sale")
      const japan = slug === "japanese-grand-prix-2027-f1-2027"
      const bahrain = slug === "bahrain-grand-prix-2027-f1-2027"
      expect(entry.checkedOn, slug).toBe(
        bahrain ? "2026-12-31" : japan ? "2026-12-21" : "2026-12-17"
      )
      expect(entry.prices?.lines.length ?? 0, slug).toBeGreaterThan(0)
      for (const part of parts) {
        expect(entry.prices?.headline, `${slug}: ${part}`).toContain(part)
      }
      expect(entry.prices?.note, slug).toMatch(/sold out/i)
      expect(entry.prices?.note, slug).not.toMatch(/\bmi\b/)
    }
    // Three listings have sold-out passes and four have none.
    for (const slug of [
      "japanese-grand-prix-2027-f1-2027",
      "miami-grand-prix-2027-f1-2027",
      "spanish-grand-prix-2027-f1-2027"
    ]) {
      expect(RACE_TICKET_STATUS[slug].prices?.headline, slug).toMatch(
        /sold out/
      )
    }
    for (const slug of [
      "bahrain-grand-prix-2027-f1-2027",
      "saudi-arabian-grand-prix-2027-f1-2027",
      "singapore-grand-prix-2027-f1-2027",
      "mexico-city-grand-prix-2027-f1-2027"
    ]) {
      expect(RACE_TICKET_STATUS[slug].prices?.headline, slug).not.toMatch(
        /sold out/
      )
      expect(RACE_TICKET_STATUS[slug].prices?.note, slug).toMatch(
        /Nothing is sold out/
      )
    }

    const rows: Record<string, string> = {
      Bahrain: "all 5 three-day grandstand passes are on sale at 10% off",
      "Saudi Arabia": "all 4 three-day products are on sale",
      Japan: "41 of 42 four-day passes are sold out",
      Miami: "the Turn 1 grandstand is sold out",
      "Spain, Madrid": "the Straight 3 bronze grandstand is sold out",
      Singapore: "all 17 three-day tickets are on sale",
      "Mexico City": "all 18 three-day products are on sale"
    }
    for (const [race, part] of Object.entries(rows)) {
      const row = f1TicketSales2027.find(r => r.race.startsWith(race))!
      const japan = race === "Japan"
      const bahrain = race === "Bahrain"
      expect(row.status, race).toContain("**Confirmed**")
      expect(row.onSaleDate, race).toContain(
        bahrain
          ? "On the F1 store (checked December 31, 2026)"
          : japan
            ? "On the F1 store (checked December 21, 2026)"
            : "On the F1 store (checked December 17, 2026)"
      )
      expect(row.onSaleDate, race).toContain(part)
      expect(row.onSaleDate.length, race).toBeLessThanOrEqual(560)
      expect(row.source, race).toContain(
        "https://ticketing.formula1.com/tickets/en/"
      )
      expect(row.source, race).toContain(
        bahrain ? "Dec 31" : japan ? "Dec 21" : "Dec 17"
      )
    }

    const guide = getGuide("f1-2027-ticket-on-sale-dates")
    expect(guide!.body).toContain(
      "> - **The store's other seven listings, read in full (Dec 17, 2026):**"
    )
    expect(guide!.body).toContain(
      "- **Dec 17, 2026, the store's other seven listings:**"
    )
  })

  it("gives Formula E's rows the date of the latest read of its ticket page", () => {
    const formulaEPage = "https://www.fiaformulae.com/en/tickets"
    const jeddah = [
      "jeddah-e-prix-2027-race-1-formula-e-2027",
      "jeddah-e-prix-2027-race-2-formula-e-2027"
    ]
    const rows = Object.entries(RACE_TICKET_STATUS).filter(
      ([, entry]) => entry.sellerUrl === formulaEPage
    )
    expect(rows.length).toBe(17)
    for (const [slug, entry] of rows) {
      // Jeddah's booking link answered "page not found" on December 17, 2026,
      // so its two rows keep the earlier date until that is settled.
      if (jeddah.includes(slug)) continue
      expect(entry.checkedOn, slug).toBe("2026-12-17")
    }
    const onSale = rows
      .filter(([, entry]) => entry.status === "on_sale")
      .map(([slug]) => slug)
    expect(onSale).toEqual([
      "mexico-city-e-prix-2027-formula-e-2027",
      "austin-e-prix-2027-formula-e-2027",
      "miami-e-prix-2027-formula-e-2027",
      "sao-paulo-e-prix-2027-formula-e-2027",
      "jeddah-e-prix-2027-race-1-formula-e-2027",
      "jeddah-e-prix-2027-race-2-formula-e-2027",
      "madrid-e-prix-2027-race-1-formula-e-2027",
      "madrid-e-prix-2027-race-2-formula-e-2027"
    ])
    for (const [slug, entry] of rows) {
      expect(entry.checkedOn, slug).not.toBe("2026-12-14")
    }
  })
})

describe("F1 ticket on-sale table markup", () => {
  const html = renderToStaticMarkup(
    createElement(F1TicketSaleTable, { rows: f1TicketSales2027 })
  )

  it("is a keyboard-accessible scroll region with card labels on each cell", () => {
    expect(html).toContain("guide-tracker-scroll-wrap")
    expect(html).toContain("guide-tracker-scroll-frame")
    expect(html).toContain("guide-tracker-scroll")
    expect(html).toContain("guide-tracker-value")
    expect(html).toContain('aria-label="Formula 1 2027 ticket on-sale dates"')
    expect(html).not.toContain('role="region"')
    expect(html).not.toContain('tabindex="0"')
    expect(html).toContain('role="table"')
    expect(html).toContain('role="row"')
    expect(html).toContain('role="columnheader"')
    expect(html).toContain('role="cell"')
    expect(html).toContain('data-overflow="false"')
    // The hint is client-only, after a ResizeObserver check for overflow.
    expect(html).not.toContain("Scroll sideways to see every column")
    expect(html).toContain('data-label="Source + checked"')
    expect(html).toContain("bahraingp.com release")
  })
})
