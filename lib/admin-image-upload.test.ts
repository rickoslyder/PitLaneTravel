import { describe, expect, it } from "vitest"
import {
  ADMIN_IMAGE_MAX_MB,
  adminImageMaxBytes,
  buildAdminImageObjectName,
  isAdminImageBucket,
  parseImportUrl,
  toAdminImageMimeType
} from "./admin-image-upload"

describe("admin image upload rules", () => {
  it("accepts only the two circuit buckets", () => {
    expect(isAdminImageBucket("circuit_images")).toBe(true)
    expect(isAdminImageBucket("circuit_maps")).toBe(true)
    expect(isAdminImageBucket("profile_images")).toBe(false)
    expect(isAdminImageBucket(undefined)).toBe(false)
  })

  it("allows JPEG, PNG and WebP only", () => {
    expect(toAdminImageMimeType("image/jpeg")).toBe("image/jpeg")
    expect(toAdminImageMimeType("image/JPG; charset=binary")).toBe("image/jpeg")
    expect(toAdminImageMimeType("image/png")).toBe("image/png")
    expect(toAdminImageMimeType("image/webp")).toBe("image/webp")
    expect(toAdminImageMimeType("image/svg+xml")).toBeNull()
    expect(toAdminImageMimeType("text/plain")).toBeNull()
    expect(toAdminImageMimeType(null)).toBeNull()
  })

  it("caps the size at the hard limit", () => {
    expect(adminImageMaxBytes(2)).toBe(2 * 1024 * 1024)
    expect(adminImageMaxBytes(50)).toBe(ADMIN_IMAGE_MAX_MB * 1024 * 1024)
    expect(adminImageMaxBytes()).toBe(ADMIN_IMAGE_MAX_MB * 1024 * 1024)
    expect(adminImageMaxBytes(-1)).toBe(ADMIN_IMAGE_MAX_MB * 1024 * 1024)
  })

  it("builds a new, safe object name for every upload", () => {
    expect(
      buildAdminImageObjectName(
        "Hungaroring Circuit Guide.JPG",
        "image/jpeg",
        1700000000000,
        "abc123"
      )
    ).toBe("1700000000000-abc123-hungaroring-circuit-guide.jpg")
    expect(
      buildAdminImageObjectName(
        "/wiki/../Gran%20Premio%20d'Italia.webp?x=1",
        "image/webp",
        1,
        "R4ND"
      )
    ).toBe("1-r4nd-gran-premio-d-italia.webp")
    expect(buildAdminImageObjectName("", "image/png", 2, "z")).toBe(
      "2-z-image.png"
    )
    expect(buildAdminImageObjectName("x.jpg", "image/png", 3, "")).toBe(
      "3-x-x.png"
    )
  })

  it("never puts a path separator in the name", () => {
    const name = buildAdminImageObjectName("a/b\\c/../../d.png", "image/png")
    expect(name).not.toMatch(/[\\/]/)
  })

  it("imports only http and https addresses", () => {
    expect(parseImportUrl("https://example.com/a.jpg")?.hostname).toBe(
      "example.com"
    )
    expect(parseImportUrl("http://example.com/a.jpg")).not.toBeNull()
    expect(parseImportUrl("file:///etc/passwd")).toBeNull()
    expect(parseImportUrl("data:image/png;base64,AAAA")).toBeNull()
    expect(parseImportUrl("not a url")).toBeNull()
  })
})
