import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "indianapolis-motor-speedway",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Michael Barera",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_May_2026_8.jpg",
    seriesScope: ["indycar"],
    credit:
      "Photo: Michael Barera, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_May_2026_8.jpg" target="_blank" rel="noopener noreferrer">Michael Barera</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_May_2026_8.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The Indianapolis Motor Speedway infield road course and grandstands, seen from a spectator stand on a sunny May day."
  },
  {
    circuitSlug: "indianapolis-motor-speedway",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 450 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Kimaz2412",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_Aerial_August_2018.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Kimaz2412, CC BY 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_Aerial_August_2018.jpg" target="_blank" rel="noopener noreferrer">Kimaz2412</a>, <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_Aerial_August_2018.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    alt: "Aerial view of the Indianapolis Motor Speedway oval, with its grandstands, Pagoda, infield road course and golf course",
    creditPage: true
  },
  {
    circuitSlug: "indianapolis-motor-speedway",
    slot: "photo-overview-mobile",
    sizes: [{ width: 960, height: 1200 }],
    author: "Michael Barera",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_May_2026_8.jpg",
    seriesScope: ["indycar"],
    credit:
      "Photo: Michael Barera, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_May_2026_8.jpg" target="_blank" rel="noopener noreferrer">Michael Barera</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_May_2026_8.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The Indianapolis Motor Speedway infield road course and grandstands, seen from a spectator stand on a sunny May day."
  }
]

export default photos
