/**
 * Official airport websites for travel-hub airport name links.
 * Circuit, event, and transit pages must not be used as the airport href.
 */
const OFFICIAL_AIRPORT_URLS: Record<string, string> = {
  ADL: "https://www.adelaideairport.com.au/",
  AEP: "https://www.aa2000.com.ar/",
  AGP: "https://www.aena.es/en/malaga-costa-del-sol.html",
  AMS: "https://www.schiphol.nl/en/",
  ATL: "https://www.atl.com/",
  ATW: "https://atwairport.com/",
  AUH: "https://www.abudhabiairport.ae/",
  AUS: "https://www.abia.org/",
  AVV: "https://www.avalonairport.com.au/",
  AZA: "https://www.gatewayairport.com/",
  BAH: "https://www.bahrainairport.bh/",
  BCN: "https://www.aena.es/en/josep-tarradellas-barcelona-el-prat.html",
  BER: "https://ber.berlin-airport.de/en.html",
  BFV: "https://minisite.airports.go.th/buriram/home",
  BGY: "https://www.milanbergamoairport.it/en/",
  BHM: "https://www.flybirmingham.com/",
  BHX: "https://www.birminghamairport.co.uk/",
  BKK: "https://www.suvarnabhumiairport.com/",
  BLQ: "https://www.bologna-airport.it/en/",
  BNA: "https://www.flynashville.com/",
  BRQ: "https://www.brno-airport.cz/en/",
  BRU: "https://www.brusselsairport.be/en",
  BSB: "https://www.bsb.aero/",
  BUD: "https://www.bud.hu/en",
  BWI: "https://www.bwiairport.com/",
  CDG: "https://www.parisaeroport.fr/en/passengers/access/paris-charles-de-gaulle",
  CGH: "https://www.congonhas-airport.com/",
  CLE: "https://www.clevelandairport.com/",
  CMH: "https://flycolumbus.com/",
  DAL: "https://www.flylove.com/",
  DCA: "https://www.flyreagan.com/",
  DFW: "https://www.dfwairport.com/",
  DMK: "https://www.donmueangairport.com/",
  DOH: "https://dohahamadairport.com/",
  DPS: "https://bali-airport.com/",
  DRS: "https://www.dresden-airport.de/en/",
  DTW: "https://www.metroairport.com/",
  EZE: "https://www.aa2000.com.ar/",
  FAO: "https://www.aeroportofaro.pt/en",
  FLR: "https://www.aeroporto.firenze.it/en/",
  FRL: "https://www.forli-airport.com/",
  FSZ: "https://www.mtfuji-shizuokaairport.jp/english/",
  GRB: "https://www.flygrb.com/",
  GRQ: "https://www.groningenairport.nl/en",
  GRU: "https://www.gru.com.br/en",
  GRZ: "https://www.graz-airport.com/en/",
  GYD: "https://www.airport.az/en",
  GYN: "https://www4.infraero.gov.br/aeroportos/aeroporto-de-goiania-santa-genoveva/",
  HAK: "https://www.hnahak.com/",
  HND: "https://tokyo-haneda.com/en/",
  IAD: "https://www.flydulles.com/",
  IBR: "https://www.ibaraki-airport.net/en/",
  IND: "https://www.ind.com/",
  IST: "https://www.istairport.com/",
  JED: "https://www.jed-airport.com/",
  KUL: "https://www.klia.com.my/",
  LAS: "https://www.harryreidairport.com/",
  LAX: "https://www.flylax.com/",
  LCY: "https://www.londoncityairport.com/",
  LEJ: "https://www.leipzig-halle-airport.de/en/",
  LGB: "https://www.longbeach.gov/lgb/",
  LGG: "https://www.liegeairport.com/en/",
  LGW: "https://www.gatwickairport.com/",
  LHR: "https://www.heathrow.com/",
  LIN: "https://www.milanolinate-airport.com/en/",
  LIS: "https://www.ana.pt/en/passengers/airports/lisbon-airport",
  LOP: "https://lombok-airport.co.id/",
  LTN: "https://www.london-luton.co.uk/",
  MAD: "https://www.aena.es/en/adolfo-suarez-madrid-barajas.html",
  MCI: "https://www.flykc.com/",
  MEL: "https://www.melbourneairport.com.au/",
  MEX: "https://www.aicm.com.mx/en",
  MFD: "https://mansfieldlahmairport.com/",
  MIA: "https://www.miami-airport.com/",
  MKE: "https://www.mitchellairport.com/",
  MRY: "https://www.montereyairport.com/",
  MXP: "https://www.milanomalpensa-airport.com/en/",
  NCE: "https://www.nice.aeroport.fr/en",
  NGO: "https://www.centrair.jp/en/",
  NKM: "https://www.nagoya-airport-bldg.co.jp/en/",
  NRT: "https://www.narita-airport.jp/en/",
  NTE: "https://www.nantes.aeroport.fr/en",
  OAK: "https://www.oaklandairport.com/",
  ORD: "https://www.flychicago.com/ohare",
  ORY: "https://www.parisaeroport.fr/en/passengers/access/paris-orly",
  PDX: "https://www.flypdx.com/",
  PHX: "https://www.skyharbor.com/",
  PIE: "https://www.fly2pie.com/",
  PRG: "https://www.prg.aero/en",
  PSA: "https://www.pisa-airport.com/en/",
  PVG: "https://www.shanghaiairport.com/en",
  RMI: "https://www.riminiairport.com/en/",
  SAW: "https://www.sabihagokcen.aero/en",
  SBM: "https://www.sheboygancounty.com/departments/departments-r-z/transportation/airport",
  SFO: "https://www.flysfo.com/",
  SHA: "https://www.shanghaiairport.com/en",
  SIN: "https://www.changiairport.com/",
  SJC: "https://www.flysanjose.com/",
  STL: "https://www.flystl.com/",
  STN: "https://www.stanstedairport.com/",
  SVQ: "https://www.aena.es/en/seville.html",
  SYX: "https://www.sanyaairport.com/",
  TPA: "https://www.tampaairport.com/",
  VIE: "https://www.viennaairport.com/en/passengers",
  VLC: "https://www.aena.es/en/valencia.html",
  XRY: "https://www.aena.es/en/jerez.html",
  XSP: "https://www.changiairport.com/en/airport-information/seletar-airport.html",
  YTZ: "https://www.billybishopairport.com/",
  YUL: "https://www.admtl.com/en",
  YYZ: "https://www.torontopearson.com/",
  ZAZ: "https://www.aena.es/en/zaragoza.html"
}

