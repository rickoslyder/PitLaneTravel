export interface OfficialLapRecord {
  time: string
  driver: string
  year: number
  sourceUrl: string
}

/** Official F1 race lap records from formula1.com, checked 28 November 2026. Keyed by circuits.name. */
export const F1_LAP_RECORDS: Record<string, OfficialLapRecord> = {
  "Yas Marina Circuit": {
    time: "1:25.637",
    driver: "Kevin Magnussen",
    year: 2024,
    sourceUrl: "https://www.formula1.com/en/racing/2027/united-arab-emirates"
  },
  "Albert Park Circuit": {
    time: "1:19.813",
    driver: "Charles Leclerc",
    year: 2024,
    sourceUrl: "https://www.formula1.com/en/racing/2027/australia"
  },
  "Red Bull Ring": {
    time: "1:07.924",
    driver: "Oscar Piastri",
    year: 2025,
    sourceUrl: "https://www.formula1.com/en/racing/2027/austria"
  },
  "Baku City Circuit": {
    time: "1:43.009",
    driver: "Charles Leclerc",
    year: 2019,
    sourceUrl: "https://www.formula1.com/en/racing/2027/azerbaijan"
  },
  "Bahrain International Circuit": {
    time: "1:31.447",
    driver: "Pedro de la Rosa",
    year: 2005,
    sourceUrl: "https://www.formula1.com/en/racing/2027/bahrain"
  },
  "Circuit de Spa-Francorchamps": {
    time: "1:44.701",
    driver: "Sergio Perez",
    year: 2024,
    sourceUrl: "https://www.formula1.com/en/racing/2027/belgium"
  },
  "Autódromo José Carlos Pace": {
    time: "1:10.540",
    driver: "Valtteri Bottas",
    year: 2018,
    sourceUrl: "https://www.formula1.com/en/racing/2027/brazil"
  },
  "Silverstone Circuit": {
    time: "1:27.097",
    driver: "Max Verstappen",
    year: 2020,
    sourceUrl: "https://www.formula1.com/en/racing/2027/great-britain"
  },
  "Circuit Gilles Villeneuve": {
    time: "1:13.078",
    driver: "Valtteri Bottas",
    year: 2019,
    sourceUrl: "https://www.formula1.com/en/racing/2027/canada"
  },
  "Shanghai International Circuit": {
    time: "1:32.238",
    driver: "Michael Schumacher",
    year: 2004,
    sourceUrl: "https://www.formula1.com/en/racing/2027/china"
  },
  Hungaroring: {
    time: "1:16.627",
    driver: "Lewis Hamilton",
    year: 2020,
    sourceUrl: "https://www.formula1.com/en/racing/2027/hungary"
  },
  "Autodromo Nazionale Monza": {
    time: "1:20.901",
    driver: "Lando Norris",
    year: 2025,
    sourceUrl: "https://www.formula1.com/en/racing/2027/italy"
  },
  "Suzuka International Racing Course": {
    time: "1:30.965",
    driver: "Kimi Antonelli",
    year: 2025,
    sourceUrl: "https://www.formula1.com/en/racing/2027/japan"
  },
  "Las Vegas Strip Circuit": {
    time: "1:33.365",
    driver: "Max Verstappen",
    year: 2025,
    sourceUrl: "https://www.formula1.com/en/racing/2027/las-vegas"
  },
  "Autódromo Hermanos Rodríguez": {
    time: "1:17.774",
    driver: "Valtteri Bottas",
    year: 2021,
    sourceUrl: "https://www.formula1.com/en/racing/2027/mexico"
  },
  "Miami International Autodrome": {
    time: "1:29.708",
    driver: "Max Verstappen",
    year: 2023,
    sourceUrl: "https://www.formula1.com/en/racing/2027/miami"
  },
  "Circuit de Monaco": {
    time: "1:12.909",
    driver: "Lewis Hamilton",
    year: 2021,
    sourceUrl: "https://www.formula1.com/en/racing/2027/monaco"
  },
  "Autódromo Internacional do Algarve": {
    time: "1:18.750",
    driver: "Lewis Hamilton",
    year: 2020,
    sourceUrl: "https://www.formula1.com/en/racing/2027/portugal"
  },
  "Lusail International Circuit": {
    time: "1:22.384",
    driver: "Lando Norris",
    year: 2024,
    sourceUrl: "https://www.formula1.com/en/racing/2027/qatar"
  },
  "Jeddah Corniche Circuit": {
    time: "1:30.734",
    driver: "Lewis Hamilton",
    year: 2021,
    sourceUrl: "https://www.formula1.com/en/racing/2027/saudi-arabia"
  },
  "Marina Bay Street Circuit": {
    time: "1:33.808",
    driver: "Lewis Hamilton",
    year: 2025,
    sourceUrl: "https://www.formula1.com/en/racing/2027/singapore"
  },
  Madring: {
    time: "1:35.587",
    driver: "George Russell",
    year: 2026,
    sourceUrl: "https://www.formula1.com/en/racing/2027/spain"
  },
  "Istanbul Park": {
    time: "1:24.770",
    driver: "Juan Pablo Montoya",
    year: 2005,
    sourceUrl: "https://www.formula1.com/en/racing/2027/turkey"
  },
  "Circuit of The Americas": {
    time: "1:36.169",
    driver: "Charles Leclerc",
    year: 2019,
    sourceUrl: "https://www.formula1.com/en/racing/2027/united-states"
  }
}
