import { describe, expect, it } from "vitest"
import { allowsEmptyCircuitStore } from "@/lib/disposable-ci-database"

const CI_URL = "postgresql://postgres@127.0.0.1:5432/pitlane_ci"
const ci = { CI: "true", DATABASE_URL: CI_URL }

describe("allowsEmptyCircuitStore", () => {
  it("is on for GitHub Actions against the local, disposable CI database", () => {
    expect(allowsEmptyCircuitStore(ci)).toBe(true)
    for (const DATABASE_URL of [
      "postgresql://postgres@localhost:5432/pitlane_ci",
      "postgresql://postgres@[::1]:5432/pitlane_ci",
      "postgres://postgres@127.0.0.1:5432/pitlane_ci"
    ]) {
      expect(allowsEmptyCircuitStore({ ...ci, DATABASE_URL })).toBe(true)
    }
  })

  it("is off unless CI is exactly true", () => {
    expect(allowsEmptyCircuitStore({ DATABASE_URL: CI_URL })).toBe(false)
    expect(allowsEmptyCircuitStore({ DATABASE_URL: CI_URL, CI: "1" })).toBe(
      false
    )
    expect(allowsEmptyCircuitStore({ DATABASE_URL: CI_URL, CI: "false" })).toBe(
      false
    )
  })

  it("is off on Vercel, whatever else is set", () => {
    expect(allowsEmptyCircuitStore({ ...ci, VERCEL: "1" })).toBe(false)
    expect(
      allowsEmptyCircuitStore({ ...ci, VERCEL: "1", VERCEL_ENV: "preview" })
    ).toBe(false)
  })

  it("is off for any other database, host or an unreadable URL", () => {
    for (const DATABASE_URL of [
      undefined,
      "",
      "not a url",
      "postgresql://postgres@127.0.0.1:5432/postgres",
      "postgresql://postgres@127.0.0.1:5432/pitlane_ci_other",
      "postgresql://u:p@aws-0-eu-west-2.pooler.example:6543/pitlane_ci",
      "postgresql://u:p@db.example.com:5432/postgres",
      "https://postgres@127.0.0.1:5432/pitlane_ci"
    ]) {
      expect(allowsEmptyCircuitStore({ ...ci, DATABASE_URL })).toBe(false)
    }
  })
})