const AIRPORT_HOST_RE =
  /(?:^|\.)((?:airport|aeroport|aeroporto|flughafen|aeropuerto|parisaeroport|aena\.|schiphol|heathrow|gatwick|stansted|changiairport|narita-airport|tokyo-haneda|centrair|admtl|torontopearson|billybishopairport|sydneyairport|melbourneairport|avalonairport|adelaideairport|flyreagan|flydulles|flylax|flysfo|flychicago|flynashville|flystl|flysanjose|flypdx|flykc|flylove|flyaustin|fly2pie|skyharbor|miami-airport|mitchellairport|metroairport|dfwairport|bwiairport|clevelandairport|harryreidairport|ind\.com|atl\.com|abia\.org|gatewayairport|atwairport|flybirmingham|flycolumbus|oaklandairport|longbeach\.gov|montereyairport|tampaairport|prg\.aero|bud\.hu|viennaairport|dresden-airport|leipzig-halle-airport|brusselsairport|berlin-airport|bologna-airport|milanomalpensa-airport|milanolinate-airport|milanbergamoairport|pisa-airport|riminiairport|aeroporto\.firenze|nantes\.aeroport|nice\.aeroport|liegeairport|birminghamairport|londoncityairport|london-luton|ana\.pt|aeroportofaro|graz-airport|brno-airport|forli-airport|istairport|sabihagokcen|abudhabiairport|dubaiairports|bahrainairport|jed-airport|dohahamadairport|suvarnabhumiairport|donmueangairport|bali-airport|lombok-airport|shanghaiairport|ibaraki-airport|airport\.az|gru\.com\.br|aa2000|aicm\.com|congonhas-airport|bsb\.aero)$)/i

