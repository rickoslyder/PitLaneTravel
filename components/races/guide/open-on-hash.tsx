"use client"

import { useEffect } from "react"

/**
 * Opens the closed disclosures around the element a link or address points
 * at, so an in-page link into a folded block lands on its content.
 */
export function OpenOnHash() {
  useEffect(() => {
    const reveal = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      if (!id) return
      const target = document.getElementById(id)
      if (!target) return
      let opened = false
      for (
        let node = target.closest("details");
        node;
        node = node.parentElement?.closest("details") ?? null
      ) {
        if (!node.open) {
          node.open = true
          opened = true
        }
      }
      if (opened) target.scrollIntoView()
    }
    reveal()
    window.addEventListener("hashchange", reveal)
    return () => window.removeEventListener("hashchange", reveal)
  }, [])
  return null
}
