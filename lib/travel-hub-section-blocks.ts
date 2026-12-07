export type TravelHubBullet = {
  title: string | null
  text: string
}

const BOLD_LEAD = /^\*\*(.+?)\*\*\s*/
const COLON_LEAD = /^([^:]{2,80}):\s+/

export function parseMarkdownBullets(body: string): TravelHubBullet[] {
  const bullets: TravelHubBullet[] = []
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line.startsWith("- ")) continue
    const item = line.slice(2).trim()
    const lead = BOLD_LEAD.exec(item)
    if (lead) {
      bullets.push({
        title: lead[1].replace(/\.$/, ""),
        text: item.slice(lead[0].length).trim()
      })
      continue
    }
    const colon = COLON_LEAD.exec(item)
    if (colon && !item.slice(colon[0].length).startsWith("http")) {
      bullets.push({
        title: colon[1].trim(),
        text: item.slice(colon[0].length).trim()
      })
    } else {
      bullets.push({ title: null, text: item })
    }
  }
  return bullets
}

export function sectionProse(body: string): string {
  return body
    .replace(/<h2\b[\s\S]*?<\/h2>/g, "")
    .replace(/^-\s.+$/gm, "")
    .trim()
}
