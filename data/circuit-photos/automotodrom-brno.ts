import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "automotodrom-brno",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Lutz H",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Automotodrom_Brno_Omega.JPG",
    seriesScope: ["motogp"],
    credit:
      "Photo: Lutz H, CC BY 2.0 DE, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Automotodrom_Brno_Omega.JPG" target="_blank" rel="noopener noreferrer">Lutz H</a>, <a href="https://creativecommons.org/licenses/by/2.0/de/deed.en" target="_blank" rel="noopener noreferrer">CC BY 2.0 DE</a>, via <a href="https://commons.wikimedia.org/wiki/File:Automotodrom_Brno_Omega.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY 2.0 DE",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/de/deed.en",
    alt: "Spectators on a grass bank look over the Omega bends at Automotodrom Brno, with forest behind the track."
  }
]

export default photos
