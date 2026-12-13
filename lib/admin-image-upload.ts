/*
<ai_context>
Shared rules for admin circuit image and track map uploads. Pure helpers, safe to
import on the client and the server. The storage write itself lives in
`actions/admin-image-upload-actions.ts` and runs on the server only.
</ai_context>
*/

export const ADMIN_IMAGE_BUCKETS = ["circuit_images", "circuit_maps"] as const
export type AdminImageBucket = (typeof ADMIN_IMAGE_BUCKETS)[number]

export const ADMIN_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp"
] as const
export type AdminImageMimeType = (typeof ADMIN_IMAGE_MIME_TYPES)[number]

/** Upper bound for any admin image upload, whatever the form asks for. */
export const ADMIN_IMAGE_MAX_MB = 5

const EXTENSION_BY_MIME: Record<AdminImageMimeType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
}

export function isAdminImageBucket(value: unknown): value is AdminImageBucket {
  return (
    typeof value === "string" &&
    (ADMIN_IMAGE_BUCKETS as readonly string[]).includes(value)
  )
}

/** Normalises a content-type header ("image/JPEG; charset=x") to an allowed type. */
export function toAdminImageMimeType(
  contentType: string | null | undefined
): AdminImageMimeType | null {
  if (!contentType) return null
  const base = contentType.split(";")[0].trim().toLowerCase()
  const normalised = base === "image/jpg" ? "image/jpeg" : base
  return (ADMIN_IMAGE_MIME_TYPES as readonly string[]).includes(normalised)
    ? (normalised as AdminImageMimeType)
    : null
}

/** The size cap in bytes: the smaller of the requested limit and the hard cap. */
export function adminImageMaxBytes(requestedMB?: number): number {
  const mb =
    typeof requestedMB === "number" && requestedMB > 0
      ? Math.min(requestedMB, ADMIN_IMAGE_MAX_MB)
      : ADMIN_IMAGE_MAX_MB
  return Math.floor(mb * 1024 * 1024)
}

function slugifyStem(name: string): string {
  const lastSegment = name.split(/[\\/]/).pop() ?? ""
  const withoutQuery = lastSegment.split(/[?#]/)[0]
  let decoded = withoutQuery
  try {
    decoded = decodeURIComponent(withoutQuery)
  } catch {
    // keep the raw segment
  }
  const stem = decoded.replace(/\.[a-z0-9]{1,5}$/i, "")
  const slug = stem
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "")
  return slug || "image"
}

/**
 * A new, unique object name for every upload. Replacements never reuse or
 * overwrite an existing name, and earlier files are never deleted.
 */
export function buildAdminImageObjectName(
  originalName: string,
  mimeType: AdminImageMimeType,
  now: number = Date.now(),
  random: string = Math.random().toString(36).slice(2, 10)
): string {
  const suffix = random
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 12)
  return `${now}-${suffix || "x"}-${slugifyStem(originalName)}.${EXTENSION_BY_MIME[mimeType]}`
}

/** Only plain web addresses can be imported. */
export function parseImportUrl(value: string): URL | null {
  try {
    const url = new URL(value)
    return url.protocol === "https:" || url.protocol === "http:" ? url : null
  } catch {
    return null
  }
}
