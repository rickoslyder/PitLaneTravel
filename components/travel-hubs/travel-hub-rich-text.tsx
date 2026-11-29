import Link from "next/link"
import ReactMarkdown from "react-markdown"
import rehypeRaw from "rehype-raw"
import remarkGfm from "remark-gfm"
import type { Components } from "react-markdown"
import { demotedMarkdownHeadings } from "@/components/design/markdown-headings"
import {
  AffiliateAdTag,
  stripVisibleAffiliateSuffix
} from "@/components/affiliate-ad-tag"
import { guideAffiliateRel } from "@/lib/guide-links"

function isSafeHref(href: string): boolean {
  if (href.startsWith("/") || href.startsWith("#")) {
    return !href.startsWith("//")
  }
  try {
    const url = new URL(href)
    return url.protocol === "https:"
  } catch {
    return false
  }
}

const components: Components = {
  ...demotedMarkdownHeadings,
  p: ({ children }) => (
    <p className="text-body text-foreground leading-7">{children}</p>
  ),
  a: ({ href, children }) => {
    if (!href || !isSafeHref(href)) return <>{children}</>
    if (href.startsWith("#") || href.startsWith("/")) {
      return (
        <Link href={href} className="underline underline-offset-2">
          {children}
        </Link>
      )
    }
    const affiliateRel = guideAffiliateRel(href)
    return (
      <a
        href={href}
        target="_blank"
        rel={affiliateRel ?? "noopener noreferrer"}
        className="underline underline-offset-2"
      >
        {children}
        {affiliateRel ? (
          <>
            {" "}
            <AffiliateAdTag />
          </>
        ) : null}
      </a>
    )
  },
  ul: ({ children }) => (
    <ul className="mt-3 list-disc space-y-1 pl-5">{children}</ul>
  ),
  li: ({ children }) => <li className="leading-7">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold">{children}</strong>
  )
}

export function TravelHubRichText({
  source,
  className
}: {
  source: string
  className?: string
}) {
  if (!source.trim()) return null
  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={components}
      >
        {stripVisibleAffiliateSuffix(source)}
      </ReactMarkdown>
    </div>
  )
}
