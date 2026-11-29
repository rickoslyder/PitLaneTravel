import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import {
  compareRaceEditionOrder,
  hubPathIfListed,
  resolveFinishedRaceFollowOn,
  selectNextEditionAtCircuit,
  type NextEditionRace
} from "./finished-race-next-edition"

const asOf = new Date("2026-11-29T17:00:00.000-08:00")
const berlinId = "circuit-berlin"
const indyId = "circuit-ims"
const isolatedId = "circuit-only-once"

function race(
  partial: Partial<NextEditionRace> &
    Pick<NextEditionRace, "id" | "slug" | "name" | "date">
): NextEditionRace {
  const circuitId = partial.circuit_id ?? berlinId
  return {
    status: partial.status ?? "upcoming",
    circuit_id: circuitId,
    circuit: partial.circuit ?? {
      id: circuitId,
      name:
        circuitId === berlinId ? "Tempelhof Airport Street Circuit" : "Circuit"
    },
    series: partial.series ?? {
      id: "series-fe",
      slug: "formula-e",
      name: "Formula E"
    },
    ...partial
  }
}

const berlin2026r1 = race({
  id: "berlin-2026-r1",
  slug: "berlin-e-prix-2026-race-1-formula-e-2026",
  name: "Berlin E-Prix 2026 Race 1",
  date: "2026-07-11T12:00:00.000Z",
  status: "completed",
  round: 1
})
const berlin2026r2 = race({
  id: "berlin-2026-r2",
  slug: "berlin-e-prix-2026-race-2-formula-e-2026",
  name: "Berlin E-Prix 2026 Race 2",
  date: "2026-07-12T12:00:00.000Z",
  status: "completed",
  round: 2
})
const berlin2027r1 = race({
  id: "berlin-2027-r1",
  slug: "berlin-e-prix-2027-race-1-formula-e-2027",
  name: "Berlin E-Prix 2027 Race 1",
  date: "2027-07-10T12:00:00.000Z",
  status: "upcoming",
  round: 1
})
const berlin2027r2 = race({
  id: "berlin-2027-r2",
  slug: "berlin-e-prix-2027-race-2-formula-e-2027",
  name: "Berlin E-Prix 2027 Race 2",
  date: "2027-07-11T12:00:00.000Z",
  status: "upcoming",
  round: 2
})
const berlinOtherSeries = race({
  id: "berlin-dtm-2027",
  slug: "berlin-2027-other",
  name: "Berlin 2027 other series",
  date: "2027-05-01T12:00:00.000Z",
  status: "upcoming",
  series: { id: "series-other", slug: "dtm", name: "DTM" }
})
const indy2026 = race({
  id: "indy-2026",
  slug: "110th-running-of-the-indianapolis-500-2026-indycar-2026",
  name: "110th Running of the Indianapolis 500",
  date: "2026-05-24T12:00:00.000Z",
  status: "completed",
  circuit_id: indyId,
  circuit: { id: indyId, name: "Indianapolis Motor Speedway" },
  series: { id: "series-indy", slug: "indycar", name: "IndyCar" }
})
const indy2027 = race({
  id: "indy-2027",
  slug: "111th-running-of-the-indianapolis-500-2027-indycar-2027",
  name: "111th Running of the Indianapolis 500",
  date: "2027-05-30T12:00:00.000Z",
  status: "upcoming",
  circuit_id: indyId,
  circuit: { id: indyId, name: "Indianapolis Motor Speedway" },
  series: { id: "series-indy", slug: "indycar", name: "IndyCar" }
})
const onlyOnce = race({
  id: "only-2026",
  slug: "one-off-2026",
  name: "One-off 2026",
  date: "2026-03-01T12:00:00.000Z",
  status: "completed",
  circuit_id: isolatedId,
  circuit: { id: isolatedId, name: "Isolated Circuit" },
  series: { id: "series-fe", slug: "formula-e", name: "Formula E" }
})

const list = [
  berlin2026r1,
  berlin2026r2,
  berlin2027r1,
  berlin2027r2,
  berlinOtherSeries,
  indy2026,
  indy2027,
  onlyOnce
]

