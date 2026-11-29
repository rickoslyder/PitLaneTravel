import { beforeEach, describe, expect, it, vi } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"

const requireAdmin = vi.fn()
const createSignedUploadUrl = vi.fn()
const upload = vi.fn()
const getPublicUrl = vi.fn((p: string) => ({
  data: { publicUrl: `https://storage.example/public/${p}` }
}))
const remove = vi.fn()
const from = vi.fn(() => ({
  createSignedUploadUrl,
  upload,
  getPublicUrl,
  remove
}))
const getStorageAdminClient = vi.fn(() => ({ storage: { from } }))

vi.mock("@/lib/auth", async () => {
  class AuthError extends Error {
    constructor(
      message: string,
      public readonly status: 401 | 403 = 401
    ) {
      super(message)
    }
  }
  return {
    AuthError,
    requireAdmin: () => requireAdmin(),
    withAuthGuard: async (fn: () => Promise<unknown>) => {
      try {
        return await fn()
      } catch (error) {
        if (error instanceof AuthError) {
          return { isSuccess: false, message: error.message }
        }
        throw error
      }
    }
  }
})

vi.mock("@/lib/supabase-storage-admin", () => {
  class StorageNotConfiguredError extends Error {
    constructor() {
      super("Image uploads aren't set up on this deployment.")
    }
  }
  return {
    StorageNotConfiguredError,
    getStorageAdminClient: () => getStorageAdminClient()
  }
})

const fetchImportImage = vi.fn()
vi.mock("@/lib/safe-image-fetch", () => ({
  fetchImportImage: (...args: unknown[]) => fetchImportImage(...args)
}))

const { AuthError } = await import("@/lib/auth")
const { createAdminImageUploadAction, importAdminImageFromUrlAction } =
  await import("./admin-image-upload-actions")

const fileInput = {
  bucket: "circuit_images",
  fileName: "Monza.jpg",
  contentType: "image/jpeg",
  size: 1000,
  maxSizeMB: 5
}

beforeEach(() => {
  vi.clearAllMocks()
  requireAdmin.mockResolvedValue({ userId: "user_admin", isAdmin: true })
  createSignedUploadUrl.mockImplementation(async (p: string) => ({
    data: { path: p, token: "signed-token", signedUrl: "https://signed" },
    error: null
  }))
  upload.mockImplementation(async (p: string) => ({
    data: { path: p },
    error: null
  }))
  vi.unstubAllGlobals()
})

describe("createAdminImageUploadAction", () => {
  it("refuses signed-out and non-admin callers before touching storage", async () => {
    requireAdmin.mockRejectedValueOnce(
      new AuthError("Authentication required", 401)
    )
    const signedOut = await createAdminImageUploadAction(fileInput)
    expect(signedOut).toEqual({
      isSuccess: false,
      message: "Authentication required"
    })

    requireAdmin.mockRejectedValueOnce(
      new AuthError("Administrator access required", 403)
    )
    const notAdmin = await createAdminImageUploadAction(fileInput)
    expect(notAdmin.isSuccess).toBe(false)
    expect(getStorageAdminClient).not.toHaveBeenCalled()
    expect(createSignedUploadUrl).not.toHaveBeenCalled()
  })

  it("rejects other buckets, types and oversize files", async () => {
    expect(
      (
        await createAdminImageUploadAction({
          ...fileInput,
          bucket: "profile_images"
        })
      ).isSuccess
    ).toBe(false)
    expect(
      (
        await createAdminImageUploadAction({
          ...fileInput,
          contentType: "image/svg+xml"
        })
      ).isSuccess
    ).toBe(false)
    expect(
      (
        await createAdminImageUploadAction({
          ...fileInput,
          size: 6 * 1024 * 1024
        })
      ).isSuccess
    ).toBe(false)
    expect(
      (await createAdminImageUploadAction({ ...fileInput, size: 0 })).isSuccess
    ).toBe(false)
    expect(createSignedUploadUrl).not.toHaveBeenCalled()
  })

  it("signs a new object name without upsert for an admin", async () => {
    const result = await createAdminImageUploadAction(fileInput)
    expect(result.isSuccess).toBe(true)
    expect(from).toHaveBeenCalledWith("circuit_images")
    expect(createSignedUploadUrl).toHaveBeenCalledTimes(1)
    const [objectName, options] = createSignedUploadUrl.mock.calls[0]
    expect(objectName).toMatch(/^\d+-[a-z0-9]+-monza\.jpg$/)
    expect(options?.upsert).not.toBe(true)
    if (result.isSuccess) {
      expect(result.data.token).toBe("signed-token")
      expect(result.data.publicUrl).toContain(objectName)
    }
  })

  it("reports a missing server key without leaking details", async () => {
    const { StorageNotConfiguredError } = await import(
      "@/lib/supabase-storage-admin"
    )
    getStorageAdminClient.mockImplementationOnce(() => {
      throw new StorageNotConfiguredError()
    })
    const result = await createAdminImageUploadAction(fileInput)
    expect(result).toEqual({
      isSuccess: false,
      message: "Image uploads aren't set up on this deployment."
    })
  })
})

