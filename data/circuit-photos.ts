/**
 * Licensed circuit photographs for the circuit hubs.
 *
 * Files live in public/images/circuits/<circuit slug>/<slot>-<width>.webp,
 * unless a size names its own `file` in that folder.
 * `creditHtml` is the visible credit: the author and the source are linked to
 * the file page, and the licence is named once. `credit` is the same line as
 * plain text. Generated from the photo manifest; edit there and regenerate
 * rather than by hand.
 */

export type CircuitPhotoSlot =
  | "photo-hero"
  | "photo-overview"
  | "photo-overview-mobile"
  | "photo-getting-there"
  | `photo-stand-${string}`

export type CircuitPhotoSize = {
  width: number
  height: number
  /** File name in the circuit's folder, in place of `<slot>-<width>.webp`. */
  file?: string
}

export type CircuitPhoto = {
  circuitSlug: string
  slot: CircuitPhotoSlot
  /** Available widths, smallest first. Height is for the same width. */
  sizes: readonly CircuitPhotoSize[]
  author: string
  /** Wikimedia Commons, Flickr or Pexels file page. */
  sourcePageUrl: string
  credit: string
  creditHtml: string
  licence: string
  licenceUrl: string
  /** The day the licence was read on the file page, as yyyy-mm-dd. */
  licenceCheckedOn?: string
  /** Describes this photograph. Without it, the page writes a generic one. */
  alt?: string
  /** A short caption shown above the credit, for photographs that need one. */
  caption?: string
  /** Lists a photograph other than a hero on the image credits page. */
  creditPage?: boolean
  /** Shot at night: the page darkens it and sets light text over it. */
  night?: boolean
  /** An upright crop for phones. */
  mobile?: Required<CircuitPhotoSize>
  /** Race pages that use this photograph as their hero too. */
  racePages?: readonly { slug: string; name: string }[]
}

/** A night photograph ready to sit behind a page title. */
export type NightHeroPhoto = {
  src: string
  srcSet: string
  width: number
  height: number
  alt: string
  creditHtml: string
  mobile: { src: string; width: number; height: number }
}

