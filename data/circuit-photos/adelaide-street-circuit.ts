import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "adelaide-street-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Yu Chu Chin",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:The_Pit_Straight_at_the_2026_Adelaide_Grand_Final_-_12.jpg",
    seriesScope: ["motogp"],
    credit: "Photo: Yu Chu Chin, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:The_Pit_Straight_at_the_2026_Adelaide_Grand_Final_-_12.jpg" target="_blank" rel="noopener noreferrer">Yu Chu Chin</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:The_Pit_Straight_at_the_2026_Adelaide_Grand_Final_-_12.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    licenceCheckedOn: "2026-12-15",
    alt: "The pit building at the Adelaide Street Circuit, with spectators on the grandstand in front of its glass suites and ADELAIDE signs along the upper tier, under a blue sky with scattered cloud.",
    caption:
      "The pit building on the pit straight at the Adelaide Street Circuit, during the 2026 Adelaide Grand Final."
  }
]

export default photos
