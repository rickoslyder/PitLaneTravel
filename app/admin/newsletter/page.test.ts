import { readFileSync } from "node:fs"
import path from "node:path"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const pageMocks = vi.hoisted(() => {
  const redirect = vi.fn((destination: string) => {
    throw Object.assign(new Error(`NEXT_REDIRECT:${destination}`), {
      digest: `NEXT_REDIRECT;replace;${destination};307;`
    })
  })
  const requireAdmin = vi.fn()
  const getAuthedUserId = vi.fn()
  const getProfileAction = vi.fn()
  const loadAdminNewsletterOverview = vi.fn()
  return {
    redirect,
    requireAdmin,
    getAuthedUserId,
    getProfileAction,
    loadAdminNewsletterOverview
  }
})

vi.mock("next/navigation", () => ({
  redirect: pageMocks.redirect,
  usePathname: () => "/admin/newsletter"
}))

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string
    children: React.ReactNode
  }) => React.createElement("a", { href, ...rest }, children)
}))

vi.mock("@/app/global-styles", () => ({}))
vi.mock("@/styles/admin.css", () => ({}))

vi.mock("@/lib/auth", async importOriginal => {
  const actual = await importOriginal<typeof import("@/lib/auth")>()
  return {
    ...actual,
    requireAdmin: pageMocks.requireAdmin,
    getAuthedUserId: pageMocks.getAuthedUserId
  }
})

vi.mock("@/actions/db/profiles-actions", () => ({
  getProfileAction: pageMocks.getProfileAction
}))

vi.mock("@/lib/newsletter/admin-overview", () => ({
  loadAdminNewsletterOverview: pageMocks.loadAdminNewsletterOverview
}))

import AdminLayout from "@/app/admin/layout"
import { AdminSidebar } from "@/app/admin/_components/admin-sidebar"
import {
  NEWSLETTER_PLAN_WARNING_THRESHOLD,
  NEWSLETTER_POSTAL_ADDRESS,
  NEWSLETTER_POSTAL_ADDRESS_LINES,
  NEWSLETTER_RESEND_DAILY_CAP
} from "@/config/newsletter"
import type {
  SelectNlGateResult,
  SelectNlIssue,
  SelectNlItem,
  SelectNlSetting
} from "@/db/schema/newsletter-schema"
import { AuthError } from "@/lib/auth"
import {
  buildAdminNewsletterOverview,
  type AdminNewsletterOverview
} from "@/lib/newsletter/admin-overview-model"
import { evaluateSendingState } from "@/lib/newsletter/settings"
import {
  FORBIDDEN_PUBLIC_COPY,
  leaksInText
} from "@/lib/public-content-hygiene"
import { SITEMAP_STATIC_PATHS } from "@/lib/sitemap-routes"
import { DryRunPreview } from "./_components/dry-run-preview"
import { NewsletterAdminView } from "./_components/newsletter-admin-view"
import AdminNewsletterPage, { dynamic, metadata } from "./page"

const BASE_NOW = new Date("2027-03-11T15:00:00.000Z")

function makeSettings(
  overrides: Partial<SelectNlSetting> = {}
): SelectNlSetting {
  return {
    id: 1,
    sendingEnabled: false,
    dryRunIssuesRemaining: 3,
    dailySendCap: NEWSLETTER_RESEND_DAILY_CAP,
    canaryPercent: 5,
    canaryMin: 20,
    canaryMax: 200,
    canaryWaitMinutes: 60,
    bouncePausePct: "2.00",
    complaintPausePct: "0.10",
    complaintStopPct: "0.30",
    maxAlertsPerSubscriberPerDay: 1,
    postalAddress: NEWSLETTER_POSTAL_ADDRESS,
    senderName: "PitLane Travel",
    senderAddress: "updates@notifications.pitlanetravel.com",
    createdAt: BASE_NOW,
    updatedAt: BASE_NOW,
    ...overrides
  }
}

