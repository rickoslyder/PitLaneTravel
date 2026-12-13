/**
 * Rehype plugin that marks up three kinds of end-of-guide sections so the
 * stylesheet can lay them out: FAQ cards, and the "Where next" and "Sources"
 * lists. It only adds wrappers and
 * class names: every paragraph, list item and link stays where it was.
 *
 * - FAQ sections whose entries are all "bold question, then answer"
 *   paragraphs are wrapped in `div[data-guide-faq]`.
 * - The list under "Where next" and similar headings gets `guide-link-list`.
 * - The list under "Sources" gets `guide-source-list`.
 */

type HastNode = {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

const FAQ_HEADING = /^(frequently asked questions|faqs?)$/i
const NEXT_HEADING = /^(where next|where to look next|related guides)$/i
const SOURCES_HEADING = /^sources$/i

function textOf(node: HastNode): string {
  if (node.type === "text") return node.value ?? ""
  return (node.children ?? []).map(textOf).join("")
}

function isElement(node: HastNode, tag?: string): boolean {
  return node.type === "element" && (tag === undefined || node.tagName === tag)
}

function isBlank(node: HastNode): boolean {
  return node.type === "text" && (node.value ?? "").trim() === ""
}

/** A paragraph that opens with bold text, like a question. */
function isQuestionAndAnswer(node: HastNode): boolean {
  if (!isElement(node, "p")) return false
  const first = (node.children ?? []).find(child => !isBlank(child))
  return first !== undefined && isElement(first, "strong")
}

function addClass(node: HastNode, className: string) {
  const existing = node.properties?.className
  const list = Array.isArray(existing) ? existing.map(String) : []
  node.properties = { ...node.properties, className: [...list, className] }
}

function nextElementIndex(children: HastNode[], from: number): number {
  for (let index = from; index < children.length; index += 1) {
    if (!isBlank(children[index])) return index
  }
  return -1
}

export function rehypeGuideSections() {
  return (tree: HastNode) => {
    const children = tree.children ?? []
    for (let index = 0; index < children.length; index += 1) {
      const node = children[index]
      if (!isElement(node, "h2")) continue
      const heading = textOf(node).trim()

      if (NEXT_HEADING.test(heading) || SOURCES_HEADING.test(heading)) {
        const at = nextElementIndex(children, index + 1)
        if (at >= 0 && isElement(children[at], "ul")) {
          addClass(
            children[at],
            NEXT_HEADING.test(heading) ? "guide-link-list" : "guide-source-list"
          )
        }
        continue
      }

      if (!FAQ_HEADING.test(heading)) continue
      let end = index + 1
      while (end < children.length && !isElement(children[end], "h2")) end += 1
      const section = children.slice(index + 1, end)
      const entries = section.filter(child => !isBlank(child))
      if (entries.length === 0 || !entries.every(isQuestionAndAnswer)) continue
      const wrapper: HastNode = {
        type: "element",
        tagName: "div",
        properties: { dataGuideFaq: "" },
        children: section
      }
      children.splice(index + 1, section.length, wrapper)
    }
  }
}
