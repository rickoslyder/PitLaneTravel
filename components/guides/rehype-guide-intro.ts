/**
 * Rehype plugin that marks up a guide's introduction so the shared stylesheet
 * can lay it out as a full-width lead block instead of a narrow running-text
 * column. It only adds class names: every paragraph stays where it was.
 *
 * - The article's first paragraph (the answer-first overview) gets
 *   `guide-lead`.
 * - The affiliate-disclosure note (a paragraph that mentions "affiliate
 *   link") gets `guide-affiliate-note`.
 * - Every other paragraph before the first `##` heading gets `guide-intro`.
 *
 * Because guide figures split one article across several markdown fragments,
 * the plugin needs two facts computed by the figure segmenter:
 * - `answerFirst`: this fragment begins the article, so its first paragraph
 *   is the lead.
 * - `beforeFirstHeading`: no `##`/`###` heading has appeared yet, so the
 *   fragment still sits inside the introduction.
 */

type HastNode = {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

function textOf(node: HastNode): string {
  if (node.type === "text") return node.value ?? ""
  return (node.children ?? []).map(textOf).join("")
}

function isElement(node: HastNode, tag?: string): boolean {
  return node.type === "element" && (tag === undefined || node.tagName === tag)
}

function addClass(node: HastNode, className: string) {
  const existing = node.properties?.className
  const list = Array.isArray(existing) ? existing.map(String) : []
  node.properties = { ...node.properties, className: [...list, className] }
}

const AFFILIATE_NOTE = /affiliate links?/i

export function rehypeGuideIntro({
  answerFirst = false,
  beforeFirstHeading = false
}: {
  answerFirst?: boolean
  beforeFirstHeading?: boolean
} = {}) {
  return (tree: HastNode) => {
    if (!beforeFirstHeading) return
    const children = tree.children ?? []
    let firstParagraph = true
    for (const node of children) {
      if (!isElement(node)) continue
      if (node.tagName === "h2") break
      if (node.tagName !== "p") continue
      const text = textOf(node)
      if (AFFILIATE_NOTE.test(text)) {
        addClass(node, "guide-affiliate-note")
      } else if (answerFirst && firstParagraph) {
        addClass(node, "guide-lead")
      } else {
        addClass(node, "guide-intro")
      }
      firstParagraph = false
    }
  }
}