function makeEmptyOverview(
  settingsOverrides: Partial<SelectNlSetting> = {},
  env: Record<string, string | undefined> = {}
): AdminNewsletterOverview {
  const settings = makeSettings(settingsOverrides)
  return buildAdminNewsletterOverview({
    settings,
    sendingState: evaluateSendingState(settings, env),
    env,
    issues: [],
    issueItems: [],
    gateResults: [],
    sendCounts: [],
    subscriberCounts: []
  })
}

function extractHeadingLevels(html: string): number[] {
  return [...html.matchAll(/<h([1-6])\b/gi)].map(match => Number(match[1]))
}

beforeEach(() => {
  pageMocks.redirect.mockClear()
  pageMocks.requireAdmin.mockReset()
  pageMocks.getAuthedUserId.mockReset()
  pageMocks.getProfileAction.mockReset()
  pageMocks.loadAdminNewsletterOverview.mockReset()
})

describe("app/admin/newsletter metadata, routing, and sidebar", () => {
  it("stays non-indexable, excluded from sitemap, disallowed in robots.txt, and linked in the admin sidebar", () => {
    expect(dynamic).toBe("force-dynamic")
    expect(metadata.robots).toEqual({ index: false, follow: false })
    expect(metadata.alternates).toEqual({ canonical: null })
    expect(
      SITEMAP_STATIC_PATHS.some(pathname => pathname.startsWith("/admin"))
    ).toBe(false)

    const sitemapSource = readFileSync(
      path.join(process.cwd(), "app/sitemap.ts"),
      "utf8"
    )
    expect(sitemapSource).not.toContain("/admin/newsletter")

    const robotsSource = readFileSync(
      path.join(process.cwd(), "public/robots.txt"),
      "utf8"
    )
    expect(robotsSource).toContain("Disallow: /admin/")

    const sidebarHtml = renderToStaticMarkup(React.createElement(AdminSidebar))
    expect(sidebarHtml).toContain('href="/admin/newsletter"')
    expect(sidebarHtml).toContain("Newsletter")
  })
})

describe("app/admin/newsletter admin guard", () => {
  it("redirects signed-out callers to / without reading newsletter data", async () => {
    pageMocks.requireAdmin.mockRejectedValueOnce(
      new AuthError("Authentication required", 401)
    )

    await expect(
      AdminNewsletterPage({ searchParams: Promise.resolve({}) })
    ).rejects.toThrow("NEXT_REDIRECT:/")
    expect(pageMocks.redirect).toHaveBeenCalledWith("/")
    expect(pageMocks.loadAdminNewsletterOverview).not.toHaveBeenCalled()
  })

  it("redirects signed-in non-admin callers to / without reading newsletter data", async () => {
    pageMocks.requireAdmin.mockRejectedValueOnce(
      new AuthError("Administrator access required", 403)
    )

    await expect(
      AdminNewsletterPage({ searchParams: Promise.resolve({}) })
    ).rejects.toThrow("NEXT_REDIRECT:/")
    expect(pageMocks.redirect).toHaveBeenCalledWith("/")
    expect(pageMocks.loadAdminNewsletterOverview).not.toHaveBeenCalled()
  })

  it("enforces the existing AdminLayout denied redirect for non-admin users", async () => {
    pageMocks.getAuthedUserId.mockResolvedValueOnce(null)
    await expect(
      AdminLayout({ children: React.createElement("div", null, "secret") })
    ).rejects.toThrow("NEXT_REDIRECT:/")

    pageMocks.getAuthedUserId.mockResolvedValueOnce("user_nonadmin_1")
    pageMocks.getProfileAction.mockResolvedValueOnce({
      isSuccess: true,
      message: "ok",
      data: { isAdmin: false }
    })
    await expect(
      AdminLayout({ children: React.createElement("div", null, "secret") })
    ).rejects.toThrow("NEXT_REDIRECT:/")
    expect(pageMocks.redirect).toHaveBeenCalledWith("/")
  })
})

