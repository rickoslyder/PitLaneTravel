import type { ReactNode } from "react"
import "@/styles/circuit-hub.css"

/** The index title block: the page H1 and its lede. */
export function CircuitIndexHeader({
  title,
  lede
}: {
  title: string
  lede: ReactNode
}) {
  return (
    <header className="ci-header">
      <div className="min-w-0 space-y-3">
        <h1 className="text-h1 font-bold">{title}</h1>
        <p className="ci-lede">{lede}</p>
      </div>
    </header>
  )
}
