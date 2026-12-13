/*
Backports React's fix for replaying a host component during hydration
(facebook/react#35494, "[Fiber] Correctly handle replaying when hydrating")
into the React DOM client that Next 15.5 bundles (19.2.0 canary).

On a long page, part of the flight payload arrives in later rows. If
hydration reaches an element whose children are still in such a row, the
element suspends, and React replays it once the row arrives. Without this
fix the replay leaves the hydration cursor on the element's first child, so
React tries to claim that child as the element itself and throws a
hydration mismatch (minified error #418). It only shows up when hydration
starts before the whole payload has arrived, so it is intermittent.

The change adds the same restore step React added upstream: when the
replayed host fiber is the current hydration parent, pop back to its host
parent and point the cursor at the fiber's own DOM node.

The loader is a no-op when the bundled React already has the fix, or when
the code it expects is not there.
*/

"use strict"

const REPLAY_HOST_CASE =
  /(\n([ \t]*)case 5:\n[ \t]*resetHooksOnUnwind\((\w+)\);)(\n[ \t]*default:)/

const REQUIRED_NAMES = [
  "function replaySuspendedUnitOfWork(",
  "function popToNextHostParent(",
  "hydrationParentFiber",
  "nextHydratableInstance",
  "isHydrating"
]

function alreadyFixed(code) {
  if (code.includes("popHydrationStateOnInterruptedWork")) return true
  const replayStart = code.indexOf("function replaySuspendedUnitOfWork(")
  if (replayStart === -1) return false
  return /case 5:\n[ \t]*resetHooksOnUnwind\(\w+\);\n(?:[ \t]*var \w+ = \w+;\n)?[ \t]*\w+ === hydrationParentFiber &&/.test(
    code.slice(replayStart, replayStart + 4000)
  )
}

function patchReactHydrationReplay(source) {
  const code = Buffer.isBuffer(source)
    ? source.toString("utf8")
    : String(source)
  if (alreadyFixed(code)) return { code, patched: false, reason: "fixed" }
  if (!REQUIRED_NAMES.every(name => code.includes(name))) {
    return { code, patched: false, reason: "unknown" }
  }
  const replayStart = code.indexOf("function replaySuspendedUnitOfWork(")
  const match = REPLAY_HOST_CASE.exec(code.slice(replayStart))
  if (!match) return { code, patched: false, reason: "unknown" }

  const [whole, head, indent, fiber, tail] = match
  const body =
    `\n${indent}  ${fiber} === hydrationParentFiber &&` +
    `\n${indent}    (isHydrating` +
    `\n${indent}      ? (popToNextHostParent(${fiber}),` +
    `\n${indent}        5 === ${fiber}.tag &&` +
    `\n${indent}          null != ${fiber}.stateNode &&` +
    `\n${indent}          (nextHydratableInstance = ${fiber}.stateNode))` +
    `\n${indent}      : (popToNextHostParent(${fiber}), (isHydrating = !0)));`
  const at = replayStart + match.index
  return {
    code:
      code.slice(0, at) + head + body + tail + code.slice(at + whole.length),
    patched: true,
    reason: "patched"
  }
}

function reactHydrationReplayLoader(source) {
  const result = patchReactHydrationReplay(source)
  if (result.reason === "unknown" && typeof this?.emitWarning === "function") {
    this.emitWarning(
      new Error(
        "React hydration replay fix was not applied: the bundled React DOM client changed shape"
      )
    )
  }
  return result.code
}

module.exports = reactHydrationReplayLoader
module.exports.patchReactHydrationReplay = patchReactHydrationReplay
