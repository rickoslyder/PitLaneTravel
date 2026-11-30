import Link from "next/link"
import type { ReactNode } from "react"
import { demotedMarkdownHeadings } from "@/components/design/markdown-headings"
import ReactMarkdown from "react-markdown"
import type { Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { GuideTableScroll } from "@/components/guides/guide-table-scroll"
import { guideAffiliateRel } from "@/lib/guide-links"
import {
  AffiliateAdTag,
  AffiliateAdWrap,
  stripVisibleAffiliateSuffix
} from "@/components/affiliate-ad-tag"
import { regionLabelForTable } from "@/lib/guide-table-scroll"
import "@/styles/prose.css"
import "@/styles/guide-tracker.css"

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

/**
 * Stamps each table with the heading just above it, so several tables
 * on one guide can have unique scroll-region names.
 */
export function rehypeTableSectionTitles() {
  return (tree: HastNode) => {
    let lastHeading = ""
    const walk = (node: HastNode) => {
      if (node.type === "element") {
        if (node.tagName === "h2" || node.tagName === "h3") {
          lastHeading = hastText(node).trim()
        } else if (node.tagName === "table" && lastHeading) {
          node.properties = {
            ...node.properties,
            dataRegionTitle: lastHeading
          }
        }
      }
      for (const child of node.children ?? []) walk(child)
    }
    walk(tree)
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

function markdownComponents(
  fitWideTables: boolean,
  scrollWideTables: boolean,
  scrollLabel?: string,
  sectionTitle?: string
): Components {
  return {
    a: ({ href, children }) => {
      if (!href) return <>{children}</>
      if (href.startsWith("/")) {
        return <Link href={href}>{children}</Link>
      }
      const rel = guideAffiliateRel(href)
      if (rel) {
        return (
          <AffiliateAdWrap>
            <a href={href} target="_blank" rel={rel}>
              {children}
            </a>{" "}
            <AffiliateAdTag />
          </AffiliateAdWrap>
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
    tr: ({ children }) =>
      fitWideTables ? <tr role="row">{children}</tr> : <tr>{children}</tr>,
    th: ({ children }) =>
      fitWideTables ? (
        <th scope="col" role="columnheader">
          {children}
        </th>
      ) : (
        <th>{children}</th>
      ),
    td: ({ children, node: _node, ...props }) => (
      <td {...props} role={fitWideTables ? "cell" : undefined}>
        <span className="guide-tracker-value">{children}</span>
      </td>
    ),
    table: ({ children, ...props }) => {
      const heading = String(
        (props as { "data-region-title"?: string })["data-region-title"] ?? ""
      ).trim()
      const table = (
        <table
          className={
            fitWideTables
              ? scrollWideTables
                ? "guide-tracker guide-tracker-scroll"
                : "guide-tracker w-full max-w-full"
              : undefined
          }
          role={fitWideTables ? "table" : undefined}
        >
          {children}
        </table>
      )
      return (
        <GuideTableScroll
          label={regionLabelForTable(scrollLabel, heading || sectionTitle)}
        >
          {table}
        </GuideTableScroll>
      )
    }
  }
}

export function GuideMarkdown({
  source,
  fitWideTables = false,
  scrollWideTables = false,
  scrollLabel,
  sectionTitle
}: {
  source: string
  fitWideTables?: boolean
  /** From 640px, let five-column tables scroll inside this box. */
  scrollWideTables?: boolean
  /** Optional page prefix for the table's region name. */
  scrollLabel?: string
  /** Fallback heading when a figure splits the heading from the table. */
  sectionTitle?: string
}) {
  return (
    <div className="prose prose-neutral dark:prose-invert prose-headings:scroll-mt-24 prose-p:leading-relaxed prose-a:font-medium max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          ...(fitWideTables ? [rehypeTableCellLabels] : []),
          rehypeTableSectionTitles
        ]}
        components={markdownComponents(
          fitWideTables,
          scrollWideTables,
          scrollLabel,
          sectionTitle
        )}
      >
        {stripVisibleAffiliateSuffix(source)}
      </ReactMarkdown>
    </div>
  )
}
