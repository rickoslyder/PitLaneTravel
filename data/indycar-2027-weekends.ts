/**
 * Verified weekend dates and official event names for the 2027 IndyCar
 * season. The stored race rows are not edited, so display surfaces read this
 * overlay by slug. The race day (race.date) is never changed here.
 */

export interface Indycar2027Weekend {
  /** Official event name, used where the stored name is a placeholder. */
  officialName?: string
  /** First day of the race weekend, as an ISO `YYYY-MM-DD` date. */
  weekendStart?: string
  /** Last day of the race weekend, as an ISO `YYYY-MM-DD` date. */
  weekendEnd?: string
}

export const INDYCAR_2027_WEEKENDS: Record<string, Indycar2027Weekend> = {
  "grand-prix-of-st-petersburg-2027-indycar-2027": {
    officialName: "Firestone Grand Prix of St. Petersburg",
    weekendStart: "2027-03-05",
    weekendEnd: "2027-03-07"
  },
  "indycar-at-phoenix-2027-indycar-2027": {
    officialName: "Würth 250 at Phoenix Raceway",
    weekendStart: "2027-03-12",
    weekendEnd: "2027-03-14"
  },
  "grand-prix-of-arlington-2027-indycar-2027": {
    officialName: "Java House Grand Prix of Arlington",
    weekendStart: "2027-03-19",
    weekendEnd: "2027-03-21"
  },
  "indy-grand-prix-at-barber-2027-indycar-2027": {
    officialName: "Children's of Alabama Indy Grand Prix",
    weekendStart: "2027-04-02",
    weekendEnd: "2027-04-04"
  },
  "grand-prix-of-long-beach-2027-indycar-2027": {
    officialName: "Acura Grand Prix of Long Beach",
    weekendStart: "2027-04-16",
    weekendEnd: "2027-04-18"
  },
  "indycar-at-kansas-speedway-2027-indycar-2027": {
    weekendStart: "2027-05-07",
    weekendEnd: "2027-05-09"
  },
  "sonsio-grand-prix-2027-indycar-2027": {
    weekendStart: "2027-05-14",
    weekendEnd: "2027-05-15"
  },
  "111th-running-of-the-indianapolis-500-2027-indycar-2027": {
    officialName: "111th Indianapolis 500 presented by Gainbridge",
    weekendStart: "2027-05-28",
    weekendEnd: "2027-05-30"
  },
  "detroit-grand-prix-2027-indycar-2027": {
    officialName: "Chevrolet Detroit Grand Prix presented by Lear",
    weekendStart: "2027-06-04",
    weekendEnd: "2027-06-06"
  },
  "indy-at-world-wide-technology-raceway-2027-indycar-2027": {
    weekendStart: "2027-06-12",
    weekendEnd: "2027-06-13"
  },
  "grand-prix-at-road-america-2027-indycar-2027": {
    officialName: "XPEL Grand Prix at Road America",
    weekendStart: "2027-06-24",
    weekendEnd: "2027-06-27"
  },
  "indy-at-mid-ohio-2027-indycar-2027": {
    officialName: "The Honda Indy 200 at Mid-Ohio",
    weekendStart: "2027-07-02",
    weekendEnd: "2027-07-04"
  },
  "grand-prix-of-barcelona-2027-indycar-2027": {
    officialName: "INDYCAR Grand Prix of Barcelona",
    weekendStart: "2027-07-16",
    weekendEnd: "2027-07-18"
  },
  "grand-prix-of-portland-2027-indycar-2027": {
    officialName: "OnlyBulls Grand Prix of Portland",
    weekendStart: "2027-07-30",
    weekendEnd: "2027-08-01"
  },
  "indy-at-markham-2027-indycar-2027": {
    officialName: "Ontario Honda Dealers Indy at Markham",
    weekendStart: "2027-08-13",
    weekendEnd: "2027-08-15"
  },
  "milwaukee-mile-race-1-2027-indycar-2027": {
    officialName: "Snap-on INDYCAR Weekend at the Milwaukee Mile, Race 1",
    weekendStart: "2027-08-27",
    weekendEnd: "2027-08-29"
  },
  "milwaukee-mile-race-2-2027-indycar-2027": {
    officialName: "Snap-on INDYCAR Weekend at the Milwaukee Mile, Race 2",
    weekendStart: "2027-08-27",
    weekendEnd: "2027-08-29"
  },
  "grand-prix-of-monterey-2027-indycar-2027": {
    officialName: "INDYCAR Grand Prix of Monterey",
    weekendStart: "2027-09-03",
    weekendEnd: "2027-09-05"
  }
}
