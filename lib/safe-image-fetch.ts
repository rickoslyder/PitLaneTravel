/*
<ai_context>
Server-only fetch for admin "import image from a web address". Guards against
server-side request forgery: only http/https on the default ports, no
credentials in the address, every resolved address (and every redirect hop)
must be a public unicast IP, the connection is pinned to the checked address,
and the body is capped in size and time and must really be a JPEG, PNG or WebP.
</ai_context>
*/

import "server-only"

import dns from "node:dns"
import http from "node:http"
import https from "node:https"
import net from "node:net"
import type { LookupFunction } from "node:net"
import type { AdminImageMimeType } from "@/lib/admin-image-upload"

export const IMPORT_MAX_REDIRECTS = 3
export const IMPORT_TIMEOUT_MS = 10_000

const blockedV4 = new net.BlockList()
for (const [network, prefix] of [
  ["0.0.0.0", 8], // "this" network
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // carrier-grade NAT
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local, cloud metadata
  ["172.16.0.0", 12], // private
  ["192.0.0.0", 24], // IETF protocol assignments
  ["192.0.2.0", 24], // documentation
  ["192.88.99.0", 24], // 6to4 relay
  ["192.168.0.0", 16], // private
  ["198.18.0.0", 15], // benchmarking
  ["198.51.100.0", 24], // documentation
  ["203.0.113.0", 24], // documentation
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4] // reserved, broadcast
] as const) {
  blockedV4.addSubnet(network, prefix, "ipv4")
}

const blockedV6 = new net.BlockList()
for (const [network, prefix] of [
  ["::", 128], // unspecified
  ["::1", 128], // loopback
  ["::", 96], // IPv4-compatible (deprecated)
  ["64:ff9b::", 96], // NAT64
  ["64:ff9b:1::", 48], // local NAT64
  ["100::", 64], // discard
  ["2001::", 23], // IETF protocol assignments, Teredo
  ["2001:db8::", 32], // documentation
  ["2002::", 16], // 6to4
  ["fc00::", 7], // unique local (includes fd00:ec2::254 metadata)
  ["fe80::", 10], // link-local
  ["fec0::", 10], // site-local (deprecated)
  ["ff00::", 8] // multicast
] as const) {
  blockedV6.addSubnet(network, prefix, "ipv6")
}

/** The IPv4 address embedded in an IPv4-mapped IPv6 address, if any. */
function mappedIPv4(address: string): string | null {
  const lower = address.toLowerCase()
  const dotted = lower.match(/^(?:0{0,4}:){0,5}:?ffff:(\d+\.\d+\.\d+\.\d+)$/)
  if (dotted) return dotted[1]
  const hex = lower.match(
    /^(?:0{0,4}:){0,5}:?ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/
  )
  if (hex) {
    const hi = parseInt(hex[1], 16)
    const lo = parseInt(hex[2], 16)
    return `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`
  }
  return null
}

/** True for anything that isn't a public unicast IP address. Fails closed. */
export function isBlockedAddress(address: string): boolean {
  const bare = address.replace(/^\[|\]$/g, "").split("%")[0]
  const family = net.isIP(bare)
  if (family === 4) return blockedV4.check(bare, "ipv4")
  if (family === 6) {
    const v4 = mappedIPv4(bare)
    if (v4) return blockedV4.check(v4, "ipv4")
    return blockedV6.check(bare, "ipv6")
  }
  return true
}

const BLOCKED_HOSTNAMES =
  /(^|\.)(localhost|local|internal|localdomain|home\.arpa)$/i

type FetchOptions = {
  maxBytes: number
  timeoutMs?: number
  maxRedirects?: number
  /** Test hooks only: let a unit test reach its own local server. */
  allowAddress?: (address: string) => boolean
  allowPort?: (port: string) => boolean
}

export type ImportedImage =
  | { ok: true; bytes: Uint8Array; mimeType: AdminImageMimeType; finalUrl: URL }
  | { ok: false; message: string }

const NOT_ALLOWED = "That web address can't be imported"

class ImportRefused extends Error {}

/** Checks a URL before any connection is made. Returns a reason, or null if fine. */
export function checkImportUrl(
  url: URL,
  allowPort: (port: string) => boolean = port => port === ""
): string | null {
  if (url.protocol !== "https:" && url.protocol !== "http:") return NOT_ALLOWED
  if (url.username || url.password) return NOT_ALLOWED
  if (!allowPort(url.port)) return NOT_ALLOWED // default 80/443 only
  const host = url.hostname.replace(/^\[|\]$/g, "")
  if (
    !host ||
    BLOCKED_HOSTNAMES.test(host) ||
    (!host.includes(".") && net.isIP(host) === 0)
  ) {
    return NOT_ALLOWED
  }
  return null
}

/** Reads the real image type from the first bytes. */
export function sniffImageType(bytes: Uint8Array): AdminImageMimeType | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg"
  }
  if (
    bytes.length >= 8 &&
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every(
      (b, i) => bytes[i] === b
    )
  ) {
    return "image/png"
  }
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.subarray(8, 12)) === "WEBP"
  ) {
    return "image/webp"
  }
  return null
}