describe("app/admin/newsletter rendered states", () => {
  it("renders the empty state, dry-run counter, and all kill-switch reasons with zero mutation controls", async () => {
    pageMocks.requireAdmin.mockResolvedValueOnce({
      userId: "user_admin_1",
      isAdmin: true
    })
    pageMocks.loadAdminNewsletterOverview.mockResolvedValueOnce(
      makeEmptyOverview()
    )

    const element = await AdminNewsletterPage({
      searchParams: Promise.resolve({})
    })
    const html = renderToStaticMarkup(element)

    expect(html).toContain("Newsletter")
    expect(html).toContain("Read-only overview")
    expect(html).toContain("No newsletter issues yet")
    expect(html).toContain("3 of 3")
    expect(html).toContain("Sending allowed: No")
    expect(html).toContain("nl_settings.sending_enabled")
    expect(html).toContain("NEWSLETTER_SENDING_ENABLED")
    for (const line of NEWSLETTER_POSTAL_ADDRESS_LINES) {
      expect(html).toContain(line)
    }
    expect(html).toContain(
      "Database kill switch (nl_settings.sending_enabled) is off."
    )
    expect(html).toContain(
      "Environment flag (NEWSLETTER_SENDING_ENABLED) is not set to &quot;true&quot;."
    )
    expect(html).toContain("100/day · 3,000/month")
    expect(html).not.toContain("Resend free-plan send cap warning")

    expect(html).not.toContain("<form")
    expect(html).not.toContain("<iframe")
    expect(html.toLowerCase()).not.toContain("approve issue")
    expect(html.toLowerCase()).not.toContain("send now")
    expect(html.toLowerCase()).not.toContain("toggle kill")
    expect(html).not.toContain('role="switch"')
    expect(html).not.toContain('type="checkbox"')
    expect(leaksInText("app/admin/newsletter/page.tsx", html)).toEqual([])
  })

  it("renders a held issue with its hold reasons, failing gate details, and included items", async () => {
    const settings = makeSettings({ dryRunIssuesRemaining: 2 })
    const heldIssue: SelectNlIssue = {
      id: "issue-held-1",
      kind: "weekly",
      issueKey: "weekly-2027-03-18",
      status: "held",
      scheduledFor: new Date("2027-03-18T15:00:00.000Z"),
      sentAt: null,
      holdReason: "official source was last checked 26.5 hours ago (limit 24h)",
      dryRunReport: null,
      resumeAfter: null,
      createdAt: BASE_NOW,
      updatedAt: BASE_NOW
    }
    const item: SelectNlItem = {
      id: "item-1",
      changeType: "date-moved",
      seriesKey: "f1",
      circuitKey: "circuit-de-spa-francorchamps",
      raceKey: "race:belgian-grand-prix-2027-f1-2027",
      headline: "Belgian Grand Prix 2027 weekend moved by one week",
      body: "Official promoter notice moved the weekend dates to July 23-25, 2027.",
      factKey: "date",
      factValue: { date: "2027-07-25" },
      pagePath: "/races/belgian-grand-prix-2027-f1-2027",
      officialSourceUrl: "https://www.spagrandprix.com/en/news",
      secondarySourceUrl: "https://www.formula1.com/en/racing/2027",
      sourceCheckedAt: new Date("2027-03-17T12:30:00.000Z"),
      confidence: "high",
      status: "held",
      holdReason: "source_checked_at exceeded 24 hours",
      createdAt: BASE_NOW,
      updatedAt: BASE_NOW
    }
    const gateRows: SelectNlGateResult[] = [
      {
        id: "gate-1",
        issueId: heldIssue.id,
        itemId: item.id,
        gate: "g1_source_fresh",
        passed: false,
        detail: {
          ageHours: 26.5,
          maxAgeHours: 24,
          url: "https://www.spagrandprix.com/en/news"
        },
        runAt: new Date("2027-03-18T15:00:00.000Z"),
        createdAt: BASE_NOW,
        updatedAt: BASE_NOW
      },
      {
        id: "gate-2",
        issueId: heldIssue.id,
        itemId: null,
        gate: "g3_links",
        passed: false,
        detail: {
          linksChecked: 2,
          failed: [
            {
              url: "https://www.spagrandprix.com/en/broken",
              method: "get",
              finalStatus: 404,
              ok: false
            }
          ]
        },
        runAt: new Date("2027-03-18T15:00:00.000Z"),
        createdAt: BASE_NOW,
        updatedAt: BASE_NOW
      },
      {
        id: "gate-3",
        issueId: heldIssue.id,
        itemId: null,
        gate: "g4_leak_scan",
        passed: true,
        detail: { fieldsScanned: 6 },
        runAt: new Date("2027-03-18T15:00:00.000Z"),
        createdAt: BASE_NOW,
        updatedAt: BASE_NOW
      }
    ]

    const overview = buildAdminNewsletterOverview({
      settings,
      sendingState: evaluateSendingState(settings, {}),
      env: {},
      issues: [heldIssue],
      issueItems: [{ issueId: heldIssue.id, position: 1, item }],
      gateResults: gateRows,
      sendCounts: [],
      subscriberCounts: [{ status: "active", count: 42 }]
    })

    pageMocks.requireAdmin.mockResolvedValueOnce({
      userId: "user_admin_1",
      isAdmin: true
    })
    pageMocks.loadAdminNewsletterOverview.mockResolvedValueOnce(overview)

    const element = await AdminNewsletterPage({
      searchParams: Promise.resolve({ issue: heldIssue.id })
    })
    const html = renderToStaticMarkup(element)

    expect(html).toContain("weekly-2027-03-18")
    expect(html).toContain("Held")
    expect(html).toContain("Held reasons")
    expect(html).toContain(
      "official source was last checked 26.5 hours ago (limit 24h)"
    )
    expect(html).toContain("source_checked_at exceeded 24 hours")
    expect(html).toContain("Gate 1: Official source fresh")
    expect(html).toContain("Source age: 26.5 hours (limit 24h)")
    expect(html).toContain("Gate 3: Links return 200")
    expect(html).toContain(
      "Failed link: https://www.spagrandprix.com/en/broken — HTTP 404"
    )
    expect(html).toContain("Gate 4: Leak scan clean")
    expect(html).toContain("Belgian Grand Prix 2027 weekend moved by one week")
    expect(html).toContain("March 18, 2027, 15:00 UTC")
    expect(html).toContain("2 of 3")
    expect(html).not.toContain("<iframe")
    expect(html).not.toContain("<form")
    expect(leaksInText("app/admin/newsletter/page.tsx", html)).toEqual([])
  })

  it("renders stored dry-run previews safely without iframes or raw HTML injection", () => {
    const xssPayload =
      '<script>alert("xss")</script><img src=x onerror=alert(1)>'
    const settings = makeSettings({ dryRunIssuesRemaining: 1 })
    const dryRunIssue: SelectNlIssue = {
      id: "issue-dry-1",
      kind: "weekly",
      issueKey: "weekly-2027-03-25",
      status: "dry_run",
      scheduledFor: new Date("2027-03-25T15:00:00.000Z"),
      sentAt: null,
      holdReason: null,
      dryRunReport: {
        renderedAt: "2027-03-25T15:00:00.000Z",
        subject: "PitLane Travel weekly roundup: March 25, 2027",
        previewText: "Two confirmed updates this week",
        html: `<html><body>${xssPayload}</body></html>`,
        text: `PitLane Travel weekly roundup\n\nUntrusted note: ${xssPayload}`,
        itemCount: 1,
        recipientSummary: {
          eligibleSubscribers: 240,
          wouldBeCanarySize: 20,
          distinctVariants: 5
        },
        gateReport: []
      },
      resumeAfter: null,
      createdAt: BASE_NOW,
      updatedAt: BASE_NOW
    }
    const unsafeLinkItem: SelectNlItem = {
      id: "item-unsafe",
      changeType: "on-sale",
      seriesKey: "f1",
      circuitKey: "silverstone-circuit",
      raceKey: null,
      headline: "British Grand Prix 2027 tickets update",
      body: "Updated sale window details.",
      factKey: null,
      factValue: null,
      pagePath: "//evil.example.test/bounce",
      officialSourceUrl: "javascript:alert(1)",
      secondarySourceUrl: null,
      sourceCheckedAt: BASE_NOW,
      confidence: "high",
      status: "verified",
      holdReason: null,
      createdAt: BASE_NOW,
      updatedAt: BASE_NOW
    }

    const overview = buildAdminNewsletterOverview({
      settings,
      sendingState: evaluateSendingState(settings, {}),
      env: {},
      issues: [dryRunIssue],
      issueItems: [
        { issueId: dryRunIssue.id, position: 1, item: unsafeLinkItem }
      ],
      gateResults: [],
      sendCounts: [],
      subscriberCounts: [{ status: "active", count: 240 }]
    })

    const html = renderToStaticMarkup(
      React.createElement(NewsletterAdminView, {
        overview,
        selectedIssueId: dryRunIssue.id
      })
    )

    expect(html).toContain("Dry-run render preview")
    expect(html).toContain("Resend free-plan send cap warning")
    expect(html).toContain(
      `Active subscribers (240) reached the ${NEWSLETTER_PLAN_WARNING_THRESHOLD}-subscriber warning threshold`
    )
    expect(html).toContain("PitLane Travel weekly roundup: March 25, 2027")
    expect(html).toContain("240 eligible")
    expect(html).toContain("20 recipients")
    expect(html).toContain("Plain-text preview")
    expect(html).toContain("Stored HTML source")
    expect(html).not.toContain("<iframe")
    expect(html).not.toContain("<script")
    expect(html).not.toContain("<img")
    expect(html).not.toContain('href="javascript:')
    expect(html).not.toContain('href="//evil.example.test')
    expect(html).toContain(
      "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;&lt;img src=x onerror=alert(1)&gt;"
    )

    const previewOnlyHtml = renderToStaticMarkup(
      React.createElement(DryRunPreview, {
        report: overview.issues[0].dryRunReport!
      })
    )
    expect(previewOnlyHtml).not.toContain("<iframe")
    expect(previewOnlyHtml).not.toContain("<script>")
  })

  it("maintains accessible heading order, decorative icon labels, mobile-safe classes, and zero internal strings", () => {
    const html = renderToStaticMarkup(
      React.createElement(NewsletterAdminView, {
        overview: makeEmptyOverview()
      })
    )

    const levels = extractHeadingLevels(html)
    expect(levels.filter(level => level === 1)).toHaveLength(1)
    expect(levels[0]).toBe(1)
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1)
    }

    const svgs = [...html.matchAll(/<svg\b[^>]*>/gi)].map(match => match[0])
    expect(svgs.length).toBeGreaterThan(0)
    for (const svgTag of svgs) {
      expect(svgTag).toContain('aria-hidden="true"')
    }

    expect(html).toContain("min-w-0")
    expect(html).toContain("grid-cols-1")
    expect(html).toContain("break-words")
    const htmlWithoutPostalAddress = html.replace(NEWSLETTER_POSTAL_ADDRESS, "")
    expect(htmlWithoutPostalAddress).not.toContain("Pit Lane Travel")

    for (const rule of FORBIDDEN_PUBLIC_COPY) {
      rule.pattern.lastIndex = 0
      expect(rule.pattern.test(html), rule.label).toBe(false)
    }

    const filesToCheck = [
      "app/admin/newsletter/page.tsx",
      "app/admin/newsletter/_components/newsletter-admin-view.tsx",
      "app/admin/newsletter/_components/dry-run-preview.tsx",
      "lib/newsletter/admin-overview.ts",
      "lib/newsletter/admin-overview-model.ts",
      "actions/db/newsletter-admin-actions.ts"
    ]
    for (const relativePath of filesToCheck) {
      const source = readFileSync(
        path.join(process.cwd(), relativePath),
        "utf8"
      )
      expect(leaksInText(relativePath, source), relativePath).toEqual([])
    }
  })
})