describe("importAdminImageFromUrlAction", () => {
  function stubFetch(
    body: Uint8Array,
    mimeType: string,
    message = "Invalid content type (expected a JPEG, PNG or WebP image)"
  ) {
    fetchImportImage.mockImplementation(
      async (url: URL, options: { maxBytes: number }) => {
        if (!mimeType.startsWith("image/")) return { ok: false, message }
        if (body.byteLength > options.maxBytes) {
          return { ok: false, message: "File exceeds limit" }
        }
        return { ok: true, bytes: body, mimeType, finalUrl: url }
      }
    )
    return fetchImportImage
  }

  it("refuses non-admins without fetching anything", async () => {
    const fetchMock = stubFetch(new Uint8Array([1]), "image/png")
    requireAdmin.mockRejectedValueOnce(
      new AuthError("Administrator access required", 403)
    )
    const result = await importAdminImageFromUrlAction({
      bucket: "circuit_images",
      url: "https://example.com/a.png"
    })
    expect(result.isSuccess).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(upload).not.toHaveBeenCalled()
  })

  it("rejects non-web addresses and non-image responses", async () => {
    const fetchMock = stubFetch(new Uint8Array([1]), "text/html")
    expect(
      (
        await importAdminImageFromUrlAction({
          bucket: "circuit_maps",
          url: "file:///etc/passwd"
        })
      ).isSuccess
    ).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(
      (
        await importAdminImageFromUrlAction({
          bucket: "circuit_maps",
          url: "https://example.com/page"
        })
      ).isSuccess
    ).toBe(false)
    expect(upload).not.toHaveBeenCalled()
  })

  it("stores the image under a new name without upsert", async () => {
    stubFetch(new Uint8Array([1, 2, 3]), "image/webp")
    const result = await importAdminImageFromUrlAction({
      bucket: "circuit_maps",
      url: "https://example.com/maps/Track%20Map.webp"
    })
    expect(result.isSuccess).toBe(true)
    expect(from).toHaveBeenCalledWith("circuit_maps")
    const [objectName, , options] = upload.mock.calls[0]
    expect(objectName).toMatch(/^\d+-[a-z0-9]+-track-map\.webp$/)
    expect(options).toMatchObject({ contentType: "image/webp", upsert: false })
  })

  it("passes the capped size limit to the guarded fetch", async () => {
    stubFetch(new Uint8Array([1]), "image/png")
    await importAdminImageFromUrlAction({
      bucket: "circuit_images",
      url: "https://example.com/a.png",
      maxSizeMB: 50
    })
    expect(fetchImportImage).toHaveBeenCalledTimes(1)
    expect(fetchImportImage.mock.calls[0][1]).toMatchObject({
      maxBytes: 5 * 1024 * 1024
    })
  })

  it("uses the guarded fetch, never global fetch", () => {
    const src = readFileSync(
      path.resolve(__dirname, "admin-image-upload-actions.ts"),
      "utf8"
    )
    expect(src).not.toMatch(/\bfetch\(/)
    expect(src).toMatch(/fetchImportImage\(/)
  })

  it("rejects images over the size limit", async () => {
    stubFetch(new Uint8Array(2 * 1024 * 1024 + 1), "image/jpeg")
    const result = await importAdminImageFromUrlAction({
      bucket: "circuit_images",
      url: "https://example.com/big.jpg",
      maxSizeMB: 2
    })
    expect(result.isSuccess).toBe(false)
    expect(upload).not.toHaveBeenCalled()
  })
})

describe("admin image upload source rules", () => {
  const root = path.resolve(__dirname, "..")
  const component = readFileSync(
    path.join(root, "app/admin/circuits/[id]/_components/image-upload.tsx"),
    "utf8"
  )
  const actions = readFileSync(
    path.join(root, "actions/admin-image-upload-actions.ts"),
    "utf8"
  )
  const client = readFileSync(
    path.join(root, "lib/supabase-storage-admin.ts"),
    "utf8"
  )

  it("never deletes stored files or writes directly from the browser", () => {
    expect(component).not.toMatch(/\.remove\(/)
    expect(component).not.toMatch(/\.upload\(/)
    expect(component).not.toMatch(/\.update\(/)
    expect(actions).not.toMatch(/\.remove\(/)
    expect(actions).not.toMatch(/upsert:\s*true/)
  })

  it("checks for an admin in every exported action", () => {
    const exported = actions.match(/export async function/g) ?? []
    const guarded = actions.match(/await requireAdmin\(\)/g) ?? []
    expect(exported.length).toBeGreaterThan(0)
    expect(guarded.length).toBe(exported.length)
  })

  it("keeps the service-role key on the server", () => {
    expect(client).toMatch(/import "server-only"/)
    expect(component).not.toMatch(/SERVICE_ROLE/)
  })
})
