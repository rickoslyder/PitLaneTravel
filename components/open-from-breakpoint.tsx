"use client"

import { useEffect, useLayoutEffect, useRef } from "react"

/**
 * Sets the `data-open-from="<px>"` disclosures beside it open at that width and
 * above, and closed below it. The inline script does it while the page is
 * parsed, so nothing moves after load; the effect covers client-side
 * navigation. `data-static-from` summaries leave the tab order at that width,
 * and `data-follow-resize` disclosures keep following the viewport.
 */
const SCRIPT = `(function(s){var m=window.matchMedia;if(!m||!s)return;var r=s.parentElement;r.querySelectorAll("[data-open-from]").forEach(function(d){d.open=m("(min-width:"+d.getAttribute("data-open-from")+"px)").matches});r.querySelectorAll("[data-static-from]").forEach(function(e){if(m("(min-width:"+e.getAttribute("data-static-from")+"px)").matches)e.tabIndex=-1})})(document.currentScript)`

const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect

function apply(details: HTMLDetailsElement) {
  details.open = window.matchMedia(
    `(min-width: ${details.dataset.openFrom}px)`
  ).matches
  const summary = details.querySelector<HTMLElement>("[data-static-from]")
  if (!summary) return
  if (
    window.matchMedia(`(min-width: ${summary.dataset.staticFrom}px)`).matches
  ) {
    summary.tabIndex = -1
  } else {
    summary.removeAttribute("tabindex")
  }
}

export function OpenFromBreakpoint() {
  const marker = useRef<HTMLScriptElement>(null)

  useBeforePaint(() => {
    const root = marker.current?.parentElement
    if (!root || typeof window.matchMedia !== "function") return
    const all = [
      ...root.querySelectorAll<HTMLDetailsElement>("[data-open-from]")
    ]
    all.forEach(apply)
    const follow = () =>
      all.filter(item => "followResize" in item.dataset).forEach(apply)
    const queries = ["640px", "1024px"].map(width =>
      window.matchMedia(`(min-width: ${width})`)
    )
    queries.forEach(query => query.addEventListener("change", follow))
    return () =>
      queries.forEach(query => query.removeEventListener("change", follow))
  }, [])

  return <script ref={marker} dangerouslySetInnerHTML={{ __html: SCRIPT }} />
}
