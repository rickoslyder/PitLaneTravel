"use server"

/*
<ai_context>
Admin circuit image and track map uploads. Every action checks `requireAdmin()`
on the server, then writes with the service-role client. The browser never
writes to storage with the public key. Each upload gets a new object name, and
nothing is overwritten or deleted.
</ai_context>
*/

import { requireAdmin, withAuthGuard } from "@/lib/auth"
import {
  adminImageMaxBytes,
  buildAdminImageObjectName,
  isAdminImageBucket,
  parseImportUrl,
  toAdminImageMimeType,
  type AdminImageBucket
} from "@/lib/admin-image-upload"
import {
  getStorageAdminClient,
  StorageNotConfiguredError
} from "@/lib/supabase-storage-admin"
import { ActionState } from "@/types"

type SignedImageUpload = {
  bucket: AdminImageBucket
  path: string
  token: string
  publicUrl: string
}

function formatMB(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(2)
}

function failure<T>(message: string): ActionState<T> {
  return { isSuccess: false, message }
}

function storageFailure<T>(error: unknown): ActionState<T> {
  if (error instanceof StorageNotConfiguredError) {
    return failure(error.message)
  }
  console.error("Admin image upload failed:", error)
  return failure(
    error instanceof Error
      ? `Upload failed: ${error.message}`
      : "Upload failed. Please try again."
  )
}

/**
 * Step 1 of a file upload from the admin form: the server checks the caller is
 * an admin, picks a new object name and returns a one-time signed upload token
 * for that name only. The browser then sends the file straight to storage with
 * that token, so large files don't pass through the server.
 */
export async function createAdminImageUploadAction(input: {
  bucket: string
  fileName: string
  contentType: string
  size: number
  maxSizeMB?: number
}): Promise<ActionState<SignedImageUpload>> {
  return withAuthGuard(async () => {
    await requireAdmin()

    if (!isAdminImageBucket(input.bucket)) {
      return failure("Unknown image bucket")
    }
    const mimeType = toAdminImageMimeType(input.contentType)
    if (!mimeType) {
      return failure("Please upload a JPEG, PNG or WebP image")
    }
    const maxBytes = adminImageMaxBytes(input.maxSizeMB)
    if (!Number.isFinite(input.size) || input.size <= 0) {
      return failure("The image file is empty")
    }
    if (input.size > maxBytes) {
      return failure(
        `File size (${formatMB(input.size)}MB) exceeds limit of ${formatMB(maxBytes)}MB`
      )
    }

    try {
      const storage = getStorageAdminClient().storage.from(input.bucket)
      const path = buildAdminImageObjectName(input.fileName, mimeType)
      const { data, error } = await storage.createSignedUploadUrl(path)
      if (error || !data) {
        throw error ?? new Error("No signed upload returned")
      }
      const {
        data: { publicUrl }
      } = storage.getPublicUrl(data.path)
      return {
        isSuccess: true,
        message: "Upload ready",
        data: {
          bucket: input.bucket,
          path: data.path,
          token: data.token,
          publicUrl
        }
      }
    } catch (error) {
      return storageFailure(error)
    }
  })
}

/**
 * Imports an image from a web address: the server checks the caller is an
 * admin, fetches and validates the image, and stores it under a new name.
 */
export async function importAdminImageFromUrlAction(input: {
  bucket: string
  url: string
  maxSizeMB?: number
}): Promise<ActionState<{ publicUrl: string; path: string }>> {
  return withAuthGuard(async () => {
    await requireAdmin()

    if (!isAdminImageBucket(input.bucket)) {
      return failure("Unknown image bucket")
    }
    const url = parseImportUrl(input.url)
    if (!url) {
      return failure("Invalid URL format")
    }

    let response: Response
    try {
      response = await fetch(url, { cache: "no-store", redirect: "follow" })
    } catch (error) {
      return failure(
        `Failed to fetch image: ${error instanceof Error ? error.message : "network error"}`
      )
    }
    if (!response.ok) {
      return failure(
        `Failed to fetch image: ${response.status} ${response.statusText}`
      )
    }

    const mimeType = toAdminImageMimeType(response.headers.get("content-type"))
    if (!mimeType) {
      return failure(
        `Invalid content type: ${response.headers.get("content-type") ?? "none"} (expected a JPEG, PNG or WebP image)`
      )
    }

    const maxBytes = adminImageMaxBytes(input.maxSizeMB)
    const declared = Number(response.headers.get("content-length"))
    if (Number.isFinite(declared) && declared > maxBytes) {
      return failure(
        `File size (${formatMB(declared)}MB) exceeds limit of ${formatMB(maxBytes)}MB`
      )
    }

    const bytes = await response.arrayBuffer()
    if (bytes.byteLength === 0) {
      return failure("Image data is empty")
    }
    if (bytes.byteLength > maxBytes) {
      return failure(
        `File size (${formatMB(bytes.byteLength)}MB) exceeds limit of ${formatMB(maxBytes)}MB`
      )
    }

    try {
      const storage = getStorageAdminClient().storage.from(input.bucket)
      const path = buildAdminImageObjectName(url.pathname, mimeType)
      const { data, error } = await storage.upload(path, bytes, {
        contentType: mimeType,
        upsert: false
      })
      if (error || !data) {
        throw error ?? new Error("No upload returned")
      }
      const {
        data: { publicUrl }
      } = storage.getPublicUrl(data.path)
      return {
        isSuccess: true,
        message: "Image uploaded",
        data: { publicUrl, path: data.path }
      }
    } catch (error) {
      return storageFailure(error)
    }
  })
}
