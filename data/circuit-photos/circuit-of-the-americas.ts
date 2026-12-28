import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "circuit-of-the-americas",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Larry D. Moore",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Barbara_Jordan_Terminal_Expansion_2021.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Larry D. Moore, CC BY 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Barbara_Jordan_Terminal_Expansion_2021.jpg" target="_blank" rel="noopener noreferrer">Larry D. Moore</a>, via <a href="https://commons.wikimedia.org/wiki/File:Barbara_Jordan_Terminal_Expansion_2021.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "circuit-of-the-americas",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Zach Catanzareti Photo",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Circuit_of_the_americas_cota_(52781066233).jpg",
    seriesScope: ["nascar"],
    credit: "Photo: Zach Catanzareti Photo, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Circuit_of_the_americas_cota_(52781066233).jpg" target="_blank" rel="noopener noreferrer">Zach Catanzareti Photo</a>, via <a href="https://commons.wikimedia.org/wiki/File:Circuit_of_the_americas_cota_(52781066233).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "circuit-of-the-americas",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "United Autosports",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:2019%E2%80%9320_FIA_World_Endurance_Championship_-_2020_Lone_Star_Le_Mans_-_Circuit_of_the_Americas.jpg",
    seriesScope: ["wec"],
    credit: "Photo: United Autosports, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:2019%E2%80%9320_FIA_World_Endurance_Championship_-_2020_Lone_Star_Le_Mans_-_Circuit_of_the_Americas.jpg" target="_blank" rel="noopener noreferrer">United Autosports</a>, via <a href="https://commons.wikimedia.org/wiki/File:2019%E2%80%9320_FIA_World_Endurance_Championship_-_2020_Lone_Star_Le_Mans_-_Circuit_of_the_Americas.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "circuit-of-the-americas",
    slot: "photo-stand-turn-15-grandstand",
    sizes: [
      { width: 800, height: 450 },
      { width: 1200, height: 675 }
    ],
    author: "Steve (mrlaugh)",
    sourcePageUrl: "https://www.flickr.com/photos/mrlaugh/11243782573",
    seriesScope: ["f1"],
    credit: "Photo: Steve (mrlaugh), CC BY-SA 2.0 (cropped), via Flickr",
    creditHtml:
      'Photo: <a href="https://www.flickr.com/photos/mrlaugh/11243782573" target="_blank" rel="noopener noreferrer">Steve (mrlaugh)</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://www.flickr.com/photos/mrlaugh/11243782573" target="_blank" rel="noopener noreferrer">Flickr</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    alt: "The packed Turn 15 Grandstand below the COTA Observation Tower at Circuit of the Americas, seen from Turn 12",
    caption:
      "Turn 15 Grandstand at Circuit of the Americas, with the COTA Observation Tower behind it, photographed from Turn 12 during the 2013 United States Grand Prix.",
    creditPage: true
  }
]

export default photos