export function officialAirportUrl(
  code: string | null | undefined
): string | null {
  if (!code) return null
  return OFFICIAL_AIRPORT_URLS[code.trim().toUpperCase()] ?? null
}

export function isAirportWebsite(href: string | null | undefined): boolean {
  if (!href) return false
  try {
    const host = new URL(href).hostname.replace(/^www\./i, "").toLowerCase()
    if (AIRPORT_HOST_RE.test(host)) return true
    for (const url of Object.values(OFFICIAL_AIRPORT_URLS)) {
      if (sameSite(url, href)) return true
    }
    return false
  } catch {
    return false
  }
}

export function airportHrefFor(
  code: string | null | undefined,
  writerHref?: string | null
): string | null {
  return (
    officialAirportUrl(code) ??
    (isAirportWebsite(writerHref) ? writerHref! : null)
  )
}

export function sameSite(a: string, b: string): boolean {
  try {
    const hostA = new URL(a).hostname.replace(/^www\./i, "").toLowerCase()
    const hostB = new URL(b).hostname.replace(/^www\./i, "").toLowerCase()
    return hostA === hostB
  } catch {
    return false
  }
}

export function officialTravelLinks(
  links: readonly { href: string; label: string }[]
): { href: string; label: string }[] {
  const seen = new Set<string>()
  const out: { href: string; label: string }[] = []
  for (const link of links) {
    if (!link.href.startsWith("https://")) continue
    if (isAirportWebsite(link.href)) continue
    const key = sameSiteKey(link.href)
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ href: link.href, label: officialTravelLabel(link.href) })
  }
  return out
}

function sameSiteKey(href: string): string {
  try {
    const url = new URL(href)
    return `${url.hostname.replace(/^www\./i, "").toLowerCase()}${url.pathname.replace(/\/$/, "")}`
  } catch {
    return href
  }
}

const TRAVEL_HOST_LABELS: Record<string, string> = {
  "24h-lemans.com": "Le Mans access guide",
  "balatonparkcircuit.com": "Balaton Park location guide",
  "indianapolismotorspeedway.com": "Indianapolis Motor Speedway transport",
  "sachsenring.de": "Sachsenring travel information",
  "adac-motorsport.de": "ADAC motorsport travel information",
  "gpfrancemoto.com": "French MotoGP travel information",
  "silverstone.co.uk": "Silverstone visitor information",
  "formula1.com": "Formula 1 travel information",
  "motogp.com": "MotoGP travel information",
  "fiawec.com": "WEC travel information",
  "fiaformulae.com": "Formula E travel information",
  "indycar.com": "IndyCar travel information",
  "wmata.com": "Washington Metro travel information"
}

export function officialTravelLabel(href: string): string {
  try {
    const host = new URL(href).hostname.replace(/^www\./i, "").toLowerCase()
    if (TRAVEL_HOST_LABELS[host]) return TRAVEL_HOST_LABELS[host]
    for (const [needle, label] of Object.entries(TRAVEL_HOST_LABELS)) {
      if (host === needle || host.endsWith(`.${needle}`)) return label
    }
    return `Official site: ${host}`
  } catch {
    return "Official travel page"
  }
}

export function sourceLabel(href: string): string {
  try {
    const url = new URL(href)
    const host = url.hostname.replace(/^www\./i, "")
    const known = officialTravelLabel(href)
    if (!known.startsWith("Official site:")) return known
    return host
  } catch {
    return href.replace(/^https:\/\//, "")
  }
}
