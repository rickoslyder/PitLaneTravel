import { demotedMarkdownHeadings } from "@/components/design/markdown-headings"
import { rehypeTableSectionTitles } from "@/components/guides/guide-markdown"
import { GuideTableScroll } from "@/components/guides/guide-table-scroll"
import { regionLabelForTable } from "@/lib/guide-table-scroll"
import { AffiliateAdTag } from "@/components/affiliate-ad-tag"
import { guideAffiliateRel } from "@/lib/guide-links"
import type { TravelHub } from "@/lib/travel-hubs"
import {
  resolveTravelHubCircuitHref,
  type TravelHubCircuitLinkContext
} from "@/lib/travel-hub-circuit-links"
import Link from "next/link"
import ReactMarkdown from "react-markdown"
import type { Components } from "react-markdown"
import rehypeRaw from "rehype-raw"
import remarkGfm from "remark-gfm"
import "@/styles/prose.css"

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

function markdownComponents(
  scrollLabel: string,
  circuitLinks?: TravelHubCircuitLinkContext
): Components {
  return {
    ...demotedMarkdownHeadings,
    a: ({ href, children }) => {
      if (!href || !isSafeHref(href)) return <>{children}</>
      if (href.startsWith("#")) {
        return <a href={href}>{children}</a>
      }
      if (href.startsWith("/")) {
        const resolved = circuitLinks
          ? resolveTravelHubCircuitHref(href, circuitLinks)
          : href
        return <Link href={resolved}>{children}</Link>
      }
      const affiliateRel = guideAffiliateRel(href)
      return (
        <a
          href={href}
          target="_blank"
          rel={affiliateRel ?? "noopener noreferrer"}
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
    h2: ({ id, children }) => (
      <h2 id={id} className="text-h2 scroll-mt-24 font-semibold">
        {children}
      </h2>
    ),
    h3: ({ id, children }) => (
      <h3 id={id} className="scroll-mt-24 font-semibold">
        {children}
      </h3>
    ),
    tr: ({ id, children }) => (
      <tr id={id} className={id ? "scroll-mt-24" : undefined}>
        {children}
      </tr>
    ),
    table: ({ children, ...props }) => {
      const heading = String(
        (props as { "data-region-title"?: string })["data-region-title"] ?? ""
      ).trim()
      return (
        <GuideTableScroll label={regionLabelForTable(scrollLabel, heading)}>
          <table>{children}</table>
        </GuideTableScroll>
      )
    }
  }
}

export function TravelHubArticle({
  hub,
  circuitLinks
}: {
  hub: TravelHub
  circuitLinks?: TravelHubCircuitLinkContext
}) {
  return (
    <div className="prose prose-neutral dark:prose-invert prose-headings:scroll-mt-24 prose-p:leading-relaxed prose-a:font-medium max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeTableSectionTitles]}
        components={markdownComponents(hub.title, circuitLinks)}
      >
        {hub.body}
      </ReactMarkdown>
      {hub.sources.length > 0 ? (
        <section className="mt-10 space-y-3">
          <h2 id="sources" className="text-h2 scroll-mt-24 font-semibold">
            Sources
          </h2>
          <ul>
            {hub.sources.map(href => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {href}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
