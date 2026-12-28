import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "autodromo-internacional-ayrton-senna",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Boaventuravinicius",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_Internacional_Ayrton_Senna_(Goi%C3%A2nia)-MOTO_GP_2026.jpg",
    seriesScope: ["motogp"],
    credit:
      "Photo: Boaventuravinicius, CC BY 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_Internacional_Ayrton_Senna_(Goi%C3%A2nia)-MOTO_GP_2026.jpg" target="_blank" rel="noopener noreferrer">Boaventuravinicius</a>, <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_Internacional_Ayrton_Senna_(Goi%C3%A2nia)-MOTO_GP_2026.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    licenceCheckedOn: "2026-12-15",
    alt: "A MotoGP podium celebration on the track at the Autódromo Internacional Ayrton Senna in Goiânia, with teams lined up beside the podium, a service road of trucks behind and grandstands across the infield.",
    caption: "A MotoGP podium celebration at Goiânia, March 2026."
  }
]

export default photos
