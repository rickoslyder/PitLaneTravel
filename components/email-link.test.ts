import { describe, expect, it } from "vitest"
import { emailLinkHtml, escapeEmailHtml } from "./email-link"

describe("emailLinkHtml", () => {
  it("wraps the mailto anchor in Cloudflare's email_off markers", () => {
    const html = emailLinkHtml("support@pitlanetravel.com")
    expect(html.startsWith("<!--email_off-->")).toBe(true)
    expect(html.endsWith("<!--/email_off-->")).toBe(true)
    expect(html).toContain('href="mailto:support@pitlanetravel.com"')
    expect(html).toContain(">support@pitlanetravel.com</a>")
  })

  it("keeps a caller-supplied class on the anchor", () => {
    const html = emailLinkHtml(
      "legal@pitlanetravel.com",
      "text-muted-foreground hover:text-foreground"
    )
    expect(html).toContain(
      'class="text-muted-foreground hover:text-foreground"'
    )
  })

  it("escapes the email so it cannot inject markup", () => {
    const html = emailLinkHtml('"><script>alert(1)</script>@x.com')
    expect(html).not.toContain("<script>")
    expect(html).toContain("&quot;&gt;&lt;script&gt;")
    expect(html).toContain("&lt;script&gt;")
  })

  it("escapes the class name so it cannot inject markup", () => {
    const html = emailLinkHtml(
      "support@pitlanetravel.com",
      'x" onclick="evil()'
    )
    expect(html).not.toContain('onclick="evil()"')
    expect(html).toContain("x&quot; onclick=&quot;evil()")
  })
})

describe("escapeEmailHtml", () => {
  it("escapes every HTML-significant character", () => {
    expect(escapeEmailHtml(`&<>"'`)).toBe("&amp;&lt;&gt;&quot;&#39;")
  })
})
