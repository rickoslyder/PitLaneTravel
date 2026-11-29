import Link from "next/link"
import type { ReactNode } from "react"
import { demotedMarkdownHeadings } from "@/components/design/markdown-headings"
import ReactMarkdown from "react-markdown"
import type { Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { guideAffiliateRel } from "@/lib/guide-links"
import "@/styles/prose.css"

type HastNode = {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

function hastText(node: HastNode): string {
  if (node.type === "text") return node.value ?? ""
  return (node.children ?? []).map(hastText).join("")
}

function eachElement(
  node: HastNode,
  tagName: string,
  fn: (n: HastNode) => void
) {
  for (const child of node.children ?? []) {
    if (child.type !== "element") continue
    if (child.tagName === tagName) fn(child)
    eachElement(child, tagName, fn)
  }
}

/**
 * Copies each column heading onto its body cells as `data-label`, so a wide
 * tracker table can be shown as one card per row on a phone.
 */
export function rehypeTableCellLabels() {
  return (tree: HastNode) => {
    eachElement(tree, "table", table => {
      const labels: string[] = []
      eachElement(table, "th", th => {
        labels.push(hastText(th).trim())
      })
      eachElement(table, "tbody", tbody => {
        eachElement(tbody, "tr", row => {
          const cells = (row.children ?? []).filter(
            child => child.type === "element" && child.tagName === "td"
          )
          cells.forEach((cell, index) => {
            const label = labels[index]
            if (label) {
              cell.properties = { ...cell.properties, dataLabel: label }
            }
          })
        })
      })
    })
  }
}

function headingText(children: ReactNode): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children)
  }
  if (Array.isArray(children)) return children.map(headingText).join("")
  if (children && typeof children === "object" && "props" in children) {
    const element = children as { props?: { children?: ReactNode } }
    return headingText(element.props?.children)
  }
  return ""
}

function headingId(children: ReactNode): string {
  return headingText(children)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
}

function markdownComponents(fitWideTables: boolean): Components {
  return {
    a: ({ href, children }) => {
      if (!href) return <>{children}</>
      if (href.startsWith("/")) {
        return <Link href={href}>{children}</Link>
      }
      const rel = guideAffiliateRel(href)
      if (rel) {
        return (
          <a href={href} target="_blank" rel={rel}>
            {children}
          </a>
        )
      }
      return <a href={href}>{children}</a>
    },
    ...demotedMarkdownHeadings,
    h2: ({ children }) => (
      <h2 id={headingId(children)} className="text-h2">
        {children}
      </h2>
    ),
    h3: ({ children }) => <h3 id={headingId(children)}>{children}</h3>,
    table: ({ children }) => (
      <div className="my-6 overflow-x-auto">
        <table
          className={
            fitWideTables ? "guide-tracker w-full max-w-full" : undefined
          }
        >
          {children}
        </table>
      </div>
    )
  }
}

const TRACKER_TABLE_STYLE = `
table.guide-tracker:has(tr > th:nth-child(6):last-child) {
  width: 100%;
  max-width: 100%;
  table-layout: fixed;
}
table.guide-tracker:has(tr > th:nth-child(6):last-child) th,
table.guide-tracker:has(tr > th:nth-child(6):last-child) td,
table.guide-tracker:has(tr > th:nth-child(6):last-child) a {
  overflow-wrap: break-word;
  word-break: normal;
  white-space: normal;
  vertical-align: top;
  -webkit-hyphens: auto;
  hyphens: auto;
}
@media (max-width: 639px) {
  table.guide-tracker:has(tr > th:nth-child(6):last-child),
  table.guide-tracker:has(tr > th:nth-child(6):last-child) tbody,
  table.guide-tracker:has(tr > th:nth-child(6):last-child) tr,
  table.guide-tracker:has(tr > th:nth-child(6):last-child) td {
    display: block;
    width: 100% !important;
  }
  table.guide-tracker:has(tr > th:nth-child(6):last-child) thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  table.guide-tracker:has(tr > th:nth-child(6):last-child) tr {
    padding-block: 0.75rem;
    border-bottom: 1px solid hsl(var(--border));
  }
  table.guide-tracker:has(tr > th:nth-child(6):last-child) td {
    display: grid;
    grid-template-columns: 7.5rem 1fr;
    gap: 0.75rem;
    padding: 0.125rem 0 !important;
  }
  table.guide-tracker:has(tr > th:nth-child(6):last-child) td::before {
    content: attr(data-label);
    font-weight: 600;
  }
  table.guide-tracker:has(tr > th:nth-child(6):last-child) td:first-child {
    font-weight: 600;
  }
}
table.guide-tracker:has(tr > th:nth-child(6):last-child) th,
table.guide-tracker:has(tr > th:nth-child(6):last-child) td {
  overflow: hidden;
  padding-inline: 0.25rem;
}
table.guide-tracker:has(tr > th:nth-child(6):last-child) th:first-child,
table.guide-tracker:has(tr > th:nth-child(6):last-child) td:first-child {
  padding-inline-start: 0;
}
table.guide-tracker:has(tr > th:nth-child(6):last-child) th:last-child,
table.guide-tracker:has(tr > th:nth-child(6):last-child) td:last-child {
  padding-inline-end: 0;
}
table.guide-tracker:has(tr > th:nth-child(6):last-child) tr > :nth-child(1) { width: 20%; }
table.guide-tracker:has(tr > th:nth-child(6):last-child) tr > :nth-child(2) { width: 13%; }
table.guide-tracker:has(tr > th:nth-child(6):last-child) tr > :nth-child(3) { width: 14%; }
table.guide-tracker:has(tr > th:nth-child(6):last-child) tr > :nth-child(4) { width: 20%; }
table.guide-tracker:has(tr > th:nth-child(6):last-child) tr > :nth-child(5) { width: 21%; }
table.guide-tracker:has(tr > th:nth-child(6):last-child) tr > :nth-child(6) { width: 12%; }
`

export function GuideMarkdown({
  source,
  fitWideTables = false
}: {
  source: string
  fitWideTables?: boolean
}) {
  return (
    <div className="prose prose-neutral dark:prose-invert prose-headings:scroll-mt-24 prose-p:leading-relaxed prose-a:font-medium max-w-none">
      {fitWideTables ? <style>{TRACKER_TABLE_STYLE}</style> : null}
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={fitWideTables ? [rehypeTableCellLabels] : []}
        components={markdownComponents(fitWideTables)}
      >
        {source}
      </ReactMarkdown>
    </div>
  )
}
