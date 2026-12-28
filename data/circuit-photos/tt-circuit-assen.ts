import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "tt-circuit-assen",
    slot: "photo-hero",
    sizes: [
      {
        width: 1600,
        height: 900,
        file: "assen-geert-timmer-tribune-2025.webp"
      },
      {
        width: 1800,
        height: 1012,
        file: "assen-geert-timmer-tribune-2025-hero-1800.webp"
      }
    ],
    mobile: {
      width: 960,
      height: 1200,
      file: "assen-geert-timmer-tribune-2025-mobile.webp"
    },
    author: "TeamEG00",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Spectators_at_the_Geert_Timmer_Tribune_during_the_2025_Dutch_TT.jpg",
    seriesScope: ["motogp"],
    credit: "Photo: TeamEG00, Public domain (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Spectators_at_the_Geert_Timmer_Tribune_during_the_2025_Dutch_TT.jpg" target="_blank" rel="noopener noreferrer">TeamEG00</a>, <a href="https://commons.wikimedia.org/wiki/File:Spectators_at_the_Geert_Timmer_Tribune_during_the_2025_Dutch_TT.jpg" target="_blank" rel="noopener noreferrer">Public domain</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Spectators_at_the_Geert_Timmer_Tribune_during_the_2025_Dutch_TT.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:Spectators_at_the_Geert_Timmer_Tribune_during_the_2025_Dutch_TT.jpg",
    alt: "Fans fill the Geert Timmer Tribune, the grandstand at TT Circuit Assen, under its floodlights and advertising hoardings.",
    caption:
      "The Geert Timmer Tribune at TT Circuit Assen during the 2025 Dutch TT."
  },
  {
    circuitSlug: "tt-circuit-assen",
    slot: "photo-overview",
    sizes: [
      { width: 1600, height: 900, file: "assen-main-grandstand-2006.webp" },
      {
        width: 1800,
        height: 1012,
        file: "assen-main-grandstand-2006-hero-1800.webp"
      }
    ],
    author: "Algont",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:TT-circuit-Assen0605.jpg",
    seriesScope: ["motogp"],
    credit: "Photo: Algont, CC BY-SA 3.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:TT-circuit-Assen0605.jpg" target="_blank" rel="noopener noreferrer">Algont</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="license noopener noreferrer">CC BY-SA 3.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:TT-circuit-Assen0605.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    alt: "The wave-roofed main grandstand at TT Circuit Assen with its blue, white and orange seats, and a few motorcycles on the track in front.",
    caption:
      "The main grandstand at TT Circuit Assen, seen during a 2006 training session.",
    creditPage: true
  },
  {
    circuitSlug: "tt-circuit-assen",
    slot: "photo-overview-mobile",
    sizes: [
      {
        width: 960,
        height: 1200,
        file: "assen-main-grandstand-2006-mobile.webp"
      }
    ],
    author: "Algont",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:TT-circuit-Assen0605.jpg",
    seriesScope: ["motogp"],
    credit: "Photo: Algont, CC BY-SA 3.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:TT-circuit-Assen0605.jpg" target="_blank" rel="noopener noreferrer">Algont</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="license noopener noreferrer">CC BY-SA 3.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:TT-circuit-Assen0605.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    alt: "The wave-roofed main grandstand at TT Circuit Assen with its blue, white and orange seats, and a few motorcycles on the track in front.",
    caption:
      "The main grandstand at TT Circuit Assen, seen during a 2006 training session."
  }
]

export default photos
