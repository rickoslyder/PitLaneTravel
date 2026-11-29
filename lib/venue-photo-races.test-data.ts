/**
 * Every race on the calendar at the 24 Formula 1 venues whose stored photo
 * (`circuits.image_url`) is one of the credited site photos, as of 29 Nov 2026.
 * Used by tests to prove no race at those venues shows an uncredited photo.
 */
export const VENUE_PHOTO_RACES: readonly {
  slug: string
  series: string
  circuit: string
}[] = [
  {
    slug: "australian-grand-prix-2025",
    series: "f1",
    circuit: "Albert Park Circuit"
  },
  {
    slug: "australian-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Albert Park Circuit"
  },
  {
    slug: "australian-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Albert Park Circuit"
  },
  {
    slug: "imola-grand-prix-2025",
    series: "f1",
    circuit: "Autodromo Enzo e Dino Ferrari"
  },
  {
    slug: "6-hours-of-imola-2026-wec-2026",
    series: "wec",
    circuit: "Autodromo Enzo e Dino Ferrari"
  },
  {
    slug: "6-hours-of-imola-2027-wec-2027",
    series: "wec",
    circuit: "Autodromo Enzo e Dino Ferrari"
  },
  {
    slug: "mexico-grand-prix-2025",
    series: "f1",
    circuit: "Autódromo Hermanos Rodríguez"
  },
  {
    slug: "mexico-city-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Autódromo Hermanos Rodríguez"
  },
  {
    slug: "mexico-city-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Autódromo Hermanos Rodríguez"
  },
  {
    slug: "mexico-city-e-prix-2026-formula-e-2026",
    series: "formula-e",
    circuit: "Autódromo Hermanos Rodríguez"
  },
  {
    slug: "mexico-city-e-prix-2027-formula-e-2027",
    series: "formula-e",
    circuit: "Autódromo Hermanos Rodríguez"
  },
  {
    slug: "brazil-grand-prix-2025",
    series: "f1",
    circuit: "Autódromo José Carlos Pace"
  },
  {
    slug: "brazilian-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Autódromo José Carlos Pace"
  },
  {
    slug: "brazilian-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Autódromo José Carlos Pace"
  },
  {
    slug: "rolex-6-hours-of-sao-paulo-2026-wec-2026",
    series: "wec",
    circuit: "Autódromo José Carlos Pace"
  },
  {
    slug: "rolex-6-hours-of-sao-paulo-2027-wec-2027",
    series: "wec",
    circuit: "Autódromo José Carlos Pace"
  },
  {
    slug: "monza-grand-prix-2025",
    series: "f1",
    circuit: "Autodromo Nazionale Monza"
  },
  {
    slug: "italian-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Autodromo Nazionale Monza"
  },
  {
    slug: "italian-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Autodromo Nazionale Monza"
  },
  {
    slug: "bahrain-grand-prix-2025",
    series: "f1",
    circuit: "Bahrain International Circuit"
  },
  {
    slug: "bahrain-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Bahrain International Circuit"
  },
  {
    slug: "bahrain-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Bahrain International Circuit"
  },
  {
    slug: "bapco-energies-8-hours-of-bahrain-2026-wec-2026",
    series: "wec",
    circuit: "Bahrain International Circuit"
  },
  {
    slug: "bapco-energies-8-hours-of-bahrain-2027-wec-2027",
    series: "wec",
    circuit: "Bahrain International Circuit"
  },
  {
    slug: "azerbaijan-grand-prix-2025",
    series: "f1",
    circuit: "Baku City Circuit"
  },
  {
    slug: "azerbaijan-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Baku City Circuit"
  },
  {
    slug: "azerbaijan-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Baku City Circuit"
  },
  {
    slug: "spanish-grand-prix-2025",
    series: "f1",
    circuit: "Circuit de Barcelona-Catalunya"
  },
  {
    slug: "barcelona-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Circuit de Barcelona-Catalunya"
  },
  {
    slug: "grand-prix-of-barcelona-2027-indycar-2027",
    series: "indycar",
    circuit: "Circuit de Barcelona-Catalunya"
  },
  {
    slug: "grand-prix-of-catalunya-2026-motogp-2026",
    series: "motogp",
    circuit: "Circuit de Barcelona-Catalunya"
  },
  {
    slug: "grand-prix-of-catalunya-2027-motogp-2027",
    series: "motogp",
    circuit: "Circuit de Barcelona-Catalunya"
  },
  {
    slug: "monaco-grand-prix-2025",
    series: "f1",
    circuit: "Circuit de Monaco"
  },
  {
    slug: "monaco-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Circuit de Monaco"
  },
  {
    slug: "monaco-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Circuit de Monaco"
  },
  {
    slug: "monaco-e-prix-2026-race-1-formula-e-2026",
    series: "formula-e",
    circuit: "Circuit de Monaco"
  },
  {
    slug: "monaco-e-prix-2026-race-2-formula-e-2026",
    series: "formula-e",
    circuit: "Circuit de Monaco"
  },
  {
    slug: "monaco-e-prix-2027-race-1-formula-e-2027",
    series: "formula-e",
    circuit: "Circuit de Monaco"
  },
  {
    slug: "monaco-e-prix-2027-race-2-formula-e-2027",
    series: "formula-e",
    circuit: "Circuit de Monaco"
  },
  {
    slug: "belgian-grand-prix-2025",
    series: "f1",
    circuit: "Circuit de Spa-Francorchamps"
  },
  {
    slug: "belgian-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Circuit de Spa-Francorchamps"
  },
  {
    slug: "belgian-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Circuit de Spa-Francorchamps"
  },
  {
    slug: "totalenergies-6-hours-of-spa-francorchamps-2026-wec-2026",
    series: "wec",
    circuit: "Circuit de Spa-Francorchamps"
  },
  {
    slug: "totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
    series: "wec",
    circuit: "Circuit de Spa-Francorchamps"
  },
  {
    slug: "canada-grand-prix-2025",
    series: "f1",
    circuit: "Circuit Gilles Villeneuve"
  },
  {
    slug: "canadian-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Circuit Gilles Villeneuve"
  },
  {
    slug: "canadian-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Circuit Gilles Villeneuve"
  },
  {
    slug: "austin-grand-prix-2025",
    series: "f1",
    circuit: "Circuit of The Americas"
  },
  {
    slug: "united-states-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Circuit of The Americas"
  },
  {
    slug: "united-states-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Circuit of The Americas"
  },
  {
    slug: "austin-e-prix-2027-formula-e-2027",
    series: "formula-e",
    circuit: "Circuit of The Americas"
  },
  {
    slug: "grand-prix-of-the-united-states-2026-motogp-2026",
    series: "motogp",
    circuit: "Circuit of The Americas"
  },
  {
    slug: "grand-prix-of-the-united-states-2027-motogp-2027",
    series: "motogp",
    circuit: "Circuit of The Americas"
  },
  {
    slug: "lone-star-le-mans-2026-wec-2026",
    series: "wec",
    circuit: "Circuit of The Americas"
  },
  {
    slug: "lone-star-le-mans-2027-wec-2027",
    series: "wec",
    circuit: "Circuit of The Americas"
  },
  { slug: "dutch-grand-prix-2025", series: "f1", circuit: "Circuit Zandvoort" },
  {
    slug: "dutch-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Circuit Zandvoort"
  },
  {
    slug: "zandvoort-e-prix-2027-race-1-formula-e-2027",
    series: "formula-e",
    circuit: "Circuit Zandvoort"
  },
  {
    slug: "zandvoort-e-prix-2027-race-2-formula-e-2027",
    series: "formula-e",
    circuit: "Circuit Zandvoort"
  },
  { slug: "hungarian-grand-prix-2025", series: "f1", circuit: "Hungaroring" },
  {
    slug: "hungarian-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Hungaroring"
  },
  {
    slug: "hungarian-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Hungaroring"
  },
  {
    slug: "saudi-arabian-grand-prix-2025",
    series: "f1",
    circuit: "Jeddah Corniche Circuit"
  },
  {
    slug: "saudi-arabian-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Jeddah Corniche Circuit"
  },
  {
    slug: "saudi-arabian-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Jeddah Corniche Circuit"
  },
  {
    slug: "jeddah-e-prix-2026-race-1-formula-e-2026",
    series: "formula-e",
    circuit: "Jeddah Corniche Circuit"
  },
  {
    slug: "jeddah-e-prix-2026-race-2-formula-e-2026",
    series: "formula-e",
    circuit: "Jeddah Corniche Circuit"
  },
  {
    slug: "jeddah-e-prix-2027-race-1-formula-e-2027",
    series: "formula-e",
    circuit: "Jeddah Corniche Circuit"
  },
  {
    slug: "jeddah-e-prix-2027-race-2-formula-e-2027",
    series: "formula-e",
    circuit: "Jeddah Corniche Circuit"
  },
  {
    slug: "las-vegas-grand-prix-2025",
    series: "f1",
    circuit: "Las Vegas Strip Circuit"
  },
  {
    slug: "las-vegas-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Las Vegas Strip Circuit"
  },
  {
    slug: "las-vegas-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Las Vegas Strip Circuit"
  },
  {
    slug: "qatar-grand-prix-2025",
    series: "f1",
    circuit: "Lusail International Circuit"
  },
  {
    slug: "qatar-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Lusail International Circuit"
  },
  {
    slug: "qatar-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Lusail International Circuit"
  },
  {
    slug: "grand-prix-of-qatar-2026-motogp-2026",
    series: "motogp",
    circuit: "Lusail International Circuit"
  },
  {
    slug: "grand-prix-of-qatar-2027-motogp-2027",
    series: "motogp",
    circuit: "Lusail International Circuit"
  },
  {
    slug: "qatar-1812km-2026-wec-2026",
    series: "wec",
    circuit: "Lusail International Circuit"
  },
  {
    slug: "qatar-1812km-2027-wec-2027",
    series: "wec",
    circuit: "Lusail International Circuit"
  },
  {
    slug: "singapore-grand-prix-2025",
    series: "f1",
    circuit: "Marina Bay Street Circuit"
  },
  {
    slug: "singapore-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Marina Bay Street Circuit"
  },
  {
    slug: "singapore-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Marina Bay Street Circuit"
  },
  {
    slug: "miami-grand-prix-2025",
    series: "f1",
    circuit: "Miami International Autodrome"
  },
  {
    slug: "miami-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Miami International Autodrome"
  },
  {
    slug: "miami-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Miami International Autodrome"
  },
  {
    slug: "miami-e-prix-2026-formula-e-2026",
    series: "formula-e",
    circuit: "Miami International Autodrome"
  },
  {
    slug: "miami-e-prix-2027-formula-e-2027",
    series: "formula-e",
    circuit: "Miami International Autodrome"
  },
  { slug: "austrian-grand-prix-2025", series: "f1", circuit: "Red Bull Ring" },
  {
    slug: "austrian-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Red Bull Ring"
  },
  {
    slug: "austrian-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Red Bull Ring"
  },
  {
    slug: "grand-prix-of-austria-2026-motogp-2026",
    series: "motogp",
    circuit: "Red Bull Ring"
  },
  {
    slug: "grand-prix-of-austria-2027-motogp-2027",
    series: "motogp",
    circuit: "Red Bull Ring"
  },
  {
    slug: "chinese-grand-prix-2025",
    series: "f1",
    circuit: "Shanghai International Circuit"
  },
  {
    slug: "chinese-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Shanghai International Circuit"
  },
  {
    slug: "chinese-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Shanghai International Circuit"
  },
  {
    slug: "shanghai-e-prix-2026-race-1-formula-e-2026",
    series: "formula-e",
    circuit: "Shanghai International Circuit"
  },
  {
    slug: "shanghai-e-prix-2026-race-2-formula-e-2026",
    series: "formula-e",
    circuit: "Shanghai International Circuit"
  },
  {
    slug: "shanghai-e-prix-2027-race-1-formula-e-2027",
    series: "formula-e",
    circuit: "Shanghai International Circuit"
  },
  {
    slug: "shanghai-e-prix-2027-race-2-formula-e-2027",
    series: "formula-e",
    circuit: "Shanghai International Circuit"
  },
  {
    slug: "british-grand-prix-2025",
    series: "f1",
    circuit: "Silverstone Circuit"
  },
  {
    slug: "british-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Silverstone Circuit"
  },
  {
    slug: "british-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Silverstone Circuit"
  },
  {
    slug: "grand-prix-of-great-britain-2026-motogp-2026",
    series: "motogp",
    circuit: "Silverstone Circuit"
  },
  {
    slug: "grand-prix-of-great-britain-2027-motogp-2027",
    series: "motogp",
    circuit: "Silverstone Circuit"
  },
  {
    slug: "6-hours-of-silverstone-2027-wec-2027",
    series: "wec",
    circuit: "Silverstone Circuit"
  },
  {
    slug: "japan-grand-prix-2025",
    series: "f1",
    circuit: "Suzuka International Racing Course"
  },
  {
    slug: "japanese-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Suzuka International Racing Course"
  },
  {
    slug: "japanese-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Suzuka International Racing Course"
  },
  {
    slug: "abu-dhabi-grand-prix-2025",
    series: "f1",
    circuit: "Yas Marina Circuit"
  },
  {
    slug: "abu-dhabi-grand-prix-2026-f1-2026",
    series: "f1",
    circuit: "Yas Marina Circuit"
  },
  {
    slug: "abu-dhabi-grand-prix-2027-f1-2027",
    series: "f1",
    circuit: "Yas Marina Circuit"
  }
]

