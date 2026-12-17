/**
 * Which circuit each race-card photograph was taken at, and which series'
 * cars it shows. Keyed by the photograph's `src` in `data/race-card-photos.ts`.
 *
 * `lib/race-venue-photo.ts` reads this so a race page only ever shows a photo
 * of its own circuit: the circuit slug is `slugify(circuit.name)`, the same
 * key the circuit hubs use. A photo of a series' car at no particular venue
 * (`anyVenue`) has no entry and is never shown on a race page.
 *
 * Add a row here whenever a photograph is added to the race-card registry;
 * `lib/race-venue-photo.test.ts` fails for a photograph with no row.
 */

export type RacePhotoVenue = {
  /** `slugify(circuit.name)` of the circuit in the picture. */
  circuitSlug: string
  /** Series slugs whose cars (or events) the picture shows. */
  series: readonly string[]
}

export const RACE_PHOTO_VENUES: Readonly<Record<string, RacePhotoVenue>> = {
  "/images/race-cards/sepang-motogp-2014-pack.webp": {
    circuitSlug: "petronas-sepang-international-circuit",
    series: ["motogp"]
  },
  "/images/race-cards/valencia-motogp.webp": {
    circuitSlug: "circuit-ricardo-tormo",
    series: ["motogp"]
  },
  "/images/race-cards/mexico-city-formula-e.webp": {
    circuitSlug: "autodromo-hermanos-rodriguez",
    series: ["formula-e"]
  },
  "/images/race-cards/austin-cota-tower-view.webp": {
    circuitSlug: "circuit-of-the-americas",
    series: ["formula-e"]
  },
  "/images/race-cards/miami-hard-rock-stadium-exterior.webp": {
    circuitSlug: "miami-international-autodrome",
    series: ["formula-e"]
  },
  "/images/race-cards/buriram-motogp.webp": {
    circuitSlug: "chang-international-circuit",
    series: ["motogp"]
  },
  "/images/race-cards/sao-paulo-street-circuit.webp": {
    circuitSlug: "sao-paulo-street-circuit",
    series: ["formula-e"]
  },
  "/images/race-cards/lusail-motogp.webp": {
    circuitSlug: "lusail-international-circuit",
    series: ["f1", "motogp"]
  },
  "/images/race-cards/ims-infield-from-stands-2026.webp": {
    circuitSlug: "indianapolis-motor-speedway",
    series: ["indycar"]
  },
  "/images/race-cards/goiania-motogp.webp": {
    circuitSlug: "autodromo-internacional-ayrton-senna",
    series: ["motogp"]
  },
  "/images/race-cards/buenos-aires-motorcycle.webp": {
    circuitSlug: "autodromo-oscar-y-juan-galvez",
    series: ["motogp"]
  },
  "/images/race-cards/cota-motogp.webp": {
    circuitSlug: "circuit-of-the-americas",
    series: ["motogp"]
  },
  "/images/race-cards/berlin-formula-e.webp": {
    circuitSlug: "tempelhof-airport-street-circuit",
    series: ["formula-e"]
  },
  "/images/race-cards/jerez-motogp.webp": {
    circuitSlug: "circuito-de-jerez-angel-nieto",
    series: ["motogp"]
  },
  "/images/race-cards/le-mans-motogp.webp": {
    circuitSlug: "bugatti-circuit",
    series: ["motogp"]
  },
  "/images/race-cards/mugello-motogp.webp": {
    circuitSlug: "autodromo-internazionale-del-mugello",
    series: ["motogp"]
  },
  "/images/race-cards/catalunya-motogp.webp": {
    circuitSlug: "circuit-de-barcelona-catalunya",
    series: ["motogp"]
  },
  "/images/race-cards/zandvoort-circuit.webp": {
    circuitSlug: "circuit-zandvoort",
    series: ["f1", "formula-e"]
  },
  "/images/race-cards/portimao-circuit.webp": {
    circuitSlug: "autodromo-internacional-do-algarve",
    series: ["f1"]
  },
  "/images/race-cards/jarama-circuit.webp": {
    circuitSlug: "circuito-del-jarama",
    series: ["formula-e"]
  },
  "/images/race-cards/assen-motogp.webp": {
    circuitSlug: "tt-circuit-assen",
    series: ["motogp"]
  },
  "/images/race-cards/sachsenring-motogp.webp": {
    circuitSlug: "sachsenring",
    series: ["motogp"]
  },
  "/images/race-cards/brno-motogp.webp": {
    circuitSlug: "automotodrom-brno",
    series: ["motogp"]
  },
  "/images/race-cards/tokyo-formula-e.webp": {
    circuitSlug: "tokyo-street-circuit",
    series: ["formula-e"]
  },
  "/images/race-cards/silverstone-motogp.webp": {
    circuitSlug: "silverstone-circuit",
    series: ["motogp"]
  },
  "/images/race-cards/red-bull-ring-motogp.webp": {
    circuitSlug: "red-bull-ring",
    series: ["motogp"]
  },
  "/images/race-cards/misano-motogp.webp": {
    circuitSlug: "misano-world-circuit-marco-simoncelli",
    series: ["motogp"]
  },
  "/images/race-cards/motorland-motogp.webp": {
    circuitSlug: "motorland-aragon",
    series: ["motogp"]
  },
  "/images/race-cards/istanbul-park-formula-1.webp": {
    circuitSlug: "istanbul-park",
    series: ["f1"]
  },
  "/images/race-cards/portimao-motogp.webp": {
    circuitSlug: "autodromo-internacional-do-algarve",
    series: ["motogp"]
  },
  "/images/race-cards/mandalika-motogp.webp": {
    circuitSlug: "pertamina-mandalika-international-circuit",
    series: ["motogp"]
  },
  "/images/race-cards/adelaide-street-circuit.webp": {
    circuitSlug: "adelaide-street-circuit",
    series: ["motogp"]
  },
  "/images/race-cards/yas-marina-formula-1-night.webp": {
    circuitSlug: "yas-marina-circuit",
    series: ["f1"]
  },
  "/images/race-cards/monaco-harbour-grand-prix.webp": {
    circuitSlug: "circuit-de-monaco",
    series: ["f1"]
  },
  "/images/race-cards/albert-park-formula-1.webp": {
    circuitSlug: "albert-park-circuit",
    series: ["f1"]
  },
  "/images/race-cards/imola-formula-1.webp": {
    circuitSlug: "autodromo-enzo-e-dino-ferrari",
    series: ["f1"]
  },
  "/images/race-cards/mexico-city-formula-1.webp": {
    circuitSlug: "autodromo-hermanos-rodriguez",
    series: ["f1"]
  },
  "/images/race-cards/interlagos-formula-1.webp": {
    circuitSlug: "autodromo-jose-carlos-pace",
    series: ["f1"]
  },
  "/images/race-cards/monza-formula-1.webp": {
    circuitSlug: "autodromo-nazionale-monza",
    series: ["f1"]
  },
  "/images/race-cards/bahrain-formula-1.webp": {
    circuitSlug: "bahrain-international-circuit",
    series: ["f1"]
  },
  "/images/race-cards/baku-formula-1.webp": {
    circuitSlug: "baku-city-circuit",
    series: ["f1"]
  },
  "/images/race-cards/barcelona-formula-1.webp": {
    circuitSlug: "circuit-de-barcelona-catalunya",
    series: ["f1"]
  },
  "/images/race-cards/spa-formula-1.webp": {
    circuitSlug: "circuit-de-spa-francorchamps",
    series: ["f1"]
  },
  "/images/race-cards/montreal-formula-1.webp": {
    circuitSlug: "circuit-gilles-villeneuve",
    series: ["f1"]
  },
  "/images/race-cards/cota-formula-1.webp": {
    circuitSlug: "circuit-of-the-americas",
    series: ["f1"]
  },
  "/images/race-cards/hungaroring-formula-1.webp": {
    circuitSlug: "hungaroring",
    series: ["f1"]
  },
  "/images/race-cards/las-vegas-formula-1.webp": {
    circuitSlug: "las-vegas-strip-circuit",
    series: ["f1"]
  },
  "/images/race-cards/marina-bay-formula-1.webp": {
    circuitSlug: "marina-bay-street-circuit",
    series: ["f1"]
  },
  "/images/race-cards/miami-formula-1.webp": {
    circuitSlug: "miami-international-autodrome",
    series: ["f1"]
  },
  "/images/race-cards/red-bull-ring-formula-1.webp": {
    circuitSlug: "red-bull-ring",
    series: ["f1"]
  },
  "/images/race-cards/shanghai-formula-1.webp": {
    circuitSlug: "shanghai-international-circuit",
    series: ["f1"]
  },
  "/images/race-cards/silverstone-formula-1.webp": {
    circuitSlug: "silverstone-circuit",
    series: ["f1"]
  },
  "/images/race-cards/suzuka-formula-1.webp": {
    circuitSlug: "suzuka-international-racing-course",
    series: ["f1"]
  },
  "/images/race-cards/jeddah-formula-1.webp": {
    circuitSlug: "jeddah-corniche-circuit",
    series: ["f1"]
  },
  "/images/race-cards/chang-circuit-track-view-2018.webp": {
    circuitSlug: "chang-international-circuit",
    series: ["motogp"]
  },
  "/images/race-cards/lusail-sunset-floodlights-2021.webp": {
    circuitSlug: "lusail-international-circuit",
    series: ["motogp"]
  },
  "/images/race-cards/bahrain-wec-start-2022.webp": {
    circuitSlug: "bahrain-international-circuit",
    series: ["wec"]
  },
  "/images/race-cards/bahrain-wec-race-2022.webp": {
    circuitSlug: "bahrain-international-circuit",
    series: ["wec"]
  },
  "/images/race-cards/spa-wec-hypercar-start-2024.webp": {
    circuitSlug: "circuit-de-spa-francorchamps",
    series: ["wec"]
  }
}