export const CIRCUIT_PHOTOS: readonly CircuitPhoto[] = [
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
    credit: "Photo: Bob T, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Aerial_perspective_of_Albert_Park_Lake.jpg" target="_blank" rel="noopener noreferrer">Bob T</a>, via <a href="https://commons.wikimedia.org/wiki/File:Aerial_perspective_of_Albert_Park_Lake.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "autodromo-enzo-e-dino-ferrari",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Marcin Pultyn",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Imola_6h_2026.jpg",
    credit:
      "Photo: Marcin Pultyn, CC BY-SA 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Imola_6h_2026.jpg" target="_blank" rel="noopener noreferrer">Marcin Pultyn</a>, via <a href="https://commons.wikimedia.org/wiki/File:Imola_6h_2026.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>. Cropped from the original.',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "autodromo-hermanos-rodriguez",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "ProtoplasmaKid",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_de_la_estaci%C3%B3n_Ciudad_Deportiva_01.jpg",
    credit: "Photo: ProtoplasmaKid, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_de_la_estaci%C3%B3n_Ciudad_Deportiva_01.jpg" target="_blank" rel="noopener noreferrer">ProtoplasmaKid</a>, via <a href="https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_de_la_estaci%C3%B3n_Ciudad_Deportiva_01.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "autodromo-hermanos-rodriguez",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "ProtoplasmaKid",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Aut%C3%B3dromo_Hermanos_Rodr%C3%ADguez_01.jpg",
    credit: "Photo: ProtoplasmaKid, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Aut%C3%B3dromo_Hermanos_Rodr%C3%ADguez_01.jpg" target="_blank" rel="noopener noreferrer">ProtoplasmaKid</a>, via <a href="https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Aut%C3%B3dromo_Hermanos_Rodr%C3%ADguez_01.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "autodromo-hermanos-rodriguez",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "ProtoplasmaKid",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_de_la_Ciudad_Deportiva_Magdalena_Mixhuca.jpg",
    credit: "Photo: ProtoplasmaKid, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_de_la_Ciudad_Deportiva_Magdalena_Mixhuca.jpg" target="_blank" rel="noopener noreferrer">ProtoplasmaKid</a>, via <a href="https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_de_la_Ciudad_Deportiva_Magdalena_Mixhuca.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "autodromo-hermanos-rodriguez",
    slot: "photo-stand-foro-sol-norte-grandstand-15-brown-zone-zona-cafe-stadium-section",
    sizes: [
      { width: 800, height: 450 },
      { width: 1200, height: 675 }
    ],
    author: "ProtoplasmaKid",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Aut%C3%B3dromo_Hermanos_Rodr%C3%ADguez_01.jpg",
    credit:
      "Photo: ProtoplasmaKid, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Aut%C3%B3dromo_Hermanos_Rodr%C3%ADguez_01.jpg" target="_blank" rel="noopener noreferrer">ProtoplasmaKid</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Aut%C3%B3dromo_Hermanos_Rodr%C3%ADguez_01.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "Aerial view of the Foro Sol stadium section at the Autódromo Hermanos Rodríguez, with the track running through it"
  },
  {
    circuitSlug: "autodromo-internacional-do-algarve",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Lesbardd",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Faro01LB.jpg",
    credit: "Photo: Lesbardd, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Faro01LB.jpg" target="_blank" rel="noopener noreferrer">Lesbardd</a>, via <a href="https://commons.wikimedia.org/wiki/File:Faro01LB.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "autodromo-internacional-do-algarve",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Klugschnacker",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_Internacional_do_Algarve_(2012-09-23),_by_Klugschnacker_in_Wikipedia_(16).JPG",
    credit: "Photo: Klugschnacker, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_Internacional_do_Algarve_(2012-09-23),_by_Klugschnacker_in_Wikipedia_(16).JPG" target="_blank" rel="noopener noreferrer">Klugschnacker</a>, via <a href="https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_Internacional_do_Algarve_(2012-09-23),_by_Klugschnacker_in_Wikipedia_(16).JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "autodromo-internacional-do-algarve",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Klugschnacker",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:F%C3%B3ia,_Blick_vom_Berg_(2012-09-26),_by_Klugschnacker_in_Wikipedia_(18).JPG",
    credit: "Photo: Klugschnacker, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:F%C3%B3ia,_Blick_vom_Berg_(2012-09-26),_by_Klugschnacker_in_Wikipedia_(18).JPG" target="_blank" rel="noopener noreferrer">Klugschnacker</a>, via <a href="https://commons.wikimedia.org/wiki/File:F%C3%B3ia,_Blick_vom_Berg_(2012-09-26),_by_Klugschnacker_in_Wikipedia_(18).JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "autodromo-internazionale-del-mugello",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Anna.Massini",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Mugello_Circuit_-_ingresso.jpg",
    credit:
      "Photo: Anna.Massini, CC BY-SA 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Mugello_Circuit_-_ingresso.jpg" target="_blank" rel="noopener noreferrer">Anna.Massini</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Mugello_Circuit_-_ingresso.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The wooden entrance arch of Mugello Circuit, with Italian tricolor paint on the road leading to the gate."
  },
  {
    circuitSlug: "autodromo-jose-carlos-pace",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Geogast",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_station_%E2%80%A2_entrada_%E2%80%A2_1.jpg",
    credit: "Photo: Geogast, CC BY 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_station_%E2%80%A2_entrada_%E2%80%A2_1.jpg" target="_blank" rel="noopener noreferrer">Geogast</a>, via <a href="https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_station_%E2%80%A2_entrada_%E2%80%A2_1.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "autodromo-jose-carlos-pace",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "ProtoplasmaKid",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Aut%C3%B3dromo_Jos%C3%A9_Carlos_Pace_02.jpg",
    credit: "Photo: ProtoplasmaKid, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Aut%C3%B3dromo_Jos%C3%A9_Carlos_Pace_02.jpg" target="_blank" rel="noopener noreferrer">ProtoplasmaKid</a>, via <a href="https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Aut%C3%B3dromo_Jos%C3%A9_Carlos_Pace_02.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "autodromo-jose-carlos-pace",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Boaventuravinicius",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_de_Interlagos_em_Fevereiro_de_2026_(58762).jpg",
    credit: "Photo: Boaventuravinicius, CC BY 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_de_Interlagos_em_Fevereiro_de_2026_(58762).jpg" target="_blank" rel="noopener noreferrer">Boaventuravinicius</a>, via <a href="https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_de_Interlagos_em_Fevereiro_de_2026_(58762).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "autodromo-jose-carlos-pace",
    slot: "photo-stand-grandstand-m-turn-1-senna-s-entry-opposite-the-pits",
    sizes: [
      { width: 800, height: 450 },
      { width: 1200, height: 675 }
    ],
    author: "Rivers085",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Interlagos_-big.jpg",
    credit: "Photo: Rivers085, CC BY-SA 3.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Interlagos_-big.jpg" target="_blank" rel="noopener noreferrer">Rivers085</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Interlagos_-big.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    alt: "The view from Grandstand M at Interlagos across the main straight to the pit building",
    creditPage: true
  },
  {
    circuitSlug: "autodromo-nazionale-monza",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "DeCampo94",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:S11_monzaFS.jpg",
    credit: "Photo: DeCampo94, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:S11_monzaFS.jpg" target="_blank" rel="noopener noreferrer">DeCampo94</a>, via <a href="https://commons.wikimedia.org/wiki/File:S11_monzaFS.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "autodromo-nazionale-monza",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "crash71100",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Autodromo_Nazionale_di_Monza,_first_chicane_-_Flickr_-_crash71100.jpg",
    credit: "Photo: crash71100, CC0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Autodromo_Nazionale_di_Monza,_first_chicane_-_Flickr_-_crash71100.jpg" target="_blank" rel="noopener noreferrer">crash71100</a>, via <a href="https://commons.wikimedia.org/wiki/File:Autodromo_Nazionale_di_Monza,_first_chicane_-_Flickr_-_crash71100.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0</a>',
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  {
    circuitSlug: "autodromo-nazionale-monza",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Gzzz",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Race_Club_Italian_Grand_Prix_2026.jpg",
    credit: "Photo: Gzzz, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Race_Club_Italian_Grand_Prix_2026.jpg" target="_blank" rel="noopener noreferrer">Gzzz</a>, via <a href="https://commons.wikimedia.org/wiki/File:Race_Club_Italian_Grand_Prix_2026.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "autodromo-oscar-y-juan-galvez",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "TimBalTero",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Arco_del_autrodomo_de_buenos_aires_%22Oscar_y_Juan_G%C3%A1lvez%22.jpg",
    credit:
      "Photo: TimBalTero, CC BY-SA 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Arco_del_autrodomo_de_buenos_aires_%22Oscar_y_Juan_G%C3%A1lvez%22.jpg" target="_blank" rel="noopener noreferrer">TimBalTero</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Arco_del_autrodomo_de_buenos_aires_%22Oscar_y_Juan_G%C3%A1lvez%22.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The white entrance arch of the Autódromo Oscar y Juan Gálvez in Buenos Aires, with a tall spire beside it."
  },
  {
    circuitSlug: "automotodrom-brno",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Lutz H",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Automotodrom_Brno_Omega.JPG",
    credit:
      "Photo: Lutz H, CC BY 2.0 DE, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Automotodrom_Brno_Omega.JPG" target="_blank" rel="noopener noreferrer">Lutz H</a>, <a href="https://creativecommons.org/licenses/by/2.0/de/deed.en" target="_blank" rel="noopener noreferrer">CC BY 2.0 DE</a>, via <a href="https://commons.wikimedia.org/wiki/File:Automotodrom_Brno_Omega.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY 2.0 DE",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/de/deed.en",
    alt: "Spectators on a grass bank look over the Omega bends at Automotodrom Brno, with forest behind the track."
  },
  {
    circuitSlug: "bahrain-international-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Anna Zvereva",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Gulf_Air_(Bahrain_Grand_Prix_2015_Livery),_A9C-AD,_Airbus_A320-214_(33760094128).jpg",
    credit: "Photo: Anna Zvereva, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Gulf_Air_(Bahrain_Grand_Prix_2015_Livery),_A9C-AD,_Airbus_A320-214_(33760094128).jpg" target="_blank" rel="noopener noreferrer">Anna Zvereva</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Gulf_Air_(Bahrain_Grand_Prix_2015_Livery),_A9C-AD,_Airbus_A320-214_(33760094128).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    alt: "A Gulf Air Airbus A320 in Bahrain Grand Prix livery, in flight",
    creditPage: true
  },
  {
    circuitSlug: "bahrain-international-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Derek Morrison",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Bahrain_International_Circuit_back_straight.jpg",
    credit: "Photo: Derek Morrison, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Bahrain_International_Circuit_back_straight.jpg" target="_blank" rel="noopener noreferrer">Derek Morrison</a>, <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Bahrain_International_Circuit_back_straight.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "bahrain-international-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Sjrake",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Bahrain-International-Circuit-curve-19-vip-tower.JPG",
    credit: "Photo: Sjrake, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Bahrain-International-Circuit-curve-19-vip-tower.JPG" target="_blank" rel="noopener noreferrer">Sjrake</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Bahrain-International-Circuit-curve-19-vip-tower.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "bahrain-international-circuit",
    slot: "photo-stand-main-grandstand",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Andrew Griffith",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Bahrain_Grandstands_2010.jpg",
    credit: "Photo: Andrew Griffith, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Bahrain_Grandstands_2010.jpg" target="_blank" rel="noopener noreferrer">Andrew Griffith</a>, <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Bahrain_Grandstands_2010.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    creditPage: true
  },
  {
    circuitSlug: "baku-city-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Aleksandr Zykov",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Heydar_Aliyev_International_Airport,_Baku_(38828861384).jpg",
    credit: "Photo: Aleksandr Zykov, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Heydar_Aliyev_International_Airport,_Baku_(38828861384).jpg" target="_blank" rel="noopener noreferrer">Aleksandr Zykov</a>, via <a href="https://commons.wikimedia.org/wiki/File:Heydar_Aliyev_International_Airport,_Baku_(38828861384).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "baku-city-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "OpenStreetMap contributors",
    sourcePageUrl: "https://www.openstreetmap.org/relation/11266687",
    credit:
      "Track layout: drawn from OpenStreetMap data, © OpenStreetMap contributors, ODbL",
    creditHtml:
      'Track layout: drawn from <a href="https://www.openstreetmap.org/relation/11266687" target="_blank" rel="noopener noreferrer">OpenStreetMap data</a>, © OpenStreetMap contributors, <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="license noopener noreferrer">ODbL</a>',
    licence: "ODbL",
    licenceUrl: "https://opendatacommons.org/licenses/odbl/",
    licenceCheckedOn: "2026-12-18",
    alt: "Line drawing of the Baku City Circuit layout in warm copper tones.",
    caption: "Layout of the Baku City Circuit, drawn from OpenStreetMap data."
  },
  {
    circuitSlug: "baku-city-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "President.az",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Formula_1_2026_Azerbaijan_Grand_Prix_4.jpg",
    credit: "Photo: President.az, CC BY 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Formula_1_2026_Azerbaijan_Grand_Prix_4.jpg" target="_blank" rel="noopener noreferrer">President.az</a>, via <a href="https://commons.wikimedia.org/wiki/File:Formula_1_2026_Azerbaijan_Grand_Prix_4.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "balaton-park-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Laszlo Szilagyi",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Balaton_Park_Circuit_-_Pitlane.jpg",
    credit:
      "Photo: Laszlo Szilagyi, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Balaton_Park_Circuit_-_Pitlane.jpg" target="_blank" rel="noopener noreferrer">Laszlo Szilagyi</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Balaton_Park_Circuit_-_Pitlane.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The pit lane at Balaton Park Circuit in low sun, with the glazed control tower above the pit garages and the sun flaring behind it."
  },
  {
    circuitSlug: "brands-hatch",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Matt Buck",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Brands_Hatch_Sheene_Curve_2018_(45518207712).jpg",
    credit: "Photo: Matt Buck, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Brands_Hatch_Sheene_Curve_2018_(45518207712).jpg" target="_blank" rel="noopener noreferrer">Matt Buck</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Brands_Hatch_Sheene_Curve_2018_(45518207712).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    alt: "Sheene Curve at Brands Hatch seen from the grandstand, the track sweeping between grass banks and trees while spectators watch from the hillside."
  },
  {
    circuitSlug: "bugatti-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "duky.duke",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Bugatti_Circuit1.jpg",
    credit:
      "Photo: duky.duke, CC BY-SA 2.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Bugatti_Circuit1.jpg" target="_blank" rel="noopener noreferrer">duky.duke</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Bugatti_Circuit1.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    alt: "Aerial view of the Bugatti Circuit at Le Mans, with the track curving past gravel traps and the paddock."
  },
  {
    circuitSlug: "chang-international-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "::::=UT=::::",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Isan,_Mueang_Buri_Ram_District,_Buri_Ram_31000,_Thailand_-_panoramio_(8).jpg",
    credit: "Photo: ::::=UT=::::, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Isan,_Mueang_Buri_Ram_District,_Buri_Ram_31000,_Thailand_-_panoramio_(8).jpg" target="_blank" rel="noopener noreferrer">::::=UT=::::</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Isan,_Mueang_Buri_Ram_District,_Buri_Ram_31000,_Thailand_-_panoramio_(8).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    alt: "View from under a grandstand roof over the empty main straight and infield at Chang International Circuit in Buriram, with blue sky and cloud beyond.",
    caption:
      "Looking down the main straight from a grandstand at Chang International Circuit, Buriram, 2015."
  },
  {
    circuitSlug: "chang-international-circuit",
    slot: "photo-stand-main-grandstand",
    sizes: [
      {
        width: 1600,
        height: 900,
        file: "grandstands/chang-circuit-start-finish-straight-2018.webp"
      }
    ],
    author: "Box Repsol",
    sourcePageUrl: "https://www.flickr.com/photos/box_repsol/38505981650/",
    credit: "Photo: Box Repsol, CC BY 2.0, via Flickr",
    creditHtml:
      'Photo: <a href="https://www.flickr.com/photos/box_repsol/38505981650/" target="_blank" rel="noopener noreferrer">Box Repsol</a>, <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>, via <a href="https://www.flickr.com/photos/box_repsol/38505981650/" target="_blank" rel="noopener noreferrer">Flickr</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    alt: "Fans on a grandstand terrace watch a MotoGP rider cross the start-finish line, with the infield loop and back section of Chang International Circuit behind.",
    caption:
      "The start-finish straight and infield at Chang International Circuit during the February 2018 MotoGP test.",
    creditPage: true
  },
  {
    circuitSlug: "chang-international-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 450 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Box Repsol",
    sourcePageUrl: "https://www.flickr.com/photos/box_repsol/38505981650/",
    credit: "Photo: Box Repsol, CC BY 2.0, via Flickr",
    creditHtml:
      'Photo: <a href="https://www.flickr.com/photos/box_repsol/38505981650/" target="_blank" rel="noopener noreferrer">Box Repsol</a>, <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>, via <a href="https://www.flickr.com/photos/box_repsol/38505981650/" target="_blank" rel="noopener noreferrer">Flickr</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    alt: "Fans on a grandstand terrace watch a MotoGP rider cross the start-finish line, with the infield loop and back section of Chang International Circuit behind.",
    caption:
      "The start-finish straight and infield at Chang International Circuit during the February 2018 MotoGP test.",
    creditPage: true
  },
  {
    circuitSlug: "chang-international-circuit",
    slot: "photo-overview-mobile",
    sizes: [{ width: 960, height: 1200 }],
    author: "Box Repsol",
    sourcePageUrl: "https://www.flickr.com/photos/box_repsol/38505981650/",
    credit: "Photo: Box Repsol, CC BY 2.0, via Flickr",
    creditHtml:
      'Photo: <a href="https://www.flickr.com/photos/box_repsol/38505981650/" target="_blank" rel="noopener noreferrer">Box Repsol</a>, <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>, via <a href="https://www.flickr.com/photos/box_repsol/38505981650/" target="_blank" rel="noopener noreferrer">Flickr</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    alt: "Fans on a grandstand terrace watch a MotoGP rider cross the start-finish line, with the infield loop and back section of Chang International Circuit behind.",
    caption:
      "The start-finish straight and infield at Chang International Circuit during the February 2018 MotoGP test."
  },
  {
    circuitSlug: "chang-international-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 450 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Thanapas.som",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Buriram_Airport_2020.jpg",
    credit: "Photo: Thanapas.som, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Buriram_Airport_2020.jpg" target="_blank" rel="noopener noreferrer">Thanapas.som</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Buriram_Airport_2020.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The low terminal building at Buriram Airport at dusk, with its Thai-script roof sign and lit entrance.",
    caption: "Buriram Airport terminal at dusk, 2020.",
    creditPage: true
  },
  {
    circuitSlug: "circuit-de-barcelona-catalunya",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Pere López",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Estaci%C3%B3_de_Montmel%C3%B3_P1180258.JPG",
    credit: "Photo: Pere López, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Estaci%C3%B3_de_Montmel%C3%B3_P1180258.JPG" target="_blank" rel="noopener noreferrer">Pere López</a>, via <a href="https://commons.wikimedia.org/wiki/File:Estaci%C3%B3_de_Montmel%C3%B3_P1180258.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "circuit-de-barcelona-catalunya",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Ank Kumar",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Barcelona,_Circuit_de_Catalunya_(Ank_kumar)_06.jpg",
    credit: "Photo: Ank Kumar, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Barcelona,_Circuit_de_Catalunya_(Ank_kumar)_06.jpg" target="_blank" rel="noopener noreferrer">Ank Kumar</a>, via <a href="https://commons.wikimedia.org/wiki/File:Barcelona,_Circuit_de_Catalunya_(Ank_kumar)_06.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "circuit-de-barcelona-catalunya",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "jtstewart",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:2024_Spanish_Grand_Prix_(53810942051).jpg",
    credit: "Photo: jtstewart, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:2024_Spanish_Grand_Prix_(53810942051).jpg" target="_blank" rel="noopener noreferrer">jtstewart</a>, via <a href="https://commons.wikimedia.org/wiki/File:2024_Spanish_Grand_Prix_(53810942051).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "circuit-de-barcelona-catalunya",
    slot: "photo-stand-main-grandstand-tribuna-principal",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Alberto-g-rovi",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Tribuna_principal-montmelo-2012.JPG",
    credit: "Photo: Alberto-g-rovi, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Tribuna_principal-montmelo-2012.JPG" target="_blank" rel="noopener noreferrer">Alberto-g-rovi</a>, via <a href="https://commons.wikimedia.org/wiki/File:Tribuna_principal-montmelo-2012.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    creditPage: true
  },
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
    credit: "Photo: Nic Redhead, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Le_Mans_Esses_at_night.jpg" target="_blank" rel="noopener noreferrer">Nic Redhead</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="license noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Le_Mans_Esses_at_night.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "circuit-de-monaco",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "CAPTAIN RAJU",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Monaco-Monte-Carlo_railway_station_in_2021.03.jpg",
    credit: "Photo: CAPTAIN RAJU, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Monaco-Monte-Carlo_railway_station_in_2021.03.jpg" target="_blank" rel="noopener noreferrer">CAPTAIN RAJU</a>, via <a href="https://commons.wikimedia.org/wiki/File:Monaco-Monte-Carlo_railway_station_in_2021.03.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "circuit-de-monaco",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Nick Karvounis",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Spring_time_in_Monte_Carlo,_Monaco_(Unsplash).jpg",
    credit: "Photo: Nick Karvounis, CC0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Spring_time_in_Monte_Carlo,_Monaco_(Unsplash).jpg" target="_blank" rel="noopener noreferrer">Nick Karvounis</a>, via <a href="https://commons.wikimedia.org/wiki/File:Spring_time_in_Monte_Carlo,_Monaco_(Unsplash).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0</a>',
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  {
    circuitSlug: "circuit-de-monaco",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Alexander Migl",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Fairmont_Hairpin_Monaco_IMG_1012.jpg",
    credit: "Photo: Alexander Migl, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Fairmont_Hairpin_Monaco_IMG_1012.jpg" target="_blank" rel="noopener noreferrer">Alexander Migl</a>, via <a href="https://commons.wikimedia.org/wiki/File:Fairmont_Hairpin_Monaco_IMG_1012.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "circuit-de-monaco",
    slot: "photo-stand-grandstand-k-tabac-port-hercule",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Alexander Migl",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Tabac_Curve_Monaco_IMG_1154.jpg",
    credit: "Photo: Alexander Migl, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Tabac_Curve_Monaco_IMG_1154.jpg" target="_blank" rel="noopener noreferrer">Alexander Migl</a>, via <a href="https://commons.wikimedia.org/wiki/File:Tabac_Curve_Monaco_IMG_1154.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    creditPage: true
  },
  {
    circuitSlug: "circuit-de-spa-francorchamps",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Japplemedia",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Station_Verviers-Centraal.jpg",
    credit: "Photo: Japplemedia, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Station_Verviers-Centraal.jpg" target="_blank" rel="noopener noreferrer">Japplemedia</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Station_Verviers-Centraal.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "circuit-de-spa-francorchamps",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "United Autosports",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:2022_4_Hours_of_Spa-Francorchamps_-_Circuit.jpg",
    credit:
      "Photo: United Autosports, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:2022_4_Hours_of_Spa-Francorchamps_-_Circuit.jpg" target="_blank" rel="noopener noreferrer">United Autosports</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:2022_4_Hours_of_Spa-Francorchamps_-_Circuit.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "circuit-de-spa-francorchamps",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Nathanael Majoros",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Spa-Francorchamps_overview.jpg",
    credit: "Photo: Nathanael Majoros, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Spa-Francorchamps_overview.jpg" target="_blank" rel="noopener noreferrer">Nathanael Majoros</a>, via <a href="https://commons.wikimedia.org/wiki/File:Spa-Francorchamps_overview.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "circuit-de-spa-francorchamps",
    slot: "photo-stand-gold-3-eau-rouge-raidillon",
    sizes: [
      { width: 800, height: 450 },
      { width: 1200, height: 675 }
    ],
    author: "ContextCreator",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Eau_Rouge_at_Spa_Francorchamps.jpg",
    credit: "Photo: ContextCreator, CC0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Eau_Rouge_at_Spa_Francorchamps.jpg" target="_blank" rel="noopener noreferrer">ContextCreator</a>, <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="license noopener noreferrer">CC0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Eau_Rouge_at_Spa_Francorchamps.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    licenceCheckedOn: "2026-12-18",
    alt: "Eau Rouge and Raidillon at Spa-Francorchamps with an empty track, the grandstand opposite and marshals beside the circuit.",
    caption:
      "Eau Rouge and Raidillon at Spa-Francorchamps with an empty track.",
    creditPage: true
  },
  {
    circuitSlug: "circuit-de-spa-francorchamps",
    slot: "photo-stand-gold-1-pit-straight",
    sizes: [
      { width: 800, height: 450 },
      { width: 1200, height: 675 }
    ],
    author: "ph-stop",
    sourcePageUrl: "https://www.flickr.com/photos/ph-stop/2851043587",
    credit: "Photo: ph-stop, CC BY-SA 2.0 (cropped), via Flickr",
    creditHtml:
      'Photo: <a href="https://www.flickr.com/photos/ph-stop/2851043587" target="_blank" rel="noopener noreferrer">ph-stop</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://www.flickr.com/photos/ph-stop/2851043587" target="_blank" rel="noopener noreferrer">Flickr</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    alt: "The covered Gold 1 grandstand opposite the pit lane at Spa-Francorchamps, full of fans, with crowds on the Raidillon hillside behind",
    caption:
      "Gold 1 grandstand opposite the pit lane at Spa-Francorchamps (2008).",
    creditPage: true
  },
  {
    circuitSlug: "circuit-gilles-villeneuve",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Jean Gagnon",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Station_Jean-Drapeau_05.jpg",
    credit: "Photo: Jean Gagnon, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Station_Jean-Drapeau_05.jpg" target="_blank" rel="noopener noreferrer">Jean Gagnon</a>, via <a href="https://commons.wikimedia.org/wiki/File:Station_Jean-Drapeau_05.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "circuit-gilles-villeneuve",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Hayden Soloviev",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Circuit_Gilles_Villeneuve_in_2026.jpg",
    credit: "Photo: Hayden Soloviev, CC BY 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Circuit_Gilles_Villeneuve_in_2026.jpg" target="_blank" rel="noopener noreferrer">Hayden Soloviev</a>, via <a href="https://commons.wikimedia.org/wiki/File:Circuit_Gilles_Villeneuve_in_2026.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "circuit-gilles-villeneuve",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Tsunami330",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Circuit_Gilles_Villeneuve_NAPA_200.JPG",
    credit: "Photo: Tsunami330, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Circuit_Gilles_Villeneuve_NAPA_200.JPG" target="_blank" rel="noopener noreferrer">Tsunami330</a>, via <a href="https://commons.wikimedia.org/wiki/File:Circuit_Gilles_Villeneuve_NAPA_200.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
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
    credit: "Photo: Steve (mrlaugh), CC BY-SA 2.0 (cropped), via Flickr",
    creditHtml:
      'Photo: <a href="https://www.flickr.com/photos/mrlaugh/11243782573" target="_blank" rel="noopener noreferrer">Steve (mrlaugh)</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://www.flickr.com/photos/mrlaugh/11243782573" target="_blank" rel="noopener noreferrer">Flickr</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    alt: "The packed Turn 15 Grandstand below the COTA Observation Tower at Circuit of the Americas, seen from Turn 12",
    caption:
      "Turn 15 Grandstand at Circuit of the Americas, with the COTA Observation Tower behind it, photographed from Turn 12 during the 2013 United States Grand Prix.",
    creditPage: true
  },
  {
    circuitSlug: "circuit-ricardo-tormo",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Elmundodelmotor",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Afici%C3%B3n_en_la_segunda_curva_en_ricardo_tormo.jpg",
    credit:
      "Photo: Elmundodelmotor, CC BY 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Afici%C3%B3n_en_la_segunda_curva_en_ricardo_tormo.jpg" target="_blank" rel="noopener noreferrer">Elmundodelmotor</a>, <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Afici%C3%B3n_en_la_segunda_curva_en_ricardo_tormo.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    alt: "Fans fill a grandstand above the second corner at Circuit Ricardo Tormo, with more stands curving around the track behind."
  },
  {
    circuitSlug: "circuit-zandvoort",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Sneeuwvlakte",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Station_Zandvoort_aan_Zee_(2022).jpg",
    credit: "Photo: Sneeuwvlakte, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Station_Zandvoort_aan_Zee_(2022).jpg" target="_blank" rel="noopener noreferrer">Sneeuwvlakte</a>, via <a href="https://commons.wikimedia.org/wiki/File:Station_Zandvoort_aan_Zee_(2022).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "circuit-zandvoort",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "dronepicr",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Circuit_Zandvoort_motorsport_race_track_in_the_Netherlands_(46940292845).jpg",
    credit: "Photo: dronepicr, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Circuit_Zandvoort_motorsport_race_track_in_the_Netherlands_(46940292845).jpg" target="_blank" rel="noopener noreferrer">dronepicr</a>, via <a href="https://commons.wikimedia.org/wiki/File:Circuit_Zandvoort_motorsport_race_track_in_the_Netherlands_(46940292845).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "circuit-zandvoort",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Steve Knight",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Zandvoort_motor_racing_circuit.jpg",
    credit: "Photo: Steve Knight, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Zandvoort_motor_racing_circuit.jpg" target="_blank" rel="noopener noreferrer">Steve Knight</a>, via <a href="https://commons.wikimedia.org/wiki/File:Zandvoort_motor_racing_circuit.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "circuito-de-jerez-angel-nieto",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "El Pantera",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Circuito_Jerez_-_20170528_140446.jpg",
    credit:
      "Photo: El Pantera, CC BY-SA 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Circuito_Jerez_-_20170528_140446.jpg" target="_blank" rel="noopener noreferrer">El Pantera</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Circuito_Jerez_-_20170528_140446.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The main straight, a grandstand and the control tower at Circuito de Jerez under a cloudy sky."
  },
  {
    circuitSlug: "fuji-speedway",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "MATSUOKA Kohei",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Fuji_Speedway_with_Mount_Fuji.jpg",
    credit: "Photo: MATSUOKA Kohei, CC BY 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Fuji_Speedway_with_Mount_Fuji.jpg" target="_blank" rel="noopener noreferrer">MATSUOKA Kohei</a>, <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Fuji_Speedway_with_Mount_Fuji.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    alt: "Snow-capped Mount Fuji rising behind the main grandstand and pit lane at Fuji Speedway, with a tall scoreboard tower to the left and fans along the catch fence.",
    caption: "Mount Fuji over the main grandstand at Fuji Speedway, May 2007."
  },
  {
    circuitSlug: "hungaroring",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "DavidivardiIL",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Ferenc_Liszt_International_Airport_Budapest.jpg",
    credit: "Photo: DavidivardiIL, CC BY 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Ferenc_Liszt_International_Airport_Budapest.jpg" target="_blank" rel="noopener noreferrer">DavidivardiIL</a>, via <a href="https://commons.wikimedia.org/wiki/File:Ferenc_Liszt_International_Airport_Budapest.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "hungaroring",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    alt: "Blue grandstand seating and the roofed pit building beside the track at the Hungaroring, seen from a grassy hillside with wooded hills beyond.",
    author: "VargaA",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Hungaroring_2020.jpg",
    credit: "Photo: VargaA, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Hungaroring_2020.jpg" target="_blank" rel="noopener noreferrer">VargaA</a>, via <a href="https://commons.wikimedia.org/wiki/File:Hungaroring_2020.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "hungaroring",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "LoMit",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Hungaroring_-_view_from_gate_3_09-2022.jpg",
    credit: "Photo: LoMit, CC BY 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Hungaroring_-_view_from_gate_3_09-2022.jpg" target="_blank" rel="noopener noreferrer">LoMit</a>, via <a href="https://commons.wikimedia.org/wiki/File:Hungaroring_-_view_from_gate_3_09-2022.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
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
    credit:
      "Photo: Michael Barera, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_May_2026_8.jpg" target="_blank" rel="noopener noreferrer">Michael Barera</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_May_2026_8.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The Indianapolis Motor Speedway infield road course and grandstands, seen from a spectator stand on a sunny May day."
  },
  {
    circuitSlug: "indianapolis-motor-speedway-road-course",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "tpsdave",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Indianapolis-motor-speedway-1848561.jpg",
    credit:
      "Photo: tpsdave, CC0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Indianapolis-motor-speedway-1848561.jpg" target="_blank" rel="noopener noreferrer">tpsdave</a>, <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Indianapolis-motor-speedway-1848561.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    alt: "Aerial view of Indianapolis Motor Speedway looking north, with the road course winding through the infield of the oval and grandstands along the main straight.",
    caption:
      "Indianapolis Motor Speedway from the air in 2016, with the road course inside the oval."
  },
  {
    circuitSlug: "istanbul-park",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "aveaoz",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Sabiha_Gokcen_Airport,_Metro_Entry.jpg",
    credit: "Photo: aveaoz, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Sabiha_Gokcen_Airport,_Metro_Entry.jpg" target="_blank" rel="noopener noreferrer">aveaoz</a>, via <a href="https://commons.wikimedia.org/wiki/File:Sabiha_Gokcen_Airport,_Metro_Entry.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "istanbul-park",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Adbar",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Istanbul_Park_aerial.jpg",
    credit: "Photo: Adbar, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Istanbul_Park_aerial.jpg" target="_blank" rel="noopener noreferrer">Adbar</a>, via <a href="https://commons.wikimedia.org/wiki/File:Istanbul_Park_aerial.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "istanbul-park",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Homonihilis",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Istanbul_park_turn_1_and_pit_lane_exit.JPG",
    credit: "Photo: Homonihilis, CC BY 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Istanbul_park_turn_1_and_pit_lane_exit.JPG" target="_blank" rel="noopener noreferrer">Homonihilis</a>, via <a href="https://commons.wikimedia.org/wiki/File:Istanbul_park_turn_1_and_pit_lane_exit.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/3.0" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>',
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0"
  },
  {
    circuitSlug: "jeddah-corniche-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "CAPTAIN RAJU",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:King_Abdulaziz_International_Airport_in_2022.01.jpg",
    credit: "Photo: CAPTAIN RAJU, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:King_Abdulaziz_International_Airport_in_2022.01.jpg" target="_blank" rel="noopener noreferrer">CAPTAIN RAJU</a>, via <a href="https://commons.wikimedia.org/wiki/File:King_Abdulaziz_International_Airport_in_2022.01.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "jeddah-corniche-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "OpenStreetMap contributors",
    sourcePageUrl: "https://www.openstreetmap.org/#map=16/21.6319/39.1044",
    credit:
      "Track layout: drawn from OpenStreetMap data, © OpenStreetMap contributors, ODbL",
    creditHtml:
      'Track layout: drawn from <a href="https://www.openstreetmap.org/#map=16/21.6319/39.1044" target="_blank" rel="noopener noreferrer">OpenStreetMap data</a>, © OpenStreetMap contributors, <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="license noopener noreferrer">ODbL</a>',
    licence: "ODbL",
    licenceUrl: "https://opendatacommons.org/licenses/odbl/",
    licenceCheckedOn: "2026-12-18",
    alt: "Line drawing of the Jeddah Corniche Circuit layout in warm copper tones.",
    caption:
      "Layout of the Jeddah Corniche Circuit, drawn from OpenStreetMap data."
  },
  {
    circuitSlug: "jeddah-corniche-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Ilmarry",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:MOSQUE-ON-WATER.jpg",
    credit: "Photo: Ilmarry, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:MOSQUE-ON-WATER.jpg" target="_blank" rel="noopener noreferrer">Ilmarry</a>, via <a href="https://commons.wikimedia.org/wiki/File:MOSQUE-ON-WATER.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "las-vegas-strip-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Another Believer",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Harry_Reid_International_Airport,_2025_-_01.jpg",
    credit: "Photo: Another Believer, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Harry_Reid_International_Airport,_2025_-_01.jpg" target="_blank" rel="noopener noreferrer">Another Believer</a>, via <a href="https://commons.wikimedia.org/wiki/File:Harry_Reid_International_Airport,_2025_-_01.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "las-vegas-strip-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Carol M. Highsmith",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Night_aerial_view,_Las_Vegas,_Nevada,_04649u.jpg",
    credit: "Photo: Carol M. Highsmith, public domain, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Night_aerial_view,_Las_Vegas,_Nevada,_04649u.jpg" target="_blank" rel="noopener noreferrer">Carol M. Highsmith</a>, via <a href="https://commons.wikimedia.org/wiki/File:Night_aerial_view,_Las_Vegas,_Nevada,_04649u.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://commons.wikimedia.org/wiki/File:Night_aerial_view,_Las_Vegas,_Nevada,_04649u.jpg" target="_blank" rel="noopener noreferrer">Public domain</a>',
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:Night_aerial_view,_Las_Vegas,_Nevada,_04649u.jpg"
  },
  {
    circuitSlug: "las-vegas-strip-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Notdjey",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Las_Vegas_by_night_2019_-_45946529144.jpg",
    credit: "Photo: Notdjey, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Las_Vegas_by_night_2019_-_45946529144.jpg" target="_blank" rel="noopener noreferrer">Notdjey</a>, via <a href="https://commons.wikimedia.org/wiki/File:Las_Vegas_by_night_2019_-_45946529144.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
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
    credit: "Photo: Trinidade, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG" target="_blank" rel="noopener noreferrer">Trinidade</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    licenceCheckedOn: "2026-12-18",
    alt: "Spectators in the roofed Main Grandstand look along the floodlit straight and pit lane at Lusail International Circuit at night.",
    caption:
      "Spectators in the roofed Main Grandstand look along the floodlit straight and pit lane at Losail, now Lusail, at night."
  },
  {
    circuitSlug: "madring",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Zarateman",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Madrid_-_Estaci%C3%B3n_de_Feria_de_Madrid_06.jpg",
    credit: "Photo: Zarateman, CC0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Madrid_-_Estaci%C3%B3n_de_Feria_de_Madrid_06.jpg" target="_blank" rel="noopener noreferrer">Zarateman</a>, <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Madrid_-_Estaci%C3%B3n_de_Feria_de_Madrid_06.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  {
    circuitSlug: "madring",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    alt: "The glass-fronted Feria de Madrid exhibition centre with rows of flags along its entrance and trees on both sides, seen across a road under a blue sky with thin cloud.",
    author: "Luis García",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:IFEMA_(Campo_de_las_Naciones)_01.jpg",
    credit: "Photo: Luis García, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:IFEMA_(Campo_de_las_Naciones)_01.jpg" target="_blank" rel="noopener noreferrer">Luis García</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:IFEMA_(Campo_de_las_Naciones)_01.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "madring",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 450 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Txemari. (Navarra)",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:IFEMA_(Madrid)_Espa%C3%B1a._(55009249127).jpg",
    credit: "Photo: Txemari. (Navarra), CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:IFEMA_(Madrid)_Espa%C3%B1a._(55009249127).jpg" target="_blank" rel="noopener noreferrer">Txemari. (Navarra)</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:IFEMA_(Madrid)_Espa%C3%B1a._(55009249127).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The glass-fronted IFEMA Madrid exhibition pavilion with its red logo and a large video screen, seen across a hedge and a slip road under a blue sky.",
    caption:
      "The IFEMA Madrid exhibition centre entrance, the complex that Madring is built around, November 2025.",
    creditPage: true
  },
  {
    circuitSlug: "madring",
    slot: "photo-overview-mobile",
    sizes: [{ width: 960, height: 1200 }],
    author: "Txemari. (Navarra)",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:IFEMA_(Madrid)_Espa%C3%B1a._(55009249127).jpg",
    credit: "Photo: Txemari. (Navarra), CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:IFEMA_(Madrid)_Espa%C3%B1a._(55009249127).jpg" target="_blank" rel="noopener noreferrer">Txemari. (Navarra)</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:IFEMA_(Madrid)_Espa%C3%B1a._(55009249127).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The glass-fronted IFEMA Madrid exhibition pavilion with its red logo and a large video screen, seen across a hedge and a slip road under a blue sky.",
    caption:
      "The IFEMA Madrid exhibition centre entrance, the complex that Madring is built around, November 2025."
  },
  {
    circuitSlug: "marina-bay-street-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "ZKang123",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:CC4_DT15_Promenade_MRT_Exit_C_20201026_153443.jpg",
    credit: "Photo: ZKang123, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:CC4_DT15_Promenade_MRT_Exit_C_20201026_153443.jpg" target="_blank" rel="noopener noreferrer">ZKang123</a>, via <a href="https://commons.wikimedia.org/wiki/File:CC4_DT15_Promenade_MRT_Exit_C_20201026_153443.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "marina-bay-street-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Dietmar Rabich",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Singapore_(SG),_View_from_Marina_Bay_Sands,_Singapore_Flyer_--_2019_--_4720.jpg",
    credit: "Photo: Dietmar Rabich, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Singapore_(SG),_View_from_Marina_Bay_Sands,_Singapore_Flyer_--_2019_--_4720.jpg" target="_blank" rel="noopener noreferrer">Dietmar Rabich</a>, via <a href="https://commons.wikimedia.org/wiki/File:Singapore_(SG),_View_from_Marina_Bay_Sands,_Singapore_Flyer_--_2019_--_4720.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "marina-bay-street-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Daniel Case",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Singapore_Grand_Prix_course_along_Marina_Bay_waterfront.jpg",
    credit: "Photo: Daniel Case, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Singapore_Grand_Prix_course_along_Marina_Bay_waterfront.jpg" target="_blank" rel="noopener noreferrer">Daniel Case</a>, via <a href="https://commons.wikimedia.org/wiki/File:Singapore_Grand_Prix_course_along_Marina_Bay_waterfront.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "marina-bay-street-circuit",
    slot: "photo-stand-marina-bay-grandstand-zone-1-all-zone",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Calistemon",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Marina_Bay_Street_Circuit_Grand_Stand.JPG",
    credit: "Photo: Calistemon, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Marina_Bay_Street_Circuit_Grand_Stand.JPG" target="_blank" rel="noopener noreferrer">Calistemon</a>, via <a href="https://commons.wikimedia.org/wiki/File:Marina_Bay_Street_Circuit_Grand_Stand.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    creditPage: true
  },
  {
    circuitSlug: "marina-bay-street-circuit",
    slot: "photo-stand-padang-a-padang-b-grandstands-zone-4",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Choo Yut Shing",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Singapore_Grand_Prix_F1_Race_(53186252033).jpg",
    credit: "Photo: Choo Yut Shing, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Singapore_Grand_Prix_F1_Race_(53186252033).jpg" target="_blank" rel="noopener noreferrer">Choo Yut Shing</a>, via <a href="https://commons.wikimedia.org/wiki/File:Singapore_Grand_Prix_F1_Race_(53186252033).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    creditPage: true
  },
  {
    circuitSlug: "miami-international-autodrome",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Quintin Soloviev",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Aerial_view_of_Miami_International_Airport_in_2026.jpg",
    credit: "Photo: Quintin Soloviev, CC BY 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Aerial_view_of_Miami_International_Airport_in_2026.jpg" target="_blank" rel="noopener noreferrer">Quintin Soloviev</a>, via <a href="https://commons.wikimedia.org/wiki/File:Aerial_view_of_Miami_International_Airport_in_2026.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "miami-international-autodrome",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Bobak Ha'Eri",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:2026-0119_CFP_NCG_pregame_view_-_exterior.jpeg",
    credit:
      "Photo: Bobak Ha'Eri, CC BY 3.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:2026-0119_CFP_NCG_pregame_view_-_exterior.jpeg" target="_blank" rel="noopener noreferrer">Bobak Ha\'Eri</a>, <a href="https://creativecommons.org/licenses/by/3.0" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:2026-0119_CFP_NCG_pregame_view_-_exterior.jpeg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    alt: "Hard Rock Stadium in Miami Gardens under its white canopy roof, seen across the paved apron outside, with palm trees and a cloudy sky.",
    caption:
      "Hard Rock Stadium, which the Miami International Autodrome runs around, in January 2026."
  },
  {
    circuitSlug: "miami-international-autodrome",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "CBP Photography",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:200127-H-PX819-0092.jpg",
    credit: "Photo: CBP Photography, public domain, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:200127-H-PX819-0092.jpg" target="_blank" rel="noopener noreferrer">CBP Photography</a>, via <a href="https://commons.wikimedia.org/wiki/File:200127-H-PX819-0092.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://commons.wikimedia.org/wiki/File:200127-H-PX819-0092.jpg" target="_blank" rel="noopener noreferrer">Public domain</a>',
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:200127-H-PX819-0092.jpg"
  },
  {
    circuitSlug: "misano-world-circuit-marco-simoncelli",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Enrico Siboni",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Misano_World_Circuit_Panoramica_(Misano_Adriatico).jpg",
    credit:
      "Photo: Enrico Siboni, CC BY-SA 3.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Misano_World_Circuit_Panoramica_(Misano_Adriatico).jpg" target="_blank" rel="noopener noreferrer">Enrico Siboni</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Misano_World_Circuit_Panoramica_(Misano_Adriatico).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    alt: "A wide view across Misano World Circuit, with the track, floodlight masts and hills in the distance."
  },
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
    credit: "Photo: Abasaa, public domain, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Super_Speedway_(Twin_Ring_Motegi)_01.JPG" target="_blank" rel="noopener noreferrer">Abasaa</a>, via <a href="https://commons.wikimedia.org/wiki/File:Super_Speedway_(Twin_Ring_Motegi)_01.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://commons.wikimedia.org/wiki/File:Super_Speedway_(Twin_Ring_Motegi)_01.JPG" target="_blank" rel="noopener noreferrer">Public domain</a>',
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:Super_Speedway_(Twin_Ring_Motegi)_01.JPG",
    alt: "Empty orange grandstand seats looking across the banked oval at Mobility Resort Motegi to the pit building and wooded hills beyond.",
    caption:
      "The oval at Mobility Resort Motegi, seen from the main grandstand in November 2020. MotoGP races on the venue's road course."
  },
  {
    circuitSlug: "motorland-aragon",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Willtron",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Motorland_Arag%C3%B3n,_recta_principal.jpg",
    credit:
      "Photo: Willtron, CC BY-SA 3.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Motorland_Arag%C3%B3n,_recta_principal.jpg" target="_blank" rel="noopener noreferrer">Willtron</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Motorland_Arag%C3%B3n,_recta_principal.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    alt: "The main straight at MotorLand Aragón seen from the pit wall, with the start gantry and grandstands ahead."
  },
  {
    circuitSlug: "nashville-superspeedway",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Eddie Maloney",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:EM_NASHVILLE_SUPERSPEEDWAY_(3283565118).jpg",
    credit:
      "Photo: Eddie Maloney, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:EM_NASHVILLE_SUPERSPEEDWAY_(3283565118).jpg" target="_blank" rel="noopener noreferrer">Eddie Maloney</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:EM_NASHVILLE_SUPERSPEEDWAY_(3283565118).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    alt: "The grandstand at Nashville Superspeedway, with its glass-fronted tower and rows of floodlight masts, seen across brown grass under an overcast sky.",
    caption: "The grandstand at Nashville Superspeedway, February 2009."
  },
  {
    circuitSlug: "pertamina-mandalika-international-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Box Repsol",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Turn_10_Mandalika_International_Circuit.jpg",
    credit: "Photo: Box Repsol, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Turn_10_Mandalika_International_Circuit.jpg" target="_blank" rel="noopener noreferrer">Box Repsol</a>, via <a href="https://commons.wikimedia.org/wiki/File:Turn_10_Mandalika_International_Circuit.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "petronas-sepang-international-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Craig",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:KLIA_MTB%26Tower.jpg",
    credit: "Photo: Craig, public domain, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:KLIA_MTB%26Tower.jpg" target="_blank" rel="noopener noreferrer">Craig</a>, via <a href="https://commons.wikimedia.org/wiki/File:KLIA_MTB%26Tower.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://commons.wikimedia.org/wiki/File:KLIA_MTB%26Tower.jpg" target="_blank" rel="noopener noreferrer">Public domain</a>',
    licence: "Public domain",
    licenceUrl: "https://commons.wikimedia.org/wiki/File:KLIA_MTB%26Tower.jpg"
  },
  {
    circuitSlug: "petronas-sepang-international-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Postmortem",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Sepang_tribune.jpg",
    credit: "Photo: Postmortem, public domain, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Sepang_tribune.jpg" target="_blank" rel="noopener noreferrer">Postmortem</a>, via <a href="https://commons.wikimedia.org/wiki/File:Sepang_tribune.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://commons.wikimedia.org/wiki/File:Sepang_tribune.jpg" target="_blank" rel="noopener noreferrer">Public domain</a>',
    licence: "Public domain",
    licenceUrl: "https://commons.wikimedia.org/wiki/File:Sepang_tribune.jpg"
  },
  {
    circuitSlug: "petronas-sepang-international-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "mondayblues",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Sepang_International_Circuit.JPG",
    credit: "Photo: mondayblues, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Sepang_International_Circuit.JPG" target="_blank" rel="noopener noreferrer">mondayblues</a>, via <a href="https://commons.wikimedia.org/wiki/File:Sepang_International_Circuit.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "phillip-island-grand-prix-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Tom Reynolds",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Gardner_Straight_at_Phillip_Island_GP_Circuit_(16230483074).jpg",
    credit: "Photo: Tom Reynolds, CC BY 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Gardner_Straight_at_Phillip_Island_GP_Circuit_(16230483074).jpg" target="_blank" rel="noopener noreferrer">Tom Reynolds</a>, <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Gardner_Straight_at_Phillip_Island_GP_Circuit_(16230483074).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    alt: "Gardner Straight at Phillip Island Grand Prix Circuit on a sunny day, with the empty track and pit lane leading to the control tower and pit building."
  },
  {
    circuitSlug: "red-bull-ring",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Robert Kropf",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:2022-04-21_Knittelfeld_Bahnhof4.jpg",
    credit: "Photo: Robert Kropf, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:2022-04-21_Knittelfeld_Bahnhof4.jpg" target="_blank" rel="noopener noreferrer">Robert Kropf</a>, via <a href="https://commons.wikimedia.org/wiki/File:2022-04-21_Knittelfeld_Bahnhof4.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "red-bull-ring",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Vanessa Machelett",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Luftaufnahme_(c)Red_Bull_Ring.jpg",
    credit: "Photo: Vanessa Machelett, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Luftaufnahme_(c)Red_Bull_Ring.jpg" target="_blank" rel="noopener noreferrer">Vanessa Machelett</a>, via <a href="https://commons.wikimedia.org/wiki/File:Luftaufnahme_(c)Red_Bull_Ring.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "red-bull-ring",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "United Autosports",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Ua-elms-rbr-2018-119.jpg",
    credit: "Photo: United Autosports, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Ua-elms-rbr-2018-119.jpg" target="_blank" rel="noopener noreferrer">United Autosports</a>, via <a href="https://commons.wikimedia.org/wiki/File:Ua-elms-rbr-2018-119.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "sachsenring",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Carsten Steger",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Aerial_image_of_Sachsenring_(view_from_the_southwest).jpg",
    credit:
      "Photo: Carsten Steger, CC BY-SA 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Aerial_image_of_Sachsenring_(view_from_the_southwest).jpg" target="_blank" rel="noopener noreferrer">Carsten Steger</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Aerial_image_of_Sachsenring_(view_from_the_southwest).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    licenceCheckedOn: "2026-12-15",
    alt: "Aerial view of the Sachsenring from the southwest, with the track looping around the paddock and the town of Hohenstein-Ernstthal beyond."
  },
  {
    circuitSlug: "shanghai-international-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "4084470 0.smil",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Exit_No._5_of_Shanghai_Circuit_Sta._of_Line_11_20250330.jpg",
    credit: "Photo: 4084470 0.smil, CC BY 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Exit_No._5_of_Shanghai_Circuit_Sta._of_Line_11_20250330.jpg" target="_blank" rel="noopener noreferrer">4084470 0.smil</a>, via <a href="https://commons.wikimedia.org/wiki/File:Exit_No._5_of_Shanghai_Circuit_Sta._of_Line_11_20250330.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "shanghai-international-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Ericbenjaming",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:RTT_2018.jpg",
    credit: "Photo: Ericbenjaming, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:RTT_2018.jpg" target="_blank" rel="noopener noreferrer">Ericbenjaming</a>, via <a href="https://commons.wikimedia.org/wiki/File:RTT_2018.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "shanghai-international-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "CyberCop",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Formula_1_Circuit_(Shanghai)_-_panoramio.jpg",
    credit: "Photo: CyberCop, CC BY 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Formula_1_Circuit_(Shanghai)_-_panoramio.jpg" target="_blank" rel="noopener noreferrer">CyberCop</a>, via <a href="https://commons.wikimedia.org/wiki/File:Formula_1_Circuit_(Shanghai)_-_panoramio.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/3.0" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>',
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0"
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "mattbuck",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Northampton_railway_station_MMB_10.jpg",
    credit: "Photo: mattbuck, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Northampton_railway_station_MMB_10.jpg" target="_blank" rel="noopener noreferrer">mattbuck</a>, via <a href="https://commons.wikimedia.org/wiki/File:Northampton_railway_station_MMB_10.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Supermac1961",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:The_Silverstone_%27Wing%27_as_seen_from_the_Porsche_Experience_Centre_-_Flickr_-_Supermac1961.jpg",
    credit: "Photo: Supermac1961, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:The_Silverstone_%27Wing%27_as_seen_from_the_Porsche_Experience_Centre_-_Flickr_-_Supermac1961.jpg" target="_blank" rel="noopener noreferrer">Supermac1961</a>, via <a href="https://commons.wikimedia.org/wiki/File:The_Silverstone_%27Wing%27_as_seen_from_the_Porsche_Experience_Centre_-_Flickr_-_Supermac1961.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    licenceCheckedOn: "2026-12-18",
    alt: "The Silverstone Wing building seen across the infield under a blue sky.",
    caption:
      "The Silverstone Wing building seen across the infield under a blue sky."
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Jen Ross",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Silverstone,_British_GP_2021_(51349999834).jpg",
    credit: "Photo: Jen Ross, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Silverstone,_British_GP_2021_(51349999834).jpg" target="_blank" rel="noopener noreferrer">Jen Ross</a>, via <a href="https://commons.wikimedia.org/wiki/File:Silverstone,_British_GP_2021_(51349999834).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-stand-abbey-a-b",
    sizes: [
      { width: 800, height: 533 },
      { width: 1198, height: 799 }
    ],
    author: "Ian S",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Stand_at_Abbey,_Silverstone_-_geograph.org.uk_-_4591009.jpg",
    credit: "Photo: Ian S, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Stand_at_Abbey,_Silverstone_-_geograph.org.uk_-_4591009.jpg" target="_blank" rel="noopener noreferrer">Ian S</a>, via <a href="https://commons.wikimedia.org/wiki/File:Stand_at_Abbey,_Silverstone_-_geograph.org.uk_-_4591009.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    creditPage: true
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-stand-becketts",
    sizes: [
      { width: 800, height: 533 },
      { width: 1198, height: 799 }
    ],
    author: "Ian S",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Becketts_Stand_at_Becketts_Corner,_Silverstone_-_geograph.org.uk_-_4588294.jpg",
    credit: "Photo: Ian S, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Becketts_Stand_at_Becketts_Corner,_Silverstone_-_geograph.org.uk_-_4588294.jpg" target="_blank" rel="noopener noreferrer">Ian S</a>, via <a href="https://commons.wikimedia.org/wiki/File:Becketts_Stand_at_Becketts_Corner,_Silverstone_-_geograph.org.uk_-_4588294.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    creditPage: true
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-stand-club-corner-b-c",
    sizes: [
      { width: 800, height: 533 },
      { width: 1198, height: 799 }
    ],
    author: "Ian S",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Club_Corner_Stand_at_Silverstone_-_geograph.org.uk_-_4589977.jpg",
    credit: "Photo: Ian S, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Club_Corner_Stand_at_Silverstone_-_geograph.org.uk_-_4589977.jpg" target="_blank" rel="noopener noreferrer">Ian S</a>, via <a href="https://commons.wikimedia.org/wiki/File:Club_Corner_Stand_at_Silverstone_-_geograph.org.uk_-_4589977.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    creditPage: true
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-stand-copse-a-b-c",
    sizes: [
      { width: 800, height: 533 },
      { width: 1198, height: 799 }
    ],
    author: "Ian S",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Copse_A_Stand,_Silverstone_-_geograph.org.uk_-_4586496.jpg",
    credit: "Photo: Ian S, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Copse_A_Stand,_Silverstone_-_geograph.org.uk_-_4586496.jpg" target="_blank" rel="noopener noreferrer">Ian S</a>, via <a href="https://commons.wikimedia.org/wiki/File:Copse_A_Stand,_Silverstone_-_geograph.org.uk_-_4586496.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    creditPage: true
  },
  {
    circuitSlug:
      "streets-of-washington-temporary-circuit-around-the-national-mall",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Sgt. 1st Class Curt Loter",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Freedom_250_Grand_Prix_9884082.jpg",
    credit:
      "Photo: Sgt. 1st Class Curt Loter, public domain, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Freedom_250_Grand_Prix_9884082.jpg" target="_blank" rel="noopener noreferrer">Sgt. 1st Class Curt Loter</a>, via <a href="https://commons.wikimedia.org/wiki/File:Freedom_250_Grand_Prix_9884082.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://commons.wikimedia.org/wiki/File:Freedom_250_Grand_Prix_9884082.jpg" target="_blank" rel="noopener noreferrer">Public domain</a>',
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:Freedom_250_Grand_Prix_9884082.jpg",
    alt: "A silver IndyCar with red stripes and white stars at the front of a line of race cars on a city street, with the dome of the U.S. Capitol beyond the catch fencing.",
    caption:
      "IndyCars on the Streets of Washington circuit at the Freedom 250 Grand Prix, August 23, 2026."
  },
  {
    circuitSlug: "suzuka-international-racing-course",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Pksois23",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Suzuka_circuit_ino_station_2026.jpg",
    credit: "Photo: Pksois23, CC0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Suzuka_circuit_ino_station_2026.jpg" target="_blank" rel="noopener noreferrer">Pksois23</a>, via <a href="https://commons.wikimedia.org/wiki/File:Suzuka_circuit_ino_station_2026.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0</a>',
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  {
    circuitSlug: "suzuka-international-racing-course",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Wata0929",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Suzukacircuit_main-straight.jpg",
    credit: "Photo: Wata0929, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Suzukacircuit_main-straight.jpg" target="_blank" rel="noopener noreferrer">Wata0929</a>, via <a href="https://commons.wikimedia.org/wiki/File:Suzukacircuit_main-straight.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "suzuka-international-racing-course",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Morio",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Suzuka_Circuit_11th_corner_Hairpin_2011.jpg",
    credit: "Photo: Morio, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Suzuka_Circuit_11th_corner_Hairpin_2011.jpg" target="_blank" rel="noopener noreferrer">Morio</a>, via <a href="https://commons.wikimedia.org/wiki/File:Suzuka_Circuit_11th_corner_Hairpin_2011.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "suzuka-international-racing-course",
    slot: "photo-stand-grandstand-v2-main-straight",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "gundam2345",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:%E9%88%B4%E9%B9%BF%E3%82%B5%E3%83%BC%E3%82%AD%E3%83%83%E3%83%88_-_panoramio_-_gundam2345_(3).jpg",
    credit: "Photo: gundam2345, CC BY 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:%E9%88%B4%E9%B9%BF%E3%82%B5%E3%83%BC%E3%82%AD%E3%83%83%E3%83%88_-_panoramio_-_gundam2345_(3).jpg" target="_blank" rel="noopener noreferrer">gundam2345</a>, via <a href="https://commons.wikimedia.org/wiki/File:%E9%88%B4%E9%B9%BF%E3%82%B5%E3%83%BC%E3%82%AD%E3%83%83%E3%83%88_-_panoramio_-_gundam2345_(3).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/3.0" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>',
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    creditPage: true
  },
  {
    circuitSlug: "tempelhof-airport-street-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Martin Kraft",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Tempelhof_Radarturm.jpg",
    credit:
      "Photo: Martin Kraft, CC BY-SA 3.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Tempelhof_Radarturm.jpg" target="_blank" rel="noopener noreferrer">Martin Kraft</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Tempelhof_Radarturm.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    alt: "The radar tower and terminal building of the former Tempelhof Airport in Berlin, seen across the open airfield."
  },
  {
    circuitSlug: "tokyo-street-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Morio",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Tokyo_Big_Sight_2024_Tokyo_e-Prix_noon_1.jpg",
    credit:
      "Photo: Morio, CC BY-SA 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Tokyo_Big_Sight_2024_Tokyo_e-Prix_noon_1.jpg" target="_blank" rel="noopener noreferrer">Morio</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Tokyo_Big_Sight_2024_Tokyo_e-Prix_noon_1.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The inverted-pyramid conference tower of Tokyo Big Sight, with visitors below during the 2024 Tokyo E-Prix."
  },
  {
    circuitSlug: "yas-marina-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Oleg Yunakov",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Zayed_International_Airport_-_01.jpg",
    credit: "Photo: Oleg Yunakov, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Zayed_International_Airport_-_01.jpg" target="_blank" rel="noopener noreferrer">Oleg Yunakov</a>, via <a href="https://commons.wikimedia.org/wiki/File:Zayed_International_Airport_-_01.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "yas-marina-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Pi3.124",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:YasMarina2.jpeg",
    credit: "Photo: Pi3.124, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:YasMarina2.jpeg" target="_blank" rel="noopener noreferrer">Pi3.124</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:YasMarina2.jpeg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    licenceCheckedOn: "2026-12-18",
    alt: "The empty start/finish straight and pit building at Yas Marina Circuit, with the start lights overhead and the Yas Marina hotel tower behind.",
    caption:
      "The empty start/finish straight and pit building at Yas Marina Circuit, with the Yas Marina hotel tower behind."
  },
  {
    circuitSlug: "yas-marina-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Jamie C2009",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:GP2_2011_Final_Abu_Dhabi_008.jpg",
    credit: "Photo: Jamie C2009, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:GP2_2011_Final_Abu_Dhabi_008.jpg" target="_blank" rel="noopener noreferrer">Jamie C2009</a>, via <a href="https://commons.wikimedia.org/wiki/File:GP2_2011_Final_Abu_Dhabi_008.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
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
    credit: "Photo: Algont, CC BY-SA 3.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:TT-circuit-Assen0605.jpg" target="_blank" rel="noopener noreferrer">Algont</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="license noopener noreferrer">CC BY-SA 3.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:TT-circuit-Assen0605.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    alt: "The wave-roofed main grandstand at TT Circuit Assen with its blue, white and orange seats, and a few motorcycles on the track in front.",
    caption:
      "The main grandstand at TT Circuit Assen, seen during a 2006 training session."
  },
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
    credit: "Photo: Yu Chu Chin, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:The_Pit_Straight_at_the_2026_Adelaide_Grand_Final_-_12.jpg" target="_blank" rel="noopener noreferrer">Yu Chu Chin</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:The_Pit_Straight_at_the_2026_Adelaide_Grand_Final_-_12.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    licenceCheckedOn: "2026-12-15",
    alt: "The pit building at the Adelaide Street Circuit, with spectators on the grandstand in front of its glass suites and ADELAIDE signs along the upper tier, under a blue sky with scattered cloud.",
    caption:
      "The pit building on the pit straight at the Adelaide Street Circuit, during the 2026 Adelaide Grand Final."
  },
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
    credit:
      "Photo: Boaventuravinicius, CC BY 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_Internacional_Ayrton_Senna_(Goi%C3%A2nia)-MOTO_GP_2026.jpg" target="_blank" rel="noopener noreferrer">Boaventuravinicius</a>, <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_Internacional_Ayrton_Senna_(Goi%C3%A2nia)-MOTO_GP_2026.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    licenceCheckedOn: "2026-12-15",
    alt: "A MotoGP podium celebration on the track at the Autódromo Internacional Ayrton Senna in Goiânia, with teams lined up beside the podium, a service road of trucks behind and grandstands across the infield.",
    caption: "A MotoGP podium celebration at Goiânia, March 2026."
  },
  {
    circuitSlug: "circuito-del-jarama",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Benjamín Núñez González",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Jornada_de_puertas_abiertas,_Circuito_del_Jarama,_Madrid,_Espa%C3%B1a,_2016_02.jpg",
    credit:
      "Photo: Benjamín Núñez González, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Jornada_de_puertas_abiertas,_Circuito_del_Jarama,_Madrid,_Espa%C3%B1a,_2016_02.jpg" target="_blank" rel="noopener noreferrer">Benjamín Núñez González</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Jornada_de_puertas_abiertas,_Circuito_del_Jarama,_Madrid,_Espa%C3%B1a,_2016_02.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    licenceCheckedOn: "2026-12-15",
    alt: "The main straight at Circuito del Jarama, looking down the track under a blue Hyundai gantry, with the pit building and its glazed control tower on the right and cars on the track ahead.",
    caption:
      "The main straight at Circuito del Jarama during the circuit's open day, October 2016."
  },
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
    credit: "Photo: Matt Buck, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:IMGP7221_(51541219852).jpg" target="_blank" rel="noopener noreferrer">Matt Buck</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:IMGP7221_(51541219852).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    licenceCheckedOn: "2026-12-15",
    alt: "A Formula E car on the outdoor section of the ExCeL London Circuit, below the grandstand that runs along the outside of the ExCeL building, with the DLR tracks alongside.",
    caption: "The London E-Prix circuit outside the ExCeL building, July 2021."
  },
  {
    circuitSlug: "sao-paulo-street-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Deni Williams",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:S%C3%A3o_Paulo_Indy_300_(2010).jpg",
    credit: "Photo: Deni Williams, CC BY 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:S%C3%A3o_Paulo_Indy_300_(2010).jpg" target="_blank" rel="noopener noreferrer">Deni Williams</a>, <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:S%C3%A3o_Paulo_Indy_300_(2010).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    licenceCheckedOn: "2026-12-15",
    alt: "Indy cars racing along the Anhembi Sambadrome in São Paulo, its grandstands packed with spectators, seen from the grandstand opposite.",
    caption: "The São Paulo Indy 300 on the Anhembi Sambadrome, March 2010."
  }
]

