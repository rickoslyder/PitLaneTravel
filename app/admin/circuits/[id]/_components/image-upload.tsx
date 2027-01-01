"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Image as ImageIcon,
  Upload,
  X,
  Link as LinkIcon,
  CheckCircle2,
  CloudUpload
} from "lucide-react"
import Image from "next/image"
import { toast } from "sonner"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import {
  createAdminImageUploadAction,
  importAdminImageFromUrlAction
} from "@/actions/admin-image-upload-actions"
import {
  adminImageMaxBytes,
  toAdminImageMimeType,
  type AdminImageBucket
} from "@/lib/admin-image-upload"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip"

interface ImageUploadProps {
  label: string
  imageUrl: string | null
  onImageChange: (url: string | null) => void
  bucketName: AdminImageBucket
  accept?: string
  maxSize?: number // in MB
}

const SUPABASE_URL = "https://vsszkzazjhvlecyryzon.supabase.co"

function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error) return error.message
  if (typeof error === "object" && error !== null) return JSON.stringify(error)
  return fallback
}

/*
 * Uploads go through server actions that check the caller is an admin and
 * write with the server's service-role client. The browser only sends a file
 * to a one-time signed upload address for a new object name. Replacing or
 * removing an image changes the field only; earlier files are never deleted.
 */
export default function ImageUpload({
  label,
  imageUrl,
  onImageChange,
  bucketName,
  accept = "image/jpeg,image/png,image/webp",
  maxSize = 5 // Default 5MB
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [isMigrating, setIsMigrating] = useState(false)
  const [urlInput, setUrlInput] = useState("")
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [lastUploadedUrl, setLastUploadedUrl] = useState<string | null>(null)
  const supabase = createClientComponentClient({
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabaseKey:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  })

  const needsMigration = imageUrl && !imageUrl.startsWith(SUPABASE_URL)

  async function migrateImage() {
    if (!imageUrl) return

    setIsMigrating(true)
    const migrationToast = toast.loading(
      "Migrating image to Supabase storage..."
    )

    try {
      await uploadFromUrl(imageUrl, migrationToast.toString())
      toast.success("Image migrated successfully!", { id: migrationToast })
    } catch (error) {
      console.error("Error migrating image:", error)
      toast.error(
        `Error migrating image: ${errorText(error, "Failed to migrate image")}`,
        { id: migrationToast }
      )
    } finally {
      setIsMigrating(false)
    }
  }

  async function uploadFromUrl(url: string, toastId?: string) {
    const uploadToast =
      toastId?.toString() || toast.loading("Uploading image...")
    setIsUploading(true)

    try {
      const result = await importAdminImageFromUrlAction({
        bucket: bucketName,
        url,
        maxSizeMB: maxSize
      })

      if (!result.isSuccess) {
        if (toastId) throw new Error(result.message)
        toast.error(result.message, { id: uploadToast })
        return
      }

      onImageChange(result.data.publicUrl)
      setUrlInput("")
      setPreviewUrl(null)
      setLastUploadedUrl(result.data.publicUrl)

      if (!toastId) {
        toast.success("Image uploaded successfully!", { id: uploadToast })
      }
    } catch (error) {
      console.error("Error uploading image:", error)
      if (!toastId) {
        toast.error(
          `Error uploading image: ${errorText(error, "Failed to upload image")}`,
          { id: uploadToast }
        )
      }
      throw error // Re-throw for migration handling
    } finally {
      setIsUploading(false)
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!toAdminImageMimeType(file.type)) {
      toast.error("Please upload a JPEG, PNG or WebP image")
      return
    }

    if (file.size > adminImageMaxBytes(maxSize)) {
      toast.error(`File size must be less than ${maxSize}MB`)
      return
    }

    setIsUploading(true)
    const uploadToast = toast.loading("Uploading image...")

    try {
      const signed = await createAdminImageUploadAction({
        bucket: bucketName,
        fileName: file.name,
        contentType: file.type,
        size: file.size,
        maxSizeMB: maxSize
      })
      if (!signed.isSuccess) {
        throw new Error(signed.message)
      }

      const { error } = await supabase.storage
        .from(signed.data.bucket)
        .uploadToSignedUrl(signed.data.path, signed.data.token, file, {
          contentType: file.type
        })
      if (error) throw error

      onImageChange(signed.data.publicUrl)
      setLastUploadedUrl(signed.data.publicUrl)
      toast.success("Image uploaded successfully!", { id: uploadToast })
    } catch (error) {
      console.error("Error uploading image:", error)
      toast.error(
        `Failed to upload image: ${errorText(error, "Unknown error")}`,
        { id: uploadToast }
      )
    } finally {
      setIsUploading(false)
    }
  }

  function handleRemoveImage() {
    if (!imageUrl && !previewUrl) return

    // Clears the field only. The stored file is kept.
    onImageChange(null)
    setPreviewUrl(null)
    setUrlInput("")
    setLastUploadedUrl(null)
    toast.success("Image removed from this circuit")
  }

  function handleUrlInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const url = e.target.value
    setUrlInput(url)
    if (url && (url.startsWith("http://") || url.startsWith("https://"))) {
      setPreviewUrl(url)
    } else {
      setPreviewUrl(null)
    }
  }

  return (
    <div className="space-y-2">
      <Label>
        <div className="flex items-center gap-2">
          <ImageIcon className="size-4" />
          {label}
        </div>
      </Label>

      <div className="space-y-4">
        {(imageUrl || previewUrl) && (
          <Card className="relative overflow-hidden">
            <div className="absolute right-2 top-2 z-10 flex items-center gap-2">
              {needsMigration && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={migrateImage}
                        disabled={isMigrating}
                        className="bg-white"
                      >
                        {isMigrating ? (
                          <CloudUpload className="size-4 animate-bounce text-blue-500" />
                        ) : (
                          <CloudUpload className="size-4 text-blue-500" />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Migrate image to Supabase storage</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
              <Button
                variant="destructive"
                size="icon"
                onClick={handleRemoveImage}
              >
                <X className="size-4" />
              </Button>
            </div>
            <div className="relative aspect-video w-full">
              <Image
                src={previewUrl || imageUrl || ""}
                alt={label}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            </div>
          </Card>
        )}

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Input
              type="file"
              accept={accept}
              onChange={handleFileUpload}
              disabled={isUploading || isMigrating}
              className="cursor-pointer"
            />
            {isUploading && (
              <Button disabled>
                <Upload className="mr-2 size-4 animate-bounce" />
                Uploading...
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <LinkIcon className="size-4 text-gray-500" />
              </div>
              <Input
                type="url"
                value={urlInput}
                onChange={handleUrlInputChange}
                placeholder="Or enter an image URL..."
                className="pl-10"
                disabled={isUploading || isMigrating}
              />
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => urlInput && uploadFromUrl(urlInput)}
                    disabled={!urlInput || isUploading || isMigrating}
                    variant={lastUploadedUrl ? "outline" : "default"}
                    className={lastUploadedUrl ? "text-green-600" : ""}
                  >
                    {isUploading ? (
                      <>
                        <Upload className="mr-2 size-4 animate-bounce" />
                        Uploading...
                      </>
                    ) : lastUploadedUrl ? (
                      <>
                        <CheckCircle2 className="mr-2 size-4" />
                        Uploaded!
                      </>
                    ) : (
                      "Upload URL"
                    )}
                  </Button>
                </TooltipTrigger>
                {lastUploadedUrl && (
                  <TooltipContent>
                    <p className="max-w-xs truncate font-mono text-xs">
                      {lastUploadedUrl}
                    </p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </div>
    </div>
  )
}
