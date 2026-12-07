/** Join clauses without producing "150 km. by the recommended route". */
export function joinFactClauses(
  ...parts: Array<string | null | undefined>
): string {
  const bits = parts
    .map(part => part?.trim())
    .filter((part): part is string => Boolean(part))
  if (bits.length === 0) return ""
  return bits.reduce((left, right) => {
    const lead = left.replace(/[.]+$/, "")
    const startsLower = /^[a-z]/.test(right)
    const next = startsLower
      ? right.charAt(0).toUpperCase() + right.slice(1)
      : right
    return `${lead}. ${next}`
  })
}
