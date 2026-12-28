import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "sao-paulo-street-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Deni Williams",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:S%C3%A3o_Paulo_Indy_300_(2010).jpg",
    seriesScope: ["indycar"],
    credit: "Photo: Deni Williams, CC BY 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:S%C3%A3o_Paulo_Indy_300_(2010).jpg" target="_blank" rel="noopener noreferrer">Deni Williams</a>, <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:S%C3%A3o_Paulo_Indy_300_(2010).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    licenceCheckedOn: "2026-12-15",
    alt: "Indy cars racing along the Anhembi Sambadrome in São Paulo, its grandstands packed with spectators, seen from the grandstand opposite.",
    caption: "The São Paulo Indy 300 on the Anhembi Sambadrome, March 2010."
  }
]

export default photos
