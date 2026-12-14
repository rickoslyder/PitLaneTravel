import type { ReactNode } from "react"
import "@/styles/circuit-hub.css"

/** The index title block: the page H1, its lede and three headline counts. */
export function CircuitIndexHeader({
  title,
  lede,
  stats
}: {
  title: string
  lede: ReactNode
  stats: readonly { value: number; label: string }[]
}) {
  const shown = stats.filter(stat => stat.value > 0)
  return (
    <header className="ci-header">
      <div className="min-w-0 space-y-3">
        <p className="ci-kicker">Circuit guides</p>
        <h1 className="text-h1 font-bold">{title}</h1>
        <p className="ci-lede">{lede}</p>
      </div>
      {shown.length > 0 ? (
        <dl className="ci-stats">
          {shown.map(stat => (
            <div key={stat.label} className="ci-stat flex flex-col-reverse">
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </header>
  )
}
