/**
 * A stand-in for `@/lib/auth` with the same contract as the real helpers, driven
 * by a mutable session. Use with `vi.doMock("@/lib/auth", () => fakeAuth.module)`.
 */

export interface FakeSession {
  userId: string | null
  isAdmin: boolean
}

export function createFakeAuth(initial: Partial<FakeSession> = {}) {
  const session: FakeSession = { userId: null, isAdmin: false, ...initial }

  class AuthError extends Error {
    constructor(
      message: string,
      public readonly status: 401 | 403 = 401
    ) {
      super(message)
      this.name = "AuthError"
    }
  }

  async function getAuthedUserId() {
    return session.userId
  }

  async function requireAuth() {
    if (!session.userId) throw new AuthError("Authentication required", 401)
    return session.userId
  }

  async function requireAdmin() {
    const userId = await requireAuth()
    if (!session.isAdmin) {
      throw new AuthError("Administrator access required", 403)
    }
    return { userId, isAdmin: true as const }
  }

  async function isCurrentUserAdmin() {
    return Boolean(session.userId && session.isAdmin)
  }

  async function assertOwnershipOrAdmin(resourceUserId: string) {
    const userId = await requireAuth()
    if (userId === resourceUserId || session.isAdmin) return userId
    throw new AuthError("You do not have access to this resource", 403)
  }

  return {
    session,
    signOut() {
      session.userId = null
      session.isAdmin = false
    },
    signIn(userId: string, isAdmin = false) {
      session.userId = userId
      session.isAdmin = isAdmin
    },
    module: {
      AuthError,
      getAuthedUserId,
      requireAuth,
      requireAdmin,
      isCurrentUserAdmin,
      assertOwnershipOrAdmin
    }
  }
}

export type FakeAuth = ReturnType<typeof createFakeAuth>
