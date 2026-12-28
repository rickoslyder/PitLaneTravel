import { measured } from "@/components/units/measure"
import { inlineSpans } from "@/lib/inline-markdown"

/** A line of stored Markdown copy: bold where it says bold, no markers. */
export function InlineText({ text }: { text: string }) {
  return (
    <>
      {inlineSpans(text).map((span, index) =>
        span.bold ? (
          <strong key={index}>{measured(span.text)}</strong>
        ) : (
          <span key={index}>{measured(span.text)}</span>
        )
      )}
    </>
  )
}
