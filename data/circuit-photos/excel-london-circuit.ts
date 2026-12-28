import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "excel-london-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Matt Buck",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:IMGP7221_(51541219852).jpg",
    seriesScope: ["formula-e"],
    credit: "Photo: Matt Buck, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:IMGP7221_(51541219852).jpg" target="_blank" rel="noopener noreferrer">Matt Buck</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:IMGP7221_(51541219852).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    licenceCheckedOn: "2026-12-15",
    alt: "A Formula E car on the outdoor section of the ExCeL London Circuit, below the grandstand that runs along the outside of the ExCeL building, with the DLR tracks alongside.",
    caption: "The London E-Prix circuit outside the ExCeL building, July 2021."
  }
]

export default photos
