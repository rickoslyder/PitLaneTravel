import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "albert-park-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Philip Mallis",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:A-class_tram_-232_on_Canterbury_Road,_Albert_Park_(49540010121).jpg",
    seriesScope: "agnostic",
    credit: "Photo: Philip Mallis, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:A-class_tram_-232_on_Canterbury_Road,_Albert_Park_(49540010121).jpg" target="_blank" rel="noopener noreferrer">Philip Mallis</a>, via <a href="https://commons.wikimedia.org/wiki/File:A-class_tram_-232_on_Canterbury_Road,_Albert_Park_(49540010121).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "albert-park-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Chris Phutully",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:2014_Melbourne_Grand_Prix_(From_Eureka_Skydeck).jpg",
    seriesScope: ["f1"],
    credit: "Photo: Chris Phutully, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:2014_Melbourne_Grand_Prix_(From_Eureka_Skydeck).jpg" target="_blank" rel="noopener noreferrer">Chris Phutully</a>, via <a href="https://commons.wikimedia.org/wiki/File:2014_Melbourne_Grand_Prix_(From_Eureka_Skydeck).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "albert-park-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Bob T",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Aerial_perspective_of_Albert_Park_Lake.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Bob T, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Aerial_perspective_of_Albert_Park_Lake.jpg" target="_blank" rel="noopener noreferrer">Bob T</a>, via <a href="https://commons.wikimedia.org/wiki/File:Aerial_perspective_of_Albert_Park_Lake.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  }
]

export default photos