export function circuitPhotoSrc(
  photo: Pick<CircuitPhoto, "circuitSlug" | "slot"> &
    Partial<Pick<CircuitPhoto, "sizes">>,
  width: number
): string {
  const file =
    photo.sizes?.find(size => size.width === width)?.file ??
    `${photo.slot}-${width}.webp`
  return `/images/circuits/${photo.circuitSlug}/${file}`
}

export function circuitPhotoSrcSet(photo: CircuitPhoto): string {
  return photo.sizes
    .map(size => `${circuitPhotoSrc(photo, size.width)} ${size.width}w`)
    .join(", ")
}

export function findCircuitPhoto(
  circuitSlug: string,
  slot: CircuitPhotoSlot
): CircuitPhoto | null {
  return (
    CIRCUIT_PHOTOS.find(
      photo => photo.circuitSlug === circuitSlug && photo.slot === slot
    ) ?? null
  )
}

export function nightHeroPhoto(photo: CircuitPhoto): NightHeroPhoto | null {
  const { mobile, alt } = photo
  const size = photo.sizes[0]
  if (!photo.night || !mobile || !alt || !size) return null
  return {
    src: circuitPhotoSrc(photo, size.width),
    srcSet: circuitPhotoSrcSet(photo),
    width: size.width,
    height: size.height,
    alt,
    creditHtml: photo.creditHtml,
    mobile: {
      src: `/images/circuits/${photo.circuitSlug}/${mobile.file}`,
      width: mobile.width,
      height: mobile.height
    }
  }
}

/** The night photograph a race page opens with, when one is filed for it. */
export function raceNightHero(
  raceSlug: string | null | undefined
): NightHeroPhoto | null {
  const photo = CIRCUIT_PHOTOS.find(entry =>
    entry.racePages?.some(race => race.slug === raceSlug)
  )
  return photo ? nightHeroPhoto(photo) : null
}
