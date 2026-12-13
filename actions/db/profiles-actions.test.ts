import { readFileSync } from "node:fs"
import path from "node:path"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { createFakeAuth, type FakeAuth } from "@/tests/support/fake-auth"
import { createFakeDb, type FakeDb } from "@/tests/support/fake-db"

vi.mock("server-only", () => ({}))

const root = path.resolve(__dirname, "../..")
const read = (file: string) => readFileSync(path.join(root, file), "utf8")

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
  vi.doMock("@clerk/nextjs/server", () => ({ clerkClient: vi.fn() }))
})

describe("getProfileAction", () => {
  it("rejects a signed-out caller without reading the profile", async () => {
    const { getProfileAction } = await import("./profiles-actions")
    const result = await getProfileAction("user_target")
    expect(result.isSuccess).toBe(false)
    expect(fake.calls).toEqual([])
  })

  it("rejects a signed-in user asking about someone else", async () => {
    auth.signIn("user_other")
    const { getProfileAction } = await import("./profiles-actions")
    const result = await getProfileAction("user_target")
    expect(result.isSuccess).toBe(false)
    expect(fake.calls).toEqual([])
  })

  it("answers the profile's owner", async () => {
    auth.signIn("user_target")
    fake.queue("select", [{ userId: "user_target", isAdmin: false }])
    const { getProfileAction } = await import("./profiles-actions")
    const result = await getProfileAction("user_target")
    expect(result).toMatchObject({ isSuccess: true, data: { isAdmin: false } })
  })

  it("answers an admin asking about another user", async () => {
    auth.signIn("user_admin", true)
    fake.queue("select", [{ userId: "user_target", isAdmin: true }])
    const { getProfileAction } = await import("./profiles-actions")
    const result = await getProfileAction("user_target")
    expect(result).toMatchObject({ isSuccess: true, data: { isAdmin: true } })
  })
})

describe("profile mutations are not callable from the browser", () => {
  it("the server-action module exports only caller-checked actions", async () => {
    const actions = await import("./profiles-actions")
    expect(Object.keys(actions).sort()).toEqual([
      "getProfileAction",
      "toggleAdminAction",
      "updateMembershipAction"
    ])
  })

  it("toggleAdminAction and updateMembershipAction reject a non-admin", async () => {
    auth.signIn("user_regular")
    const { toggleAdminAction, updateMembershipAction } = await import(
      "./profiles-actions"
    )
    const toggled = await toggleAdminAction("user_regular")
    const upgraded = await updateMembershipAction("user_regular", "pro")
    expect(toggled.isSuccess).toBe(false)
    expect(upgraded.isSuccess).toBe(false)
    expect(fake.calls).toEqual([])
  })

  it("the unchecked profile helpers live in a server-only, non-action module", () => {
    const source = read("db/queries/profiles.ts")
    expect(source).toMatch(/^import "server-only"$/m)
    expect(source).not.toMatch(/^\s*["']use server["'];?\s*$/m)
    for (const name of [
      "createProfile",
      "getProfileByUserId",
      "updateProfile",
      "updateProfileByStripeCustomerId",
      "deleteProfile",
      "syncAdminStatus"
    ]) {
      expect(source).toContain(`export async function ${name}(`)
    }
  })

  it("no client component imports the server-only profile module", () => {
    for (const file of [
      "app/races/_components/races-admin-links.tsx",
      "app/admin/users/_components/users-table.tsx"
    ]) {
      expect(read(file)).not.toContain("db/queries/profiles")
    }
  })
})
