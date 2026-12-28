import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "mobility-resort-motegi",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Abasaa",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Super_Speedway_(Twin_Ring_Motegi)_01.JPG",
    seriesScope: ["motogp"],
    credit: "Photo: Abasaa, public domain, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Super_Speedway_(Twin_Ring_Motegi)_01.JPG" target="_blank" rel="noopener noreferrer">Abasaa</a>, via <a href="https://commons.wikimedia.org/wiki/File:Super_Speedway_(Twin_Ring_Motegi)_01.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://commons.wikimedia.org/wiki/File:Super_Speedway_(Twin_Ring_Motegi)_01.JPG" target="_blank" rel="noopener noreferrer">Public domain</a>',
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:Super_Speedway_(Twin_Ring_Motegi)_01.JPG",
    alt: "Empty orange grandstand seats looking across the banked oval at Mobility Resort Motegi to the pit building and wooded hills beyond.",
    caption:
      "The oval at Mobility Resort Motegi, seen from the main grandstand in November 2020. MotoGP races on the venue's road course."
  }
]

export default photos