export function guardedLookup(
  isAllowed: (address: string) => boolean
): LookupFunction {
  return (hostname, options, callback) => {
    dns.lookup(hostname, { all: true, verbatim: true }, (error, addresses) => {
      if (error) return callback(error, "", 4)
      const list = addresses as dns.LookupAddress[]
      // Refuse if any answer is private, so a mixed record can't be used.
      if (list.length === 0 || list.some(a => !isAllowed(a.address))) {
        return callback(new ImportRefused(NOT_ALLOWED), "", 4)
      }
      if ((options as dns.LookupOptions).all) {
        return (
          callback as unknown as (e: null, a: dns.LookupAddress[]) => void
        )(null, list)
      }
      return callback(null, list[0].address, list[0].family)
    })
  }
}

function requestOnce(
  url: URL,
  signal: AbortSignal,
  isAllowed: (address: string) => boolean
): Promise<http.IncomingMessage> {
  return new Promise((resolve, reject) => {
    const host = url.hostname.replace(/^\[|\]$/g, "")
    // Node skips the lookup for literal IPs, so check them here.
    if (net.isIP(host) !== 0 && !isAllowed(host)) {
      reject(new ImportRefused(NOT_ALLOWED))
      return
    }
    const client = url.protocol === "https:" ? https : http
    const req = client.request(
      url,
      {
        method: "GET",
        agent: false,
        lookup: guardedLookup(isAllowed),
        signal,
        headers: {
          accept: "image/jpeg,image/png,image/webp",
          "accept-encoding": "identity",
          "user-agent": "PitLaneTravel-ImageImport/1.0"
        }
      },
      resolve
    )
    req.on("error", reject)
    req.end()
  })
}

function readCapped(
  res: http.IncomingMessage,
  maxBytes: number
): Promise<Uint8Array | null> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let total = 0
    res.on("data", (chunk: Buffer) => {
      total += chunk.length
      if (total > maxBytes) {
        res.destroy()
        resolve(null)
        return
      }
      chunks.push(chunk)
    })
    let ended = false
    res.on("end", () => {
      ended = true
      resolve(new Uint8Array(Buffer.concat(chunks)))
    })
    res.on("error", reject)
    // Aborted or cut off mid-body: never resolve with a partial image.
    res.on("close", () => {
      if (!ended && total <= maxBytes)
        reject(new Error("Response closed early"))
    })
  })
}

function formatMB(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(2)
}

/**
 * Fetches an image from a public web address with SSRF guards. Never throws:
 * returns a short, admin-facing message on any refusal.
 */
export async function fetchImportImage(
  start: URL,
  options: FetchOptions
): Promise<ImportedImage> {
  const timeoutMs = options.timeoutMs ?? IMPORT_TIMEOUT_MS
  const maxRedirects = options.maxRedirects ?? IMPORT_MAX_REDIRECTS
  const isAllowed =
    options.allowAddress ?? ((address: string) => !isBlockedAddress(address))
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    let url = start
    for (let hop = 0; ; hop++) {
      const reason = checkImportUrl(url, options.allowPort)
      if (reason) return { ok: false, message: reason }

      const res = await requestOnce(url, controller.signal, isAllowed)
      const status = res.statusCode ?? 0

      if ([301, 302, 303, 307, 308].includes(status)) {
        res.resume()
        const location = res.headers.location
        if (!location || hop >= maxRedirects) {
          return { ok: false, message: "Too many redirects" }
        }
        try {
          url = new URL(location, url)
        } catch {
          return { ok: false, message: NOT_ALLOWED }
        }
        continue
      }

      if (status < 200 || status >= 300) {
        res.resume()
        return { ok: false, message: `Failed to fetch image: ${status}` }
      }

      const declaredType = (res.headers["content-type"] ?? "")
        .split(";")[0]
        .trim()
        .toLowerCase()
      if (
        !["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(
          declaredType
        )
      ) {
        res.resume()
        return {
          ok: false,
          message: "Invalid content type (expected a JPEG, PNG or WebP image)"
        }
      }

      const declared = Number(res.headers["content-length"])
      if (Number.isFinite(declared) && declared > options.maxBytes) {
        res.destroy()
        return {
          ok: false,
          message: `File size (${formatMB(declared)}MB) exceeds limit of ${formatMB(options.maxBytes)}MB`
        }
      }

      const bytes = await readCapped(res, options.maxBytes)
      if (!bytes) {
        return {
          ok: false,
          message: `File exceeds limit of ${formatMB(options.maxBytes)}MB`
        }
      }
      if (bytes.byteLength === 0) {
        return { ok: false, message: "Image data is empty" }
      }
      const mimeType = sniffImageType(bytes)
      if (!mimeType) {
        return {
          ok: false,
          message: "The file isn't a JPEG, PNG or WebP image"
        }
      }
      return { ok: true, bytes, mimeType, finalUrl: url }
    }
  } catch (error) {
    if (error instanceof ImportRefused)
      return { ok: false, message: NOT_ALLOWED }
    if (controller.signal.aborted) {
      return { ok: false, message: "Fetching the image timed out" }
    }
    return { ok: false, message: "Failed to fetch image" }
  } finally {
    clearTimeout(timer)
  }
}
