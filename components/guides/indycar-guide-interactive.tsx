"use client"

import { ListChecks } from "lucide-react"
import { useEffect, useState } from "react"

/** The four-step nav. The step in view carries aria-current. */
export function IndycarStepNav({
  steps
}: {
  steps: ReadonlyArray<{ id: string; title: string }>
}) {
  const [active, setActive] = useState(steps[0]?.id)

  useEffect(() => {
    const update = () => {
      let current = steps[0]?.id
      for (const step of steps) {
        const top = document
          .getElementById(step.id)
          ?.getBoundingClientRect().top
        if (top !== undefined && top <= 180) current = step.id
      }
      setActive(current)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [steps])

  return (
    <nav className="icg-stepnav" aria-label="Guide steps">
      <ol>
        {steps.map((step, index) => (
          <li key={step.id}>
            <a
              href={`#${step.id}`}
              aria-current={active === step.id ? "true" : undefined}
            >
              <span className="icg-snum" aria-hidden="true">
                {index + 1}
              </span>
              {step.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function IndycarPrintButton() {
  return (
    <button type="button" className="icg-btn" onClick={() => window.print()}>
      <ListChecks aria-hidden="true" className="size-5" />
      Print the list
    </button>
  )
}

/** "Today" on a timeline, placed in the reader's browser, not at build time. */
export function IndycarTodayMarker({
  start,
  end
}: {
  start: string
  end: string
}) {
  const [at, setAt] = useState<number | null>(null)

  useEffect(() => {
    const from = Date.parse(`${start}T00:00:00Z`)
    const share = (Date.now() - from) / (Date.parse(`${end}T00:00:00Z`) - from)
    setAt(share >= 0 && share <= 1 ? share * 100 : null)
  }, [start, end])

  if (at === null) return null
  return (
    <span className="icg-today" style={{ left: `${at}%` }}>
      <span className="sr-only">Today</span>
    </span>
  )
}