describe("selectNextEditionAtCircuit", () => {
  it("prefers the next upcoming same-series race over a later finished race at the same circuit", () => {
    const selected = selectNextEditionAtCircuit(berlin2026r1, list, asOf)
    expect(selected?.slug).toBe("berlin-e-prix-2027-race-1-formula-e-2027")
  })

  it("skips a later same-weekend race when a later-season same-series race is still upcoming", () => {
    const selected = selectNextEditionAtCircuit(berlin2026r2, list, asOf)
    expect(selected?.slug).toBe("berlin-e-prix-2027-race-1-formula-e-2027")
  })

  it("uses a later finished same-series race when no upcoming edition exists", () => {
    const selected = selectNextEditionAtCircuit(
      berlin2026r1,
      [berlin2026r1, berlin2026r2],
      asOf
    )
    expect(selected?.slug).toBe("berlin-e-prix-2026-race-2-formula-e-2026")
  })

  it("falls back to another series at the same circuit when the same series has no later race", () => {
    const selected = selectNextEditionAtCircuit(
      berlin2026r1,
      [berlin2026r1, berlinOtherSeries],
      asOf
    )
    expect(selected?.slug).toBe("berlin-2027-other")
  })

  it("does not pick a race at a different circuit", () => {
    const selected = selectNextEditionAtCircuit(
      indy2026,
      [indy2026, berlin2027r1],
      asOf
    )
    expect(selected).toBeUndefined()
  })

  it("ignores cancelled later races and the current race", () => {
    const cancelled = race({
      id: "berlin-2027-cancelled",
      slug: "berlin-e-prix-2027-cancelled",
      name: "Berlin E-Prix 2027 cancelled",
      date: "2027-07-10T12:00:00.000Z",
      status: "cancelled"
    })
    const selected = selectNextEditionAtCircuit(
      berlin2026r1,
      [berlin2026r1, cancelled],
      asOf
    )
    expect(selected).toBeUndefined()
  })

  it("orders same-day double-headers by weekend start, then round", () => {
    const a = race({
      id: "dh-1",
      slug: "dh-1",
      name: "DH 1",
      date: "2026-07-12T00:00:00.000Z",
      weekend_start: "2026-07-11T00:00:00.000Z",
      round: 1,
      status: "completed"
    })
    const b = race({
      id: "dh-2",
      slug: "dh-2",
      name: "DH 2",
      date: "2026-07-12T00:00:00.000Z",
      weekend_start: "2026-07-12T00:00:00.000Z",
      round: 2,
      status: "completed"
    })
    expect(compareRaceEditionOrder(b, a)).toBeGreaterThan(0)
    expect(selectNextEditionAtCircuit(a, [a, b], asOf)?.id).toBe("dh-2")
  })
})

describe("resolveFinishedRaceFollowOn", () => {
  it("returns the next-edition race page and the circuit hub when both exist", () => {
    const followOn = resolveFinishedRaceFollowOn(indy2026, list, {
      circuitHubPath: "/circuits/indianapolis-motor-speedway",
      asOf
    })
    expect(followOn.nextEdition).toEqual({
      href: "/races/111th-running-of-the-indianapolis-500-2027-indycar-2027",
      name: "111th Running of the Indianapolis 500",
      sameSeries: true
    })
    expect(followOn.circuitHub).toEqual({
      href: "/circuits/indianapolis-motor-speedway",
      name: "Indianapolis Motor Speedway"
    })
    expect(followOn.seriesCalendar.href).toBe("/series/indycar")
  })

  it("marks a different-series later race as not the same series", () => {
    const followOn = resolveFinishedRaceFollowOn(
      berlin2026r1,
      [berlin2026r1, berlinOtherSeries],
      { asOf }
    )
    expect(followOn.nextEdition).toEqual({
      href: "/races/berlin-2027-other",
      name: "Berlin 2027 other series",
      sameSeries: false
    })
  })

  it("omits a next edition when the list has no later race at the circuit", () => {
    const followOn = resolveFinishedRaceFollowOn(onlyOnce, list, {
      circuitHubPath: "/circuits/isolated-circuit",
      asOf
    })
    expect(followOn.nextEdition).toBeNull()
    expect(followOn.circuitHub).toEqual({
      href: "/circuits/isolated-circuit",
      name: "Isolated Circuit"
    })
  })

  it("omits the circuit hub when the path is not supplied", () => {
    const followOn = resolveFinishedRaceFollowOn(onlyOnce, list, { asOf })
    expect(followOn.nextEdition).toBeNull()
    expect(followOn.circuitHub).toBeNull()
    expect(followOn.seriesCalendar).toEqual({
      href: "/series/formula-e",
      name: "Formula E"
    })
  })

  it("resolves links only from the race list, not a hardcoded slug map", () => {
    const source = readFileSync(
      path.join(__dirname, "finished-race-next-edition.ts"),
      "utf8"
    )
    expect(source).not.toMatch(/slugMap|NEXT_EDITION|editionBySlug/)
    expect(source).not.toContain("indianapolis-500")
    expect(source).not.toContain("berlin-e-prix")
  })
})

describe("hubPathIfListed", () => {
  it("returns the hub path only when the circuit is in the hub list", () => {
    const circuit = { id: indyId, name: "Indianapolis Motor Speedway" }
    expect(hubPathIfListed(circuit, new Set([indyId]))).toBe(
      "/circuits/indianapolis-motor-speedway"
    )
    expect(hubPathIfListed(circuit, new Set())).toBeNull()
    expect(
      hubPathIfListed({ id: indyId, name: "" }, new Set([indyId]))
    ).toBeNull()
  })
})
