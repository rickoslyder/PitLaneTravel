import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"
import http from "node:http"
import type { AddressInfo } from "node:net"

vi.mock("server-only", () => ({}))

const { checkImportUrl, fetchImportImage, isBlockedAddress, sniffImageType } =
  await import("./safe-image-fetch")

const PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0
])

describe("isBlockedAddress", () => {
  it.each([
    "127.0.0.1",
    "10.1.2.3",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.1.1",
    "169.254.169.254",
    "100.64.0.1",
    "0.0.0.0",
    "224.0.0.1",
    "255.255.255.255",
    "::1",
    "::",
    "fe80::1",
    "fd00:ec2::254",
    "fc00::1",
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
    "::ffff:169.254.169.254",
    "64:ff9b::a9fe:a9fe",
    "2002:7f00:1::",
    "[::1]",
    "not-an-ip"
  ])("blocks %s", address => {
    expect(isBlockedAddress(address)).toBe(true)
  })

  it.each(["8.8.8.8", "1.1.1.1", "151.101.1.1", "2606:4700:4700::1111"])(
    "allows public %s",
    address => {
      expect(isBlockedAddress(address)).toBe(false)
    }
  )
})

describe("checkImportUrl", () => {
  it.each([
    "file:///etc/passwd",
    "ftp://example.com/a.png",
    "http://user:pw@example.com/a.png",
    "https://example.com:8443/a.png",
    "http://localhost/a.png",
    "http://metadata.google.internal/a.png",
    "http://intranet/a.png"
  ])("refuses %s", value => {
    expect(checkImportUrl(new URL(value))).not.toBeNull()
  })

  it("accepts a plain public address", () => {
    expect(checkImportUrl(new URL("https://example.com/a.png"))).toBeNull()
  })
})

describe("sniffImageType", () => {
  it("recognises png, jpeg and webp and rejects the rest", () => {
    expect(sniffImageType(PNG)).toBe("image/png")
    expect(sniffImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(
      "image/jpeg"
    )
    expect(
      sniffImageType(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 "))
    ).toBe("image/webp")
    expect(sniffImageType(new TextEncoder().encode("<svg></svg>"))).toBeNull()
  })
})

describe("fetchImportImage", () => {
  let server: http.Server
  let base: string
  const hits: string[] = []

  beforeAll(async () => {
    server = http.createServer((req, res) => {
      hits.push(req.url ?? "")
      if (req.url === "/png") {
        res.writeHead(200, { "content-type": "image/png" })
        res.end(Buffer.from(PNG))
      } else if (req.url === "/svg") {
        res.writeHead(200, { "content-type": "image/png" })
        res.end("<svg></svg>")
      } else if (req.url === "/html") {
        res.writeHead(200, { "content-type": "text/html" })
        res.end("<p>hi</p>")
      } else if (req.url === "/big") {
        res.writeHead(200, { "content-type": "image/png" })
        res.end(Buffer.concat([Buffer.from(PNG), Buffer.alloc(4096)]))
      } else if (req.url === "/to-metadata") {
        res.writeHead(302, { location: "http://169.254.169.254/latest" })
        res.end()
      } else if (req.url === "/loop") {
        res.writeHead(302, { location: "/loop" })
        res.end()
      } else if (req.url === "/slow") {
        res.writeHead(200, { "content-type": "image/png" })
        res.write(Buffer.from(PNG))
        // never ends
      } else {
        res.writeHead(404)
        res.end()
      }
    })
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve))
    base = `127.0.0.1:${(server.address() as AddressInfo).port}`
  })

  afterAll(() => {
    server.closeAllConnections()
    server.close()
  })

  // The local test server needs a port and a loopback address, which the real
  // guards refuse; these helpers relax only that for the server itself.
  const onlyLocalServer = (address: string) => address === "127.0.0.1"
  const local = (p: string) => {
    const url = new URL(`http://${base}${p}`)
    return url
  }

  it("refuses loopback and private targets without connecting", async () => {
    const before = hits.length
    for (const value of [
      `http://127.0.0.1/png`,
      `http://[::1]/png`,
      `http://169.254.169.254/latest/meta-data/`,
      `http://10.0.0.1/a.png`,
      `http://0x7f000001/png`,
      `http://localhost/png`
    ]) {
      const result = await fetchImportImage(new URL(value), { maxBytes: 1024 })
      expect(result.ok).toBe(false)
    }
    expect(hits.length).toBe(before)
  })

  it("refuses a host whose DNS answer is loopback", async () => {
    const { guardedLookup } = await import("./safe-image-fetch")
    const lookup = guardedLookup(address => !isBlockedAddress(address))
    const error = await new Promise<unknown>(resolve =>
      lookup("localhost", {}, err => resolve(err))
    )
    expect(error).toBeInstanceOf(Error)
  })

  function viaLocalUnchecked(p: string, maxBytes = 1024, timeoutMs = 2000) {
    return fetchImportImage(local(p), {
      maxBytes,
      timeoutMs,
      allowAddress: onlyLocalServer,
      allowPort: port => port === base.split(":")[1]
    })
  }

  it("imports a real image", async () => {
    const result = await viaLocalUnchecked("/png")
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.mimeType).toBe("image/png")
  })

  it("rejects a file that only claims to be an image", async () => {
    expect((await viaLocalUnchecked("/svg")).ok).toBe(false)
    expect((await viaLocalUnchecked("/html")).ok).toBe(false)
  })

  it("caps the body size while streaming", async () => {
    expect((await viaLocalUnchecked("/big", 1024)).ok).toBe(false)
  })

  it("re-checks every redirect hop and refuses metadata targets", async () => {
    const result = await viaLocalUnchecked("/to-metadata")
    expect(result).toEqual({
      ok: false,
      message: "That web address can't be imported"
    })
  })

  it("stops redirect loops", async () => {
    expect((await viaLocalUnchecked("/loop")).ok).toBe(false)
  })

  it("times out a slow body", async () => {
    const result = await viaLocalUnchecked("/slow", 1024, 300)
    expect(result).toEqual({
      ok: false,
      message: "Fetching the image timed out"
    })
  })
})
