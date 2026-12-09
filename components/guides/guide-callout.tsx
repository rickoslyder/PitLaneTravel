import { Info, Zap } from "lucide-react"
import type { ReactNode } from "react"
import "@/styles/prose.css"
import "@/styles/guide-article.css"

const TONES = {
  answer: { icon: Zap, label: "Quick answer" },
  note: { icon: Info, label: "Good to know" }
} as const

export type GuideCalloutTone = keyof typeof TONES

/**
 * A short box for a quick answer or a note. Opt-in per section: guide data
 * places it, and the section's own text stays where it was.
 */
export function GuideCallout({
  tone = "answer",
  title,
  children
}: {
  tone?: GuideCalloutTone
  title?: string
  children: ReactNode
}) {
  const { icon: Icon, label } = TONES[tone]
  const heading = title ?? label
  return (
    <div role="note" aria-label={heading} className="not-prose guide-callout">
      <p className="guide-callout-title">
        <Icon aria-hidden="true" className="guide-icon" />
        {heading}
      </p>
      <p className="guide-callout-text">{children}</p>
    </div>
  )
}
