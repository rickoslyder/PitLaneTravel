import { Fragment, type ReactNode } from "react"
import { splitMeasurements } from "@/lib/units/measure"

/**
 * Display text with every measurement in both readings; the stylesheet in
 * <head> shows the visitor's. Text with no measurement is returned unchanged.
 */
export function measured(text: string | null | undefined): ReactNode {
  if (!text) return text
  const segments = splitMeasurements(text)
  if (segments.every(segment => typeof segment === "string")) return text
  return segments.map((segment, index) => {
    if (typeof segment === "string") {
      return <Fragment key={index}>{segment}</Fragment>
    }
    const [metric, imperial] =
      segment.kind === "distance" ? ["u-km", "u-mi"] : ["u-c", "u-f"]
    return (
      <Fragment key={index}>
        <span className={metric}>{segment.metric}</span>
        <span className={imperial}>{segment.imperial}</span>
      </Fragment>
    )
  })
}
