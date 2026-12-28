import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "circuit-de-la-sarthe",
    slot: "photo-hero",
    sizes: [
      { width: 1600, height: 900, file: "le-mans-esses-night-2014.webp" },
      {
        width: 1800,
        height: 1012,
        file: "le-mans-esses-night-2014-hero-1800.webp"
      }
    ],
    mobile: {
      width: 960,
      height: 1200,
      file: "le-mans-esses-night-2014-mobile.webp"
    },
    night: true,
    racePages: [
      {
        slug: "24-hours-of-le-mans-2027-wec-2027",
        name: "24 Hours of Le Mans 2027"
      }
    ],
    alt: "Light trails tracing an S-bend at the Circuit de la Sarthe during the 24 Hours of Le Mans at night",
    author: "Nic Redhead",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Le_Mans_Esses_at_night.jpg",
    seriesScope: ["wec"],
    credit: "Photo: Nic Redhead, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Le_Mans_Esses_at_night.jpg" target="_blank" rel="noopener noreferrer">Nic Redhead</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="license noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Le_Mans_Esses_at_night.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  }
]

export default photos
