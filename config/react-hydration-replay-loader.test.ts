import { createRequire } from "node:module"
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const require = createRequire(import.meta.url)
const { patchReactHydrationReplay } =
  require("./react-hydration-replay-loader.cjs") as {
    patchReactHydrationReplay: (source: string) => {
      code: string
      patched: boolean
      reason: "patched" | "fixed" | "unknown"
    }
  }

const compiled = path.resolve(__dirname, "../node_modules/next/dist/compiled")
const clientBuilds = [
  "react-dom/cjs/react-dom-client.production.js",
  "react-dom/cjs/react-dom-profiling.profiling.js",
  "react-dom-experimental/cjs/react-dom-client.production.js",
  "react-dom-experimental/cjs/react-dom-profiling.profiling.js"
]

function replayHostCase(code: string): string {
  const start = code.indexOf("function replaySuspendedUnitOfWork(")
  const body = code.slice(start, start + 4000)
  const at = body.indexOf("case 5:")
  return body.slice(at, body.indexOf("default:", at))
}

describe("patchReactHydrationReplay", () => {
  it.each(clientBuilds)(
    "restores the hydration cursor on host replay in %s",
    file => {
      const source = readFileSync(path.join(compiled, file), "utf8")
      const result = patchReactHydrationReplay(source)
      // An upgraded Next that already ships the fix is fine. A bundle the
      // loader does not recognise would silently bring the bug back.
      expect(result.reason).not.toBe("unknown")
      const hostCase = replayHostCase(result.code)
      expect(hostCase).toContain("=== hydrationParentFiber &&")
      expect(hostCase).toContain("popToNextHostParent(")
      expect(hostCase).toContain("nextHydratableInstance =")
      if (result.patched) {
        expect(result.code.length - source.length).toBeLessThan(400)
      }
    }
  )

  it("is idempotent", () => {
    const source = readFileSync(path.join(compiled, clientBuilds[0]), "utf8")
    const once = patchReactHydrationReplay(source).code
    const twice = patchReactHydrationReplay(once)
    expect(twice.patched).toBe(false)
    expect(twice.reason).toBe("fixed")
    expect(twice.code).toBe(once)
  })

  it("leaves unrelated code alone", () => {
    const source = "module.exports = function () { return 1 }"
    const result = patchReactHydrationReplay(source)
    expect(result).toEqual({ code: source, patched: false, reason: "unknown" })
  })
})
