import { describe, expect, it } from "vitest"
import {
  circuitHistoryHref,
  selectHistoryRaceForCircuit,
  type CircuitHistoryRace
} from "./circuit-history-link"

const asOf = new Date("2026-11-29T14:00:00.000Z")
const monacoId = "circuit-monaco"
const silverstoneId = "circuit-silverstone"

function race(
  partial: Partial<CircuitHistoryRace> &
    Pick<CircuitHistoryRace, "id" | "slug" | "date">
): CircuitHistoryRace {
  return {
    status: partial.status ?? "completed",
    circuit_id: partial.circuit_id ?? monacoId,
    circuit: partial.circuit ?? {
      id: partial.circuit_id ?? monacoId,
      name: "Circuit de Monaco"
    },
    ...partial
  }
}

const monaco2025 = race({
  id: "monaco-2025",
  slug: "monaco-grand-prix-2025",
  date: "2025-05-25T00:00:00.000Z",
  status: "completed"
})
const monaco2026 = race({
  id: "monaco-2026",
  slug: "monaco-grand-prix-2026-f1-2026",
  date: "2026-05-31T00:00:00.000Z",
  status: "completed"
})
const monaco2027 = race({
  id: "monaco-2027",
  slug: "monaco-grand-prix-2027-f1-2027",
  date: "2027-06-06T00:00:00.000Z",
  status: "upcoming"
})
const silverstone2025 = race({
  id: "silverstone-2025",
  slug: "british-grand-prix-2025",
  date: "2025-07-06T00:00:00.000Z",
  status: "completed",
  circuit_id: silverstoneId,
  circuit: { id: silverstoneId, name: "Silverstone Circuit" }
})

const allRaces = [monaco2025, monaco2026, monaco2027, silverstone2025]

describe("selectHistoryRaceForCircuit", () => {
  it("picks the most recent completed race that has a history record, not the upcoming 2027 race", () => {
    const selected = selectHistoryRaceForCircuit(
      allRaces,
      { id: monacoId, name: "Circuit de Monaco" },
      new Set(["monaco-2025", "monaco-2026"]),
      asOf
    )
    expect(selected?.slug).toBe("monaco-grand-prix-2026-f1-2026")
  })

  it("falls back to an earlier completed race when the later one has no history record", () => {
    const selected = selectHistoryRaceForCircuit(
      allRaces,
      { id: monacoId, name: "Circuit de Monaco" },
      new Set(["monaco-2025"]),
      asOf
    )
    expect(selected?.slug).toBe("monaco-grand-prix-2025")
  })

  it("does not use an upcoming race even if it is the only one with a history id listed by mistake", () => {
    // 2027 is upcoming, so it is not a candidate even if a record existed.
    const selected = selectHistoryRaceForCircuit(
      allRaces,
      { id: monacoId, name: "Circuit de Monaco" },
      new Set(["monaco-2027"]),
      asOf
    )
    expect(selected).toBeUndefined()
  })

  it("does not pick a race from a different circuit", () => {
    const selected = selectHistoryRaceForCircuit(
      allRaces,
      { id: monacoId, name: "Circuit de Monaco" },
      new Set(["silverstone-2025"]),
      asOf
    )
    expect(selected).toBeUndefined()
  })
})

describe("circuitHistoryHref", () => {
  it("returns the history path for the selected completed race", () => {
    expect(
      circuitHistoryHref(
        allRaces,
        { id: monacoId, name: "Circuit de Monaco" },
        new Set(["monaco-2025"]),
        asOf
      )
    ).toBe("/races/monaco-grand-prix-2025/history")
  })

  it("falls back to the circuit hub when no completed history record exists", () => {
    expect(
      circuitHistoryHref(
        allRaces,
        { id: monacoId, name: "Circuit de Monaco" },
        new Set(),
        asOf
      )
    ).toBe("/circuits/circuit-de-monaco")
    expect(
      circuitHistoryHref(
        allRaces,
        { id: silverstoneId, name: "Silverstone Circuit" },
        new Set(),
        asOf
      )
    ).toBe("/circuits/silverstone-circuit")
  })

  it("returns null when there is no history record and no circuit name", () => {
    expect(circuitHistoryHref([], { id: monacoId }, new Set(), asOf)).toBeNull()
  })
})
