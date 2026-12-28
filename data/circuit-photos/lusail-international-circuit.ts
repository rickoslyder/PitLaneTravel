import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "lusail-international-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 450 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Randwick",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Doha_Metro_Red_Line.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Randwick, CC0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Doha_Metro_Red_Line.jpg" target="_blank" rel="noopener noreferrer">Randwick</a>, <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Doha_Metro_Red_Line.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    alt: "A grey Doha Metro Red Line train approaches along an elevated track with the Doha skyline behind it.",
    caption: "A Doha Metro Red Line train, 2024.",
    creditPage: true
  },
  {
    circuitSlug: "lusail-international-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Trinidade",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Title_board_LIS.JPG",
    seriesScope: ["motogp"],
    credit: "Photo: Trinidade, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Title_board_LIS.JPG" target="_blank" rel="noopener noreferrer">Trinidade</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Title_board_LIS.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    licenceCheckedOn: "2026-12-18",
    alt: "The illuminated Losail International Circuit title board on the gantry above the empty main straight and grandstand at night.",
    caption:
      "The illuminated Losail International Circuit title board above the empty main straight and grandstand at night."
  },
  {
    circuitSlug: "lusail-international-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 450 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Trinidade",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG",
    seriesScope: ["motogp"],
    credit: "Photo: Trinidade, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG" target="_blank" rel="noopener noreferrer">Trinidade</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    alt: "Spectators in a roofed grandstand look along the floodlit straight and pit lane of Losail International Circuit at night.",
    caption:
      "Fans watch the MotoGP race under the floodlights at Losail, now Lusail, in 2013.",
    creditPage: true
  },
  {
    circuitSlug: "lusail-international-circuit",
    slot: "photo-overview-mobile",
    sizes: [{ width: 960, height: 1200 }],
    author: "Trinidade",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG",
    seriesScope: ["motogp"],
    credit: "Photo: Trinidade, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG" target="_blank" rel="noopener noreferrer">Trinidade</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    alt: "Spectators in a roofed grandstand look along the floodlit straight and pit lane of Losail International Circuit at night.",
    caption:
      "Fans watch the MotoGP race under the floodlights at Losail, now Lusail, in 2013."
  },
  {
    circuitSlug: "lusail-international-circuit",
    slot: "photo-stand-main-grandstand-zones-a-f-main-straight",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Trinidade",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG",
    seriesScope: ["motogp"],
    credit: "Photo: Trinidade, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG" target="_blank" rel="noopener noreferrer">Trinidade</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    licenceCheckedOn: "2026-12-18",
    alt: "Spectators in the roofed Main Grandstand look along the floodlit straight and pit lane at Lusail International Circuit at night.",
    caption:
      "Spectators in the roofed Main Grandstand look along the floodlit straight and pit lane at Losail, now Lusail, at night."
  }
]

export default photos
