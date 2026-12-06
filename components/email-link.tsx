/*
<ai_context>
Cloudflare Email Address Obfuscation rewrites mailto: links into
/cdn-cgi/l/email-protection links that 404 for crawlers and no-JS clients.
Wrapping the anchor in Cloudflare's documented <!--email_off--> markers keeps
the raw mailto link intact. Rendered through a span so the markers survive
React's HTML escaping.
</ai_context>
*/

/** Escape text for safe interpolation into an HTML text or attribute context. */
export function escapeEmailHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/**
 * Build the mailto anchor wrapped in Cloudflare's email_off markers. Both the
 * address and the class name are escaped, so neither can inject markup.
 */
export function emailLinkHtml(email: string, className?: string): string {
  const safeEmail = escapeEmailHtml(email)
  const classAttribute = className
    ? ` class="${escapeEmailHtml(className)}"`
    : ""
  return `<!--email_off--><a href="mailto:${safeEmail}"${classAttribute}>${safeEmail}</a><!--/email_off-->`
}

export interface EmailLinkProps {
  email: string
  className?: string
}

/**
 * Renders `mailto:<email>` showing the address, inside Cloudflare's email_off
 * markers so the obfuscation proxy leaves it alone.
 */
export function EmailLink({ email, className }: EmailLinkProps) {
  return (
    <span
      dangerouslySetInnerHTML={{ __html: emailLinkHtml(email, className) }}
    />
  )
}
