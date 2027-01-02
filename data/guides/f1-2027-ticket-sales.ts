export type F1TicketSaleRow = {
  race: string
  onSaleDate: string
  seller: string
  status: string
  source: string
}

/** Weekly on-sale facts. Edit this list; the guide page renders it. */
export const f1TicketSales2027: readonly F1TicketSaleRow[] = [
  {
    "race": "Bahrain (Mar 12–14, sprint)",
    "onSaleDate": "On sale since Sep 20, 2026, with Early Bird discounts of up to 20%. On the F1 store (checked December 31, 2026) all 5 three-day grandstand passes are on sale at 10% off, from US$167.12 (Victory grandstand) to US$465.55 (Main Grandstand)",
    "seller": "Bahrain International Circuit",
    "status": "**Confirmed**",
    "source": "[bahraingp.com release](https://www.bahraingp.com/blog/news/bic-launches-ticket-sales-for-formula-1-gulf-air-bahrain-grand-prix-2027/) · Nov 2; [F1 store Bahrain listing](https://ticketing.formula1.com/tickets/en/bahrain/general-admission-f1-sakhir) · Dec 31"
  },
  {
    "race": "Saudi Arabia (Mar 19–21)",
    "onSaleDate": "On sale. Super Early Bird on sale from Aug 25, 2026 (checked Dec 13, 2026). On the F1 store (checked December 17, 2026) all 4 three-day products are on sale, from US$145.13 (general admission)",
    "seller": "Saudi Motorsport Company",
    "status": "**Confirmed**",
    "source": "[saudiarabiangp.com news](https://saudiarabiangp.com/en/news/super-early-bird-tickets-27); [ticket shop](https://tickets.saudiarabiangp.com/en) · Dec 13; [F1 store Saudi Arabia listing](https://ticketing.formula1.com/tickets/en/saudi-arabia/general-admission-f1-jeddah-corniche-circuit) · Dec 17"
  },
  {
    "race": "Australia (Apr 2–4, sprint)",
    "onSaleDate": "Amex presale Fri, Oct 2, 2026, 12:00 AEST / 03:00 UK, until Sun, Oct 4, 12:00 AEDT / 02:00 UK. General sale Tue, Oct 6, 2026, 12:00 AEDT / 02:00 UK. Re-checked Dec 17, 2026: the organiser's page lists the four-day Park Pass (general admission) from $425. Four-day and two-day grandstand passes are allocation exhausted, but some single-day grandstand seats (mostly Friday), single-day Park Passes and hospitality packages are still available; the F1 store's ticket page is closed",
    "seller": "AGPC via Ticketmaster",
    "status": "**Confirmed**",
    "source": "[grandprix.com.au FAQs](https://www.grandprix.com.au/en/tickets/faqs) · Nov 2; [grandprix.com.au tickets](https://www.grandprix.com.au/en/tickets) and [F1 store ticket page](https://ticketing.formula1.com/tickets/en/australia/general-admission-f1-albert-park) · Dec 17"
  },
  {
    "race": "Japan (Apr 9–11, sprint)",
    "onSaleDate": "**General sale opened Sun, Nov 15, 2026, 11:00 JST / 02:00 UK** (checked Dec 13, 2026). On the F1 store (checked December 21, 2026) 41 of 42 four-day passes are sold out; only general admission (US$180.00) is left. The circuit's own page lists tickets on sale in yen",
    "seller": "Suzuka Circuit (MobilityStation)",
    "status": "**Confirmed**",
    "source": "[suzukacircuit.jp](https://www.suzukacircuit.jp/eng/f1/ticket/) · Dec 17; [F1 store Japan listing](https://ticketing.formula1.com/tickets/en/japan/general-admission-f1-suzuka) · Dec 21"
  },
  {
    "race": "China (Apr 16–18)",
    "onSaleDate": "Waitlist only on the F1 store: \"JOIN THE WAITLIST\", \"Be first to know when tickets drop\". No on-sale date (checked Dec 13, 2026)",
    "seller": "F1 store",
    "status": "**Not announced**",
    "source": "[F1 store China page](https://ticketing.formula1.com/china/) · Dec 13"
  },
  {
    "race": "Miami (Apr 30–May 2)",
    "onSaleDate": "Sep 24, 2026 (grandstands and hospitality). On the F1 store (checked December 17, 2026) the Turn 1 grandstand is sold out and the other 4 three-day grandstand passes are on sale, from US$895.00 (North Beach)",
    "seller": "South Florida Motorsports",
    "status": "**Confirmed**",
    "source": "[f1miamigp.com release](https://www.f1miamigp.com/news/press-release/tickets-on-sale-2027/) · Nov 2; [F1 store Miami listing](https://ticketing.formula1.com/tickets/en/miami/general-admission-f1-miami-international-autodrome) · Dec 17"
  },
  {
    "race": "Canada (May 21–23, sprint; the promoter's event runs May 20–23)",
    "onSaleDate": "General sale opened Tue, Dec 1, 2026, 12:00 Eastern / 17:00 UK (checked Dec 13, 2026). Postponed from Sep 24, 2026",
    "seller": "Grand Prix du Canada",
    "status": "**Confirmed**",
    "source": "[gpcanada.ca tickets page](https://www.gpcanada.ca/en/2027-tickets/) · Dec 13"
  },
  {
    "race": "Monaco (Jun 4–6, sprint)",
    "onSaleDate": "ACM members Thu, Sep 17, 2026. General public Thu, Oct 1, 2026. On the F1 store (checked December 30, 2026) no Monaco 3-day passes are listed, and the Automobile Club de Monaco ticketing site says no more 3-day or 2-day packages are available; single-day seats are on sale in 12 grandstands, from €285 for a Friday seat in Grandstand T Low, and Rocher general admission is on sale again, from €60 on Friday",
    "seller": "Automobile Club de Monaco (website, app, 44 rue Grimaldi)",
    "status": "**Confirmed**",
    "source": "[monaco-grandprix.com](https://monaco-grandprix.com/en/edition/formula-1-grand-prix-de-monaco-2027/event/presentation/) · Nov 2; [F1 store Monaco listing](https://ticketing.formula1.com/tickets/en/monaco/general-admission-f1-monte-carlo) · Dec 30"
  },
  {
    "race": "Portugal (Jun 18–20)",
    "onSaleDate": "Phase 2 (grandstands and general admission): sold out. Phase 3: on sale in February 2027, no date yet. The F1 store's ticket page says \"Tickets for this event are no longer available\" (checked December 16, 2026)",
    "seller": "Autódromo Internacional do Algarve; F1 store",
    "status": "**Sold out** (phase 2). Phase 3: February 2027",
    "source": "[circuit ticket page](https://portugalf1gp.com/en/events/formula1-portuguese-grand-prix-2027) · Dec 16; [F1 store Portugal ticket page](https://ticketing.formula1.com/tickets/en/portugal/general-admission-f1-portimao) · Dec 16; [circuit travel packages](https://portugalf1gp.com/en/packages/travel-package/book) · Dec 16"
  },
  {
    "race": "Britain (Jul 2–4, sprint)",
    "onSaleDate": "General sale Sep 24, 2026. Presales: SRC members Sep 16–17, Amex Sep 21, camping bookers Sep 23. Hospitality from Sep 8 (Amex), then Sep 10. On the F1 store (checked January 1, 2027) 10 of 16 3-day grandstand products are sold out, including Abbey A and Woodcote B (£790); the other 6 are on sale, from £635 (Stirling A). General admission (£490) is sold out on the F1 store. National Pits Straight (£651) and Copse B (£782) are marked last tickets",
    "seller": "Silverstone",
    "status": "**Confirmed**",
    "source": "[silverstone.co.uk](https://www.silverstone.co.uk/news/how-unlock-f1-presale-ticket-access-2027-british-grand-prix) · Nov 2; [F1 store Britain listing](https://ticketing.formula1.com/tickets/en/great-britain/general-admission-f1-silverstone) · Jan 1"
  },
  {
    "race": "Austria (Jul 9–11)",
    "onSaleDate": "On sale since at least Jun 29, 2026. On the F1 store (checked January 2, 2027), which marks the race \"Tickets selling fast\", 49 of 57 products are sold out, including all general admission 3-day passes and the T3 grandstand child 3-day pass; eight 3-day grandstand passes are on sale: T10 adult €520, reduced €260 and child €42; T9 adult €600, reduced €300 and child €42; and T3 adult €680 and reduced €340. Every other grandstand is sold out",
    "seller": "Red Bull Ring",
    "status": "**Confirmed**",
    "source": "[redbullring.com news, Jun 29](https://www.redbullring.com/en/news/formula-1-groser-preis-von-osterreich-get-your-ticket-now/); [ticket shop](https://tickets.redbullring.com/en/f1/f1-grand-prix-oesterreich-2027/tickets.html) · Nov 2; [F1 store Austria listing](https://ticketing.formula1.com/tickets/en/austria/general-admission-f1-red-bull-ring) · Jan 2"
  },
  {
    "race": "Belgium (Jul 23–25)",
    "onSaleDate": "On sale. No opening date published. On the F1 store (checked December 30, 2026) 5 of 34 ticket types are sold out: the covered Gold 6 3-day grandstand, the Silver 6 4-day pass with the Thursday pit lane walk, the 17-27 grandstand (€295), the Combes 1 grandstand (€475) and the Silver 1 grandstand (3 days, €585). The other 29 ticket types are on sale, from €170 for Bronze general admission (Friday and Saturday)",
    "seller": "Spa-Francorchamps",
    "status": "On sale: **Confirmed**. Date: not stated",
    "source": "[spagrandprix.com](https://www.spagrandprix.com/en/ticketing); F1 store \"Shop now\" · Nov 2; [F1 store Belgium listing](https://ticketing.formula1.com/tickets/en/belgium/general-admission-f1-spa-francorchamps) · Dec 30"
  },
  {
    "race": "Hungary (Jul 30–Aug 1)",
    "onSaleDate": "On sale, with some lines marked \"Sold out\" and some \"Last tickets\" (checked Dec 13, 2026). Opening date: Not listed yet. On the F1 store (checked January 1, 2027) 17 of 19 3-day products are sold out, including general admission (HUF 81,400). Two are on sale: Grid 3 grandstand at HUF 198,600 and the Hungaroring grandstand at HUF 311,100, which is marked last tickets. Hungaroring's own ticket shop still lists weekend general admission at €170 (checked January 1, 2027)",
    "seller": "Hungaroring (official ticket shop, linked from the circuit site)",
    "status": "On sale: **Confirmed**. Opening date: Not listed yet",
    "source": "[gpticketshop.hu](https://gpticketshop.hu) · Jan 1; [F1 store Hungary listing](https://ticketing.formula1.com/tickets/en/hungary/general-admission-f1-hungaroring) · Jan 1"
  },
  {
    "race": "Italy (Sep 3–5, sprint)",
    "onSaleDate": "Amex presale Sep 17, 2026, 11:00 CEST / 10:00 UK, until Sep 24. General sale Thu, Sep 24, 2026, 12:00 CEST / 11:00 UK. On the F1 store (checked December 30, 2026) 11 of 19 3-day grandstands are sold out, including Prima Variante Esterna B (8B); the other 8 are on sale, from €899 for the Laterale Parabolica A and B stands; Biassono (7) costs €1,019",
    "seller": "Autodromo Nazionale Monza (TicketOne)",
    "status": "**Confirmed**",
    "source": "[monzanet.it tickets](https://www.monzanet.it/en/tickets/); [Amex page](https://www.monzanet.it/en/monzagp-amex-2027/) · Nov 2; [F1 store Italy listing](https://ticketing.formula1.com/tickets/en/italy/general-admission-f1-monza) · Dec 30"
  },
  {
    "race": "Spain, Madrid (Sep 10–12)",
    "onSaleDate": "Amex presale Mon, Sep 21, 2026, 12:00 CEST / 11:00 UK. General sale Tue, Sep 29, 2026, 17:00 CEST / 16:00 UK. On the F1 store (checked December 17, 2026) the Straight 3 bronze grandstand is sold out and the other 2 three-day grandstand passes are on sale, from US$741.70 (Straight 13A, silver)",
    "seller": "MADRING",
    "status": "**Confirmed**",
    "source": "[madring.com release](https://www.madring.com/en/press-releases/pre-sale-amex) · Nov 2; [madring.com tickets](https://www.madring.com/en/tickets) · Dec 17; [F1 store Spain listing](https://ticketing.formula1.com/tickets/en/madrid-spain/general-admission-f1-ifema) · Dec 17"
  },
  {
    "race": "Azerbaijan (Sep 24–26)",
    "onSaleDate": "The 15% discount ended December 15, 2026. On December 16, 2026 the promoter's page showed a 10% limited-time discount, with adult tickets from $460 (Khazar) including VAT. Adult Azneft $730 and Absheron C $1,220, including 18% VAT. Filarmoniya, Zafar and Marine: Not listed yet. Opening date not stated. On the F1 store (checked December 17, 2026) 16 of 18 4-day grandstand products are on sale, from US$504.12 (Filarmoniya); Absheron C's lower and upper rows are sold out",
    "seller": "Baku City Circuit",
    "status": "On sale: **Confirmed**. Date: not stated",
    "source": "[bakucitycircuit.com ticket page](https://www.bakucitycircuit.com/buy-now) · Dec 16; [F1 store Azerbaijan listing](https://ticketing.formula1.com/tickets/en/azerbaijan/general-admission-f1-baku) · Dec 17"
  },
  {
    "race": "Türkiye (Oct 1–3)",
    "onSaleDate": "Not announced (checked Dec 13, 2026). The circuit's page says to sign up to be the first to know before tickets go on sale",
    "seller": "TOSFED / F1 store",
    "status": "**Not announced**",
    "source": "[turkishgp.tosfed.org.tr](https://turkishgp.tosfed.org.tr/en/) · Dec 13"
  },
  {
    "race": "Singapore (Oct 8–10)",
    "onSaleDate": "**General sale opened Wed, Nov 11, 2026, 10:00 SGT / 02:00 UK** (as of Nov 2, 2026). The ticket page lists 2027 tickets and says purchases are processed through the AXS platform (checked Dec 13, 2026). On the F1 store (checked December 17, 2026) all 17 three-day tickets are on sale, from US$504.56 (Zone 4 Walkabout)",
    "seller": "Singapore GP",
    "status": "**Confirmed**",
    "source": "[singaporegp.sg/en/tickets](https://singaporegp.sg/en/tickets/) (Grandstands tab) · Nov 2; page Dec 13; [F1 store Singapore listing](https://ticketing.formula1.com/tickets/en/singapore/general-admission-f1-marina-bay) · Dec 17"
  },
  {
    "race": "United States, Austin (Oct 22–24)",
    "onSaleDate": "On sale (\"BUY NOW\"). No opening date published (checked Dec 13, 2026)",
    "seller": "Circuit of the Americas",
    "status": "On sale: **Confirmed**. Date: not stated",
    "source": "[circuitoftheamericas.com](https://www.circuitoftheamericas.com/event/f1/tickets/) · Dec 13"
  },
  {
    "race": "Mexico City (Oct 29–31)",
    "onSaleDate": "DPO holders (2026 seat renewals) had Thu, Nov 5–Fri, Nov 6, 2026, from 09:00 / 15:00 UK. Banamex presale and Banorte early sale ran Mon, Nov 9–Tue, Nov 10, 2026, from 10:00 / 16:00 UK. **General sale opened Wed, Nov 11, 2026, from 10:00 Mexico City time / 16:00 UK.** Limit 8 per transaction (checked Nov 28, 2026). On the F1 store (checked December 17, 2026) all 18 three-day products are on sale, from US$630.00 (Grandstand 6A)",
    "seller": "Mexico GP (CIE), official ticket site via Ticketmaster",
    "status": "**Confirmed**",
    "source": "[mexicogp.mx news, Nov 3](https://www.mexicogp.mx/noticia/el-banderazo-de-salida-para-el-mexico-gp-2027-comienza/); [@mexicogp, Nov 3](https://x.com/mexicogp/status/2117648118002905100) · Nov 3; store Nov 28; [F1 store Mexico City listing](https://ticketing.formula1.com/tickets/en/mexico/general-admission-f1-ciudad-de-mexico) · Dec 17"
  },
  {
    "race": "São Paulo (Nov 5–7, sprint)",
    "onSaleDate": "On sale on the F1 store, which lists a 3-Day Pass in the Gabriel Bortoleto Grandstand (covered) at $1,313.00 (checked Dec 15, 2026). On Eventim, 12 of the 13 areas were marked \"Encerrado\" (sales closed), all but the F1 Fanzone (checked Dec 15, 2026). Eventim says each buyer can buy up to 4 tickets per CPF, the Brazilian tax ID number. The promoter says the Porto Bank presale opened Mon, Nov 9, 2026, the American Express presale opened Thu, Nov 12, 2026, both at 12:00 BRT / 15:00 UK, and general sale opened Mon, Nov 16, 2026 (checked Dec 13, 2026)",
    "seller": "F1 store / Eventim (official São Paulo GP seller)",
    "status": "On sale: **Confirmed** on the F1 store. Eventim: **Confirmed** closed for 12 of 13 areas. Phase dates: **Confirmed**",
    "source": "[F1 store São Paulo page](https://ticketing.formula1.com/brazil/) · Dec 15; [eventim.com.br/f1saopaulo](https://www.eventim.com.br/f1saopaulo) · Dec 15; phase dates: [f1saopaulo.com.br news, Nov 9, 2026](https://f1saopaulo.com.br/noticias/pre-venda-de-ingressos-para-gp-sao-paulo-de-2027-comeca-nesta-segunda-ao-meio-dia/) · Dec 13"
  },
  {
    "race": "Las Vegas (Nov 18–20; Saturday race)",
    "onSaleDate": "Not announced. Deposits for 2027 are open: $50 general admission, $100 grandstands, $500 hospitality. Deposits are non-refundable and are credited toward the ticket. No ticket prices or general-sale date published (checked Dec 13, 2026)",
    "seller": "LVGP / F1 store",
    "status": "**Not announced**",
    "source": "[f1lasvegasgp.com](https://www.f1lasvegasgp.com/) · Dec 13"
  },
  {
    "race": "Qatar (Dec 3–5, sprint)",
    "onSaleDate": "Not announced. No F1 2027 listing on Lusail's ticket site (checked Dec 13, 2026)",
    "seller": "Lusail International Circuit / F1 store",
    "status": "**Not announced**",
    "source": "[tickets.lcsc.qa](https://tickets.lcsc.qa) · Dec 13; [F1 store](https://ticketing.formula1.com/qatar/) · Nov 28"
  },
  {
    "race": "Abu Dhabi (event week Dec 9–12, F1 weekend Dec 10–12, sprint)",
    "onSaleDate": "Presale registration only: the promoter invites fans to \"register for exclusive presale access\". No on-sale date or 2027 price published (checked Dec 13, 2026). The F1 store's race card shows different dates, so check the promoter's site before you book.",
    "seller": "Yas Marina Circuit / F1 store",
    "status": "**Presale registration only**",
    "source": "[abudhabigp.com](https://www.abudhabigp.com/en) · Dec 13; [F1 store](https://ticketing.formula1.com/abu-dhabi/) · Nov 28"
  }
]
