import Link from "next/link"

export function CompareCta() {
  return (
    <section
      id="compare"
      className="hp-section hp-compare"
      aria-labelledby="compare-title"
    >
      <div className="rg-wrap">
        <p className="rg-eyebrow">Side by side</p>
        <h2 className="rg-h2" id="compare-title">
          Compare two race weekends
        </h2>
        <p className="rg-lead">
          Add up to three races and see series, date, circuit, sprint weekend
          and ticket status side by side.
        </p>
        <div className="hp-compare-actions">
          <Link className="rg-btn rg-btn-ink" href="/races/compare">
            Compare races
          </Link>
          <Link className="rg-link" href="/races">
            or browse every race
          </Link>
        </div>
      </div>
    </section>
  )
}
