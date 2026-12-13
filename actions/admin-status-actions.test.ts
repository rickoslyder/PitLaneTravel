import { beforeEach, describe, expect, it, vi } from "vitest"
import { createFakeAuth, type FakeAuth } from "@/tests/support/fake-auth"

vi.mock("server-only", () => ({}))

let auth: FakeAuth

beforeEach(() => {
  vi.resetModules()
  auth = createFakeAuth()
  vi.doMock("@/lib/auth", () => auth.module)
})

describe("getIsCurrentUserAdminAction", () => {
  it("is false for a signed-out caller", async () => {
    const { getIsCurrentUserAdminAction } = await import(
      "./admin-status-actions"
    )
    expect(await getIsCurrentUserAdminAction()).toBe(false)
  })

  it("is false for a signed-in non-admin", async () => {
    auth.signIn("user_regular")
    const { getIsCurrentUserAdminAction } = await import(
      "./admin-status-actions"
    )
    expect(await getIsCurrentUserAdminAction()).toBe(false)
  })

  it("is true for an admin", async () => {
    auth.signIn("user_admin", true)
    const { getIsCurrentUserAdminAction } = await import(
      "./admin-status-actions"
    )
    expect(await getIsCurrentUserAdminAction()).toBe(true)
  })

  it("takes no arguments, so a caller cannot ask about another user", async () => {
    const { getIsCurrentUserAdminAction } = await import(
      "./admin-status-actions"
    )
    expect(getIsCurrentUserAdminAction).toHaveLength(0)
  })
})
