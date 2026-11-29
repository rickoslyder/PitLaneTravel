/**
 * Licensed circuit photographs for the circuit hubs.
 *
 * Files live in public/images/circuits/<circuit slug>/<slot>-<width>.webp.
 * `credit` is the visible credit line and must be shown wherever the photo is
 * shown (CC BY and CC BY-SA require attribution). Generated from the photo
 * manifest; edit there and regenerate rather than by hand.
 */

export type CircuitPhotoSlot =
  | "photo-hero"
  | "photo-overview"
  | "photo-getting-there"
  | `photo-stand-${string}`

export type CircuitPhoto = {
  circuitSlug: string
  slot: CircuitPhotoSlot
  /** Available widths, smallest first. Height is for the same width. */
  sizes: readonly { width: number; height: number }[]
  credit: string
  licence: string
  licenceUrl: string
}

export const CIRCUIT_PHOTOS: readonly CircuitPhoto[] = [
  {
    circuitSlug: "albert-park-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Philip Mallis, CC BY-SA 2.0, via Wikimedia Commons",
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
    credit: "Photo: Chris Phutully, CC BY 2.0, via Wikimedia Commons",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "albert-park-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Bob T, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "autodromo-hermanos-rodriguez",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: ProtoplasmaKid, CC BY-SA 4.0, via Wikimedia Commons",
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
    credit: "Photo: ProtoplasmaKid, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "autodromo-hermanos-rodriguez",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: ProtoplasmaKid, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "autodromo-hermanos-rodriguez",
    slot: "photo-stand-foro-sol-norte-grandstand-15-brown-zone-zona-cafe-stadium-section",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Rivera0997, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "autodromo-jose-carlos-pace",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Geogast, CC BY 4.0, via Wikimedia Commons",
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
    credit: "Photo: ProtoplasmaKid, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "autodromo-jose-carlos-pace",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Boaventuravinicius, CC BY 4.0, via Wikimedia Commons",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "autodromo-nazionale-monza",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: DeCampo94, CC BY-SA 3.0, via Wikimedia Commons",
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
    credit: "Photo: Danysan1, CC0, via Wikimedia Commons",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  {
    circuitSlug: "autodromo-nazionale-monza",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Gzzz, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "bahrain-international-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Dobroš, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "bahrain-international-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    credit: "Photo: Derek Morrison, CC BY 2.0, via Wikimedia Commons",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "bahrain-international-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Sjrake, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "bahrain-international-circuit",
    slot: "photo-stand-main-grandstand",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Andrew Griffith, CC BY 2.0, via Wikimedia Commons",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "baku-city-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Aleksandr Zykov, CC BY-SA 2.0, via Wikimedia Commons",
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
    credit: "Photo: President.az, CC BY 4.0, via Wikimedia Commons",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "baku-city-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: President.az, CC BY 4.0, via Wikimedia Commons",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "circuit-de-barcelona-catalunya",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Pere López, CC BY-SA 3.0, via Wikimedia Commons",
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
    credit: "Photo: Ank Kumar, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "circuit-de-barcelona-catalunya",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: jtstewart, CC BY-SA 2.0, via Wikimedia Commons",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "circuit-de-barcelona-catalunya",
    slot: "photo-stand-main-grandstand-tribuna-principal",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Alberto-g-rovi, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "circuit-de-monaco",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: CAPTAIN RAJU, CC BY-SA 4.0, via Wikimedia Commons",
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
    credit: "Photo: Nick Karvounis, CC0, via Wikimedia Commons",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  {
    circuitSlug: "circuit-de-monaco",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Alexander Migl, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "circuit-de-monaco",
    slot: "photo-stand-grandstand-k-tabac-port-hercule",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Alexander Migl, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "circuit-de-spa-francorchamps",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Japplemedia, CC BY-SA 4.0, via Wikimedia Commons",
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
    credit: "Photo: United Autosports, CC BY-SA 2.0, via Wikimedia Commons",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "circuit-de-spa-francorchamps",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Nathanael Majoros, CC BY-SA 2.0, via Wikimedia Commons",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "circuit-gilles-villeneuve",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Jean Gagnon, CC BY-SA 4.0, via Wikimedia Commons",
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
    credit: "Photo: Hayden Soloviev, CC BY 4.0, via Wikimedia Commons",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "circuit-gilles-villeneuve",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Tsunami330, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "circuit-of-the-americas",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Larry D. Moore, CC BY 4.0, via Wikimedia Commons",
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
    credit: "Photo: Zach Catanzareti Photo, CC BY 2.0, via Wikimedia Commons",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "circuit-of-the-americas",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: United Autosports, CC BY-SA 2.0, via Wikimedia Commons",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "circuit-zandvoort",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Sneeuwvlakte, CC BY-SA 4.0, via Wikimedia Commons",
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
    credit: "Photo: dronepicr, CC BY 2.0, via Wikimedia Commons",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "circuit-zandvoort",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Steve Knight, CC BY 2.0, via Wikimedia Commons",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "hungaroring",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: DavidivardiIL, CC BY 4.0, via Wikimedia Commons",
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
    credit: "Photo: VargaA, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "hungaroring",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: LoMit, CC BY 4.0, via Wikimedia Commons",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "hungaroring",
    slot: "photo-stand-hungaroring-grandstand-formerly-super-gold",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Ank Kumar, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "istanbul-park",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: aveaoz, CC BY-SA 4.0, via Wikimedia Commons",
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
    credit: "Photo: Adbar, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "istanbul-park",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Homonihilis, CC BY 3.0, via Wikimedia Commons",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0"
  },
  {
    circuitSlug: "jeddah-corniche-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: CAPTAIN RAJU, CC BY-SA 4.0, via Wikimedia Commons",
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
    credit: "Photo: Irfan Rahat via Pexels",
    licence: "Pexels License",
    licenceUrl: "https://www.pexels.com/license/"
  },
  {
    circuitSlug: "jeddah-corniche-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Ilmarry, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "las-vegas-strip-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Another Believer, CC BY-SA 4.0, via Wikimedia Commons",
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
    credit: "Photo: Carol M. Highsmith, public domain, via Wikimedia Commons",
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:Night_aerial_view,_Las_Vegas,_Nevada,_04649u.jpg"
  },
  {
    circuitSlug: "las-vegas-strip-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Notdjey, CC BY 2.0, via Wikimedia Commons",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "lusail-international-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit:
      "Photo: Arne Müseler / www.arne-mueseler.com, CC BY-SA 3.0 de, via Wikimedia Commons",
    licence: "CC BY-SA 3.0 de",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/de/deed.en"
  },
  {
    circuitSlug: "lusail-international-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    credit: "Photo: Trinidade, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "lusail-international-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Trinidade, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "lusail-international-circuit",
    slot: "photo-stand-main-grandstand-zones-a-f-main-straight",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Trinidade, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "madring",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Zarateman, CC0, via Wikimedia Commons",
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
    credit: "Photo: Luis García, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "marina-bay-street-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: ZKang123, CC BY-SA 4.0, via Wikimedia Commons",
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
    credit: "Photo: Dietmar Rabich, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "marina-bay-street-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Daniel Case, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "marina-bay-street-circuit",
    slot: "photo-stand-marina-bay-grandstand-zone-1-all-zone",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Calistemon, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "marina-bay-street-circuit",
    slot: "photo-stand-padang-a-padang-b-grandstands-zone-4",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Choo Yut Shing, CC BY 2.0, via Wikimedia Commons",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "miami-international-autodrome",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Quintin Soloviev, CC BY 4.0, via Wikimedia Commons",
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
    credit: "Photo: Bassfish22, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "miami-international-autodrome",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: CBP Photography, public domain, via Wikimedia Commons",
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:200127-H-PX819-0092.jpg"
  },
  {
    circuitSlug: "portimao",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Lesbardd, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "portimao",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    credit: "Photo: Klugschnacker, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "portimao",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Klugschnacker, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "red-bull-ring",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Robert Kropf, CC BY-SA 4.0, via Wikimedia Commons",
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
    credit: "Photo: Vanessa Machelett, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "red-bull-ring",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: United Autosports, CC BY-SA 2.0, via Wikimedia Commons",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "sepang",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Craig, public domain, via Wikimedia Commons",
    licence: "Public domain",
    licenceUrl: "https://commons.wikimedia.org/wiki/File:KLIA_MTB%26Tower.jpg"
  },
  {
    circuitSlug: "sepang",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    credit: "Photo: Postmortem, public domain, via Wikimedia Commons",
    licence: "Public domain",
    licenceUrl: "https://commons.wikimedia.org/wiki/File:Sepang_tribune.jpg"
  },
  {
    circuitSlug: "sepang",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: mondayblues, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "shanghai-international-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: 4084470 0.smil, CC BY 4.0, via Wikimedia Commons",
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
    credit: "Photo: Ericbenjaming, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "shanghai-international-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: CyberCop, CC BY 3.0, via Wikimedia Commons",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0"
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: mattbuck, CC BY-SA 3.0, via Wikimedia Commons",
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
    credit: "Photo: Jen Ross, CC BY 2.0, via Wikimedia Commons",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Jen Ross, CC BY 2.0, via Wikimedia Commons",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-stand-abbey-a-b",
    sizes: [{ width: 800, height: 534 }],
    credit: "Photo: Ian S, CC BY-SA 2.0, via Wikimedia Commons",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-stand-becketts",
    sizes: [{ width: 800, height: 534 }],
    credit: "Photo: Ian S, CC BY-SA 2.0, via Wikimedia Commons",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-stand-club-corner-b-c",
    sizes: [{ width: 800, height: 534 }],
    credit: "Photo: Ian S, CC BY-SA 2.0, via Wikimedia Commons",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-stand-copse-a-b-c",
    sizes: [{ width: 800, height: 534 }],
    credit: "Photo: Ian S, CC BY-SA 2.0, via Wikimedia Commons",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "silverstone-circuit",
    slot: "photo-stand-landostand-stowe",
    sizes: [{ width: 800, height: 534 }],
    credit: "Photo: Ian S, CC BY-SA 2.0, via Wikimedia Commons",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "suzuka-international-racing-course",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Pksois23, CC0, via Wikimedia Commons",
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
    credit: "Photo: Wata0929, CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "suzuka-international-racing-course",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Morio, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "suzuka-international-racing-course",
    slot: "photo-stand-grandstand-v2-main-straight",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: gundam2345, CC BY 3.0, via Wikimedia Commons",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0"
  },
  {
    circuitSlug: "yas-marina-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Oleg Yunakov, CC BY-SA 4.0, via Wikimedia Commons",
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
    credit: "Photo: JiteshJagadish, CC BY 2.0, via Wikimedia Commons",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  },
  {
    circuitSlug: "yas-marina-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 534 },
      { width: 1200, height: 800 }
    ],
    credit: "Photo: Jamie C2009, CC BY 2.0, via Wikimedia Commons",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  }
]

export function circuitPhotoSrc(
  photo: Pick<CircuitPhoto, "circuitSlug" | "slot">,
  width: number
): string {
  return `/images/circuits/${photo.circuitSlug}/${photo.slot}-${width}.webp`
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
