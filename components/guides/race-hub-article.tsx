import { AffiliateAdTag } from "@/components/affiliate-ad-tag"
import { rehypeGuideSections } from "@/components/guides/rehype-guide-sections"
import { rehypeGuideIntro } from "@/components/guides/rehype-guide-intro"
import { demotedMarkdownHeadings } from "@/components/design/markdown-headings"
import { GuideTableScroll } from "@/components/guides/guide-table-scroll"
import {
  rehypeTableCellLabels,
  rehypeTableSectionTitles
} from "@/components/guides/guide-markdown"
import { regionLabelForTable } from "@/lib/guide-table-scroll"
import { AFFILIATE_LINK_REL } from "@/lib/race-hub-subpages"
import Link from "next/link"
import type { ReactNode } from "react"
import ReactMarkdown from "react-markdown"
import type { Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import "@/styles/prose.css"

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

function isSponsoredHref(href: string): boolean {
  try {
    const host = new URL(href).hostname.toLowerCase().replace(/^www\./, "")
    return host === "pxf.io" || host.endsWith(".pxf.io")
  } catch {
    return false
  }
}

const SPONSORED_ANCHOR =
  /<a href="([^"]+)" rel="sponsored nofollow">([^<]+)<\/a>/g

/** Hrefs the approved copy marks rel="sponsored", so each gets an Ad tag. */
export function sponsoredHrefs(source: string): Set<string> {
  return new Set(Array.from(source.matchAll(SPONSORED_ANCHOR), m => m[1]))
}

/** HTML anchors in the approved copy become markdown links with the same rel. */
export function articleMarkdown(source: string): string {
  return source.replace(
    SPONSORED_ANCHOR,
    (_, href, label) => `[${label}](${href})`
  )
}

export function RaceHubArticle({
  source,
  markAnswerFirst = true,
  beforeFirstHeading = false,
  scrollLabel,
  sectionTitle
}: {
  source: string
  markAnswerFirst?: boolean
  beforeFirstHeading?: boolean
  scrollLabel?: string
  sectionTitle?: string
}) {
  let paragraph = 0
  const sponsored = sponsoredHrefs(source)
  const components: Components = {
    ...demotedMarkdownHeadings,
    a: ({ href, children }) => {
      if (!href) return <>{children}</>
      if (href.startsWith("/")) return <Link href={href}>{children}</Link>
      if (isSponsoredHref(href) || sponsored.has(href)) {
        return (
          <>
            <a href={href} rel={AFFILIATE_LINK_REL}>
              {children}
            </a>
            {/* No-break space: the tag never wraps away from its link. */}
            {"\u00a0"}
            <AffiliateAdTag />
          </>
        )
      }
      return <a href={href}>{children}</a>
    },
    p: ({ children, className, node: _node, ...props }) => {
      paragraph += 1
      const introClass =
        typeof className === "string" && className ? ` ${className}` : ""
      if (markAnswerFirst && paragraph === 1) {
        return (
          <p
            data-answer-first
            className={`text-base leading-relaxed${introClass}`}
            {...props}
          >
            {children}
          </p>
        )
      }
      return (
        <p className={`leading-relaxed${introClass}`} {...props}>
          {children}
        </p>
      )
    },
    h2: ({ children }) => (
      <h2 id={headingId(children)} className="text-h2 font-semibold">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 id={headingId(children)} className="text-lg font-semibold">
        {children}
      </h3>
    ),
    table: ({ children, ...props }) => {
      const heading = String(
        (props as { "data-region-title"?: string })["data-region-title"] ?? ""
      ).trim()
      return (
        <GuideTableScroll
          label={regionLabelForTable(scrollLabel, heading || sectionTitle)}
        >
          <table className="w-full border-collapse text-left text-sm">
            {children}
          </table>
        </GuideTableScroll>
      )
    },
    th: ({ children }) => (
      <th scope="col" className="border-b px-3 py-2 font-semibold">
        {children}
      </th>
    ),
    td: ({ children, node: _node, ...props }) => (
      <td {...props} className="border-b px-3 py-2">
        <span className="guide-tracker-value">{children}</span>
      </td>
    )
  }

  return (
    <div className="prose prose-neutral dark:prose-invert max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeTableCellLabels,
          rehypeTableSectionTitles,
          [
            rehypeGuideIntro,
            { answerFirst: markAnswerFirst, beforeFirstHeading }
          ],
          rehypeGuideSections
        ]}
        components={components}
      >
        {articleMarkdown(source)}
      </ReactMarkdown>
    </div>
  )
}
