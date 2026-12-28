/**
 * Finds measurements in display text and gives each one in both readings, so a
 * page can carry both and show the visitor's. Figures are reordered, never
 * re-rounded; only a metric figure printed on its own is converted.
 */

export type MeasureKind = "temperature" | "rain" | "distance"

export type MeasureSegment =
  | string
  | {
      kind: MeasureKind
      /** °C first, millimetres first, or kilometres first. */
      metric: string
      /** °F first, inches first, or miles first. */
      imperial: string
    }

const NUM = String.raw`-?\d+(?:\.\d+)?`
const RANGE = String.raw`(?:${NUM})(?:\s?[–-]\s?(?:${NUM}))?`
const ABOUT = String.raw`(?:[Aa]bout )?`
const MILES = String.raw`${RANGE} miles?\b`
const KM = String.raw`${RANGE} km\b`
const INCHES = String.raw`${NUM} inch(?:es)?\b`
const MM = String.raw`${NUM} mm\b`
const DEG_C = String.raw`${NUM}\s?°C`
const DEG_F = String.raw`${NUM}\s?°F`

type Rule = {
  kind: MeasureKind
  pattern: string
  read: (
    groups: string[],
    before: string
  ) => { metric: string; imperial: string }
}

/** "about 18 miles (29 km)" either way round. */
function pair(
  kind: MeasureKind,
  metricFigure: string,
  imperialFigure: string
): Rule[] {
  const about = (word: string, rest: string) => {
    if (!word) return rest
    const lead = word.startsWith("A") ? "About " : "about "
    return `${lead}${rest}`
  }
  return [
    {
      kind,
      pattern: String.raw`(${ABOUT})(${metricFigure}) \((?:about )?(${imperialFigure})\)`,
      read: ([word, metric, imperial]) => ({
        metric: about(word, `${metric} (${imperial})`),
        imperial: about(word, `${imperial} (${metric})`)
      })
    },
    {
      kind,
      pattern: String.raw`(${ABOUT})(${imperialFigure}) \((?:about )?(${metricFigure})\)`,
      read: ([word, imperial, metric]) => ({
        metric: about(word, `${metric} (${imperial})`),
        imperial: about(word, `${imperial} (${metric})`)
      })
    }
  ]
}

function trim(value: number, digits: number): string {
  return String(Number(value.toFixed(digits)))
}

const RULES: Rule[] = [
  ...pair("distance", KM, MILES),
  // Map tags: "18 miles · 29 km".
  {
    kind: "distance",
    pattern: String.raw`(${MILES}) · (${KM})`,
    read: ([miles, km]) => ({
      metric: `${km} · ${miles}`,
      imperial: `${miles} · ${km}`
    })
  },
  ...pair("temperature", DEG_C, DEG_F),
  ...pair("rain", MM, INCHES),
  // Packing reasons print the climate figure in metric only.
  {
    kind: "temperature",
    pattern: String.raw`(${NUM}) °C`,
    read: ([celsius], before) => {
      // A difference between two temperatures has no 32 degree offset.
      const offset = /swing of $/.test(before) ? 0 : 32
      const fahrenheit = trim((Number(celsius) * 9) / 5 + offset, 0)
      return {
        metric: `${celsius} °C`,
        imperial: `${fahrenheit}°F (${celsius} °C)`
      }
    }
  },
  {
    kind: "rain",
    pattern: String.raw`(${NUM}) mm(?= of rain)`,
    read: ([mm]) => {
      const value = Number(mm) / 25.4
      const inches = trim(value, value < 0.1 ? 2 : 1)
      return {
        metric: `${mm} mm`,
        imperial: `${inches} ${inches === "1" ? "inch" : "inches"} (${mm} mm)`
      }
    }
  }
]

const MATCHERS = RULES.map(rule => ({
  ...rule,
  regex: new RegExp(rule.pattern, "g")
}))

export function splitMeasurements(text: string): MeasureSegment[] {
  const segments: MeasureSegment[] = []
  let cursor = 0
  while (cursor < text.length) {
    let best: { match: RegExpExecArray; rule: Rule } | null = null
    for (const rule of MATCHERS) {
      rule.regex.lastIndex = cursor
      const match = rule.regex.exec(text)
      // Earliest wins; on a tie the earlier rule, which is the paired form.
      if (match && (!best || match.index < best.match.index)) {
        best = { match, rule }
      }
    }
    if (!best) break
    const { match, rule } = best
    if (match.index > cursor) segments.push(text.slice(cursor, match.index))
    segments.push({
      kind: rule.kind,
      ...rule.read(
        match.slice(1).map(group => group ?? ""),
        text.slice(0, match.index)
      )
    })
    cursor = match.index + match[0].length
  }
  if (cursor < text.length) segments.push(text.slice(cursor))
  return segments
}
