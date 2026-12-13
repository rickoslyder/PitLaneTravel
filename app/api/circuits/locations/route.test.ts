import { readFileSync } from "node:fs"
import path from "node:path"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { createFakeAuth, type FakeAuth } from "@/tests/support/fake-auth"
import { createFakeDb, type FakeDb } from "@/tests/support/fake-db"

vi.mock("server-only", () => ({}))

const CIRCUIT_ID = "550e8400-e29b-41d4-a716-446655440000"

const validLocation = {
  circuitId: CIRCUIT_ID,
  type: "airport",
  name: "Example International",
  latitude: "51.4700",
  longitude: "-0.4543",
  distanceFromCircuit: "42.5",
  airportCode: "lhr",
  transferTime: "1 hour(s)"
}

function post(body: unknown) {
  return new Request("https://example.com/api/circuits/locations", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body)
  })
}

let auth: FakeAuth
let fake: FakeDb

beforeEach(() => {
  vi.resetModules()
  vi.restoreAllMocks()
  vi.spyOn(console, "error").mockImplementation(() => undefined)
  auth = createFakeAuth()
  fake = createFakeDb()
  vi.doMock("@/lib/auth", () => auth.module)
  vi.doMock("@/db/db", () => ({ db: fake.db }))
})

describe("POST /api/circuits/locations", () => {
  it("returns 401 for a signed-out caller and writes nothing", async () => {
    const { POST } = await import("./route")
    const response = await POST(post(validLocation))
    expect(response.status).toBe(401)
    expect(fake.calls).toEqual([])
  })

  it("returns 403 for a signed-in non-admin and writes nothing", async () => {
    auth.signIn("user_regular")
    const { POST } = await import("./route")
    const response = await POST(post(validLocation))
    expect(response.status).toBe(403)
    expect(fake.calls).toEqual([])
  })

  it.each([
    ["a circuit id that is not a UUID", { circuitId: "abc" }],
    ["an unknown location type", { type: "casino" }],
    ["an empty name", { name: "  " }],
    ["a latitude outside the globe", { latitude: "123" }],
    ["a longitude that is not a number", { longitude: "east" }],
    ["a negative distance", { distanceFromCircuit: "-5" }],
    ["a malformed airport code", { airportCode: "LONDON" }]
  ])("returns 400 for %s", async (_label, override) => {
    auth.signIn("user_admin", true)
    const { POST } = await import("./route")
    const response = await POST(post({ ...validLocation, ...override }))
    expect(response.status).toBe(400)
    expect(fake.calls).toEqual([])
  })

  it("returns 400 for a body that is not JSON", async () => {
    auth.signIn("user_admin", true)
    const { POST } = await import("./route")
    const response = await POST(post("{not json"))
    expect(response.status).toBe(400)
    expect(fake.calls).toEqual([])
  })

  it("inserts only the known fields for an admin", async () => {
    auth.signIn("user_admin", true)
    fake.queue("insert", [{ id: "location_1" }])
    const { POST } = await import("./route")
    const response = await POST(
      post({ ...validLocation, id: "forced-id", createdAt: "1999-01-01" })
    )
    expect(response.status).toBe(200)
    expect(fake.payload()).toEqual({
      circuitId: CIRCUIT_ID,
      type: "airport",
      name: "Example International",
      latitude: "51.47",
      longitude: "-0.4543",
      distanceFromCircuit: "42.5",
      placeId: undefined,
      airportCode: "LHR",
      transferTime: "1 hour(s)"
    })
  })

  it("is a plain route handler, not a server-action module", () => {
    const source = readFileSync(path.join(__dirname, "route.ts"), "utf8")
    expect(source).not.toMatch(/^\s*["']use server["'];?\s*$/m)
  })
})