/** The credited site photo each of those venues stores in `circuits.image_url`. */
export const VENUE_STORED_PHOTOS: Readonly<Record<string, string>> = {
  "Albert Park Circuit": "/images/race-cards/albert-park-formula-1.webp",
  "Autodromo Enzo e Dino Ferrari": "/images/race-cards/imola-formula-1.webp",
  "Autódromo Hermanos Rodríguez":
    "/images/race-cards/mexico-city-formula-1.webp",
  "Autódromo José Carlos Pace": "/images/race-cards/interlagos-formula-1.webp",
  "Autodromo Nazionale Monza": "/images/race-cards/monza-formula-1.webp",
  "Bahrain International Circuit": "/images/race-cards/bahrain-formula-1.webp",
  "Baku City Circuit": "/images/race-cards/baku-formula-1.webp",
  "Circuit de Barcelona-Catalunya":
    "/images/race-cards/barcelona-formula-1.webp",
  "Circuit de Monaco": "/images/race-cards/monaco-harbour-grand-prix.webp",
  "Circuit de Spa-Francorchamps": "/images/race-cards/spa-formula-1.webp",
  "Circuit Gilles Villeneuve": "/images/race-cards/montreal-formula-1.webp",
  "Circuit of The Americas": "/images/race-cards/cota-formula-1.webp",
  "Circuit Zandvoort": "/images/race-cards/zandvoort-circuit.webp",
  Hungaroring: "/images/race-cards/hungaroring-formula-1.webp",
  "Las Vegas Strip Circuit": "/images/race-cards/las-vegas-formula-1.webp",
  "Lusail International Circuit":
    "/images/race-cards/lusail-grandstand-night.webp",
  "Marina Bay Street Circuit": "/images/race-cards/marina-bay-formula-1.webp",
  "Miami International Autodrome": "/images/race-cards/miami-formula-1.webp",
  "Red Bull Ring": "/images/race-cards/red-bull-ring-formula-1.webp",
  "Shanghai International Circuit":
    "/images/race-cards/shanghai-formula-1.webp",
  "Silverstone Circuit": "/images/race-cards/silverstone-formula-1.webp",
  "Suzuka International Racing Course":
    "/images/race-cards/suzuka-formula-1.webp",
  "Yas Marina Circuit": "/images/race-cards/yas-marina-formula-1-night.webp",
  "Jeddah Corniche Circuit": "/images/race-cards/jeddah-formula-1.webp"
}
