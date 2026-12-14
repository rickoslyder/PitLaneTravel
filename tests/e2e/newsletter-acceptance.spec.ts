import { spawn, type ChildProcess } from "node:child_process"
import { createHmac, randomUUID } from "node:crypto"
import path from "node:path"
import type { Page } from "@playwright/test"
import postgres from "postgres"
import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"
import {
  applyEphemeralClerkSession,
  ephemeralClerkCookieHeader,
  expect,
  test
} from "./fixtures"

const ENABLED_SERVER_PORT = 3101
const ENABLED_ORIGIN = `http://localhost:${ENABLED_SERVER_PORT}`
const E2E_SIGNING_KEY = randomUUID()
const E2E_HASH_SALT = randomUUID()

const NL_TABLES = [
  "nl_subscribers",
  "nl_consents",
  "nl_preferences",
  "nl_tokens",
  "nl_items",
  "nl_issues",
  "nl_issue_items",
  "nl_sends",
  "nl_gate_results",
  "nl_settings",
  "nl_suppressions"
] as const

function hashE2eCode(rawValue: string): string {
  return createHmac("sha256", E2E_SIGNING_KEY)
    .update(rawValue, "utf8")
    .digest("hex")
}

function requireDisposableDbUrl(): string {
  if (process.env.PLAYWRIGHT_E2E_ALLOW_DISPOSABLE_DB !== "true") {
    throw new Error(
      "Refusing DB access: PLAYWRIGHT_E2E_ALLOW_DISPOSABLE_DB is not true"
    )
  }
  const url = process.env.DATABASE_URL
  if (!url) {
    throw new Error("Refusing DB access: DATABASE_URL is missing")
  }
  const parsed = new URL(url)
  if (!["127.0.0.1", "localhost"].includes(parsed.hostname)) {
    throw new Error("Refusing DB access: DATABASE_URL host is not loopback")
  }
  const dbName = parsed.pathname.replace(/^\//, "")
  if (dbName !== "pitlane_ci" && dbName !== "pitlane_e2e") {
    throw new Error(
      "Refusing DB access: DATABASE_URL database name is not disposable"
    )
  }
  return url
}

async function onDisposableDatabase<T>(
  run: (sql: postgres.Sql) => Promise<T>
): Promise<T> {
  const sql = postgres(requireDisposableDbUrl(), {
    max: 1,
    onnotice: () => undefined
  })
  try {
    return await run(sql)
  } finally {
    await sql.end({ timeout: 5 })
  }
}

async function assertCleanPublicHtml(
  html: string,
  label: string
): Promise<void> {
  for (const rule of FORBIDDEN_PUBLIC_COPY) {
    rule.pattern.lastIndex = 0
    expect(
      rule.pattern.test(html),
      `${label} contains forbidden string: ${rule.label}`
    ).toBe(false)
  }
  expect(html, `${label} must not reference /updates`).not.toMatch(
    /href=["']\/updates(?:\/|["'])/
  )
  expect(html, `${label} must not reference /newsletter/issues`).not.toMatch(
    /href=["']\/newsletter\/issues(?:\/|["'])/
  )
}

async function assertNoindexAndNoCanonical(
  page: Page,
  label: string
): Promise<void> {
  const robots = await page
    .locator('meta[name="robots"]')
    .first()
    .getAttribute("content")
  expect(robots, `${label} robots meta`).toMatch(/noindex/i)
  expect(robots, `${label} robots meta`).toMatch(/nofollow/i)
  await expect(
    page.locator('link[rel="canonical"]'),
    `${label} must not emit a canonical link`
  ).toHaveCount(0)
}

async function assertAccessibleMain(page: Page, label: string): Promise<void> {
  await expect(page.locator("main"), `${label} main count`).toHaveCount(1)
  await expect(
    page.locator("main#main-content"),
    `${label} #main-content count`
  ).toHaveCount(1)

  const AxeBuilder = (await import("@axe-core/playwright")).default
  const audit = await new AxeBuilder({ page }).include("main").analyze()
  expect(
    audit.violations,
    `${label} axe violations: ${JSON.stringify(
      audit.violations.map(v => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.map(n => n.target)
      })),
      null,
      2
    )}`
  ).toEqual([])
}

async function assertNoHorizontalOverflow(
  page: Page,
  label: string
): Promise<void> {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
  )
  expect(overflow, `${label} horizontal overflow`).toBeLessThanOrEqual(0)
}

async function startEnabledNewsletterServer(): Promise<ChildProcess> {
  const nextBin = path.join(
    process.cwd(),
    "node_modules",
    "next",
    "dist",
    "bin",
    "next"
  )
  const stderrChunks: string[] = []
  const child = spawn(
    process.execPath,
    [
      nextBin,
      "start",
      "--hostname",
      "localhost",
      "--port",
      String(ENABLED_SERVER_PORT)
    ],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NEWSLETTER_SIGNUP_ENABLED: "true",
        NEWSLETTER_TOKEN_SECRET: E2E_SIGNING_KEY,
        NEWSLETTER_IP_HASH_SALT: E2E_HASH_SALT
      },
      stdio: ["ignore", "pipe", "pipe"]
    }
  )

  child.stderr?.on("data", chunk => {
    stderrChunks.push(String(chunk))
  })

  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(
        `Enabled newsletter server exited early (${child.exitCode}): ${stderrChunks.join("")}`
      )
    }
    try {
      const res = await fetch(`${ENABLED_ORIGIN}/newsletter`, {
        redirect: "manual"
      })
      if (res.status === 200) {
        return child
      }
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 250))
  }

  child.kill("SIGKILL")
  throw new Error(
    `Timed out waiting for enabled newsletter server on ${ENABLED_ORIGIN}: ${stderrChunks.join("")}`
  )
}

async function stopChildProcess(child: ChildProcess | null): Promise<void> {
  if (!child || child.exitCode !== null) return
  await new Promise<void>(resolve => {
    const timer = setTimeout(() => {
      child.kill("SIGKILL")
      resolve()
    }, 5_000)
    child.once("exit", () => {
      clearTimeout(timer)
      resolve()
    })
    child.kill("SIGTERM")
  })
}

test.describe("newsletter default flag-off posture, unsubscribe, admin and sitemap", () => {
  test("keeps /newsletter, /n/confirm and /n/preferences inert behind NEWSLETTER_SIGNUP_ENABLED and off the sitemap", async ({
    request
  }) => {
    for (const pathname of [
      "/newsletter",
      "/n/confirm/sample-token",
      "/n/preferences/sample-token"
    ]) {
      const res = await request.get(pathname, { maxRedirects: 0 })
      expect(res.status(), pathname).toBe(404)
    }

    const sitemapRes = await request.get("/sitemap.xml")
    expect(sitemapRes.ok()).toBeTruthy()
    const xml = await sitemapRes.text()
    for (const excluded of [
      "/newsletter",
      "/n/confirm",
      "/n/preferences",
      "/n/unsubscribe",
      "/n/u/",
      "/updates",
      "/newsletter/issues"
    ]) {
      expect(xml, `sitemap must exclude ${excluded}`).not.toContain(excluded)
    }
  })

  test("serves /n/unsubscribe/[token] with noindex, no canonical, single shell and zero axe violations even when signup flag is off", async ({
    page,
    request
  }) => {
    const redirectRes = await request.get("/n/u/sample-token", {
      maxRedirects: 0
    })
    expect(redirectRes.status()).toBe(302)
    expect(redirectRes.headers()["x-robots-tag"]).toBe("noindex, nofollow")
    expect(redirectRes.headers()["cache-control"]).toBe("no-store")
    expect(redirectRes.headers()["referrer-policy"]).toBe("no-referrer")
    expect(redirectRes.headers()["location"]).toContain(
      "/n/unsubscribe/sample-token"
    )

    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ]) {
      await page.setViewportSize(viewport)
      const res = await page.goto("/n/unsubscribe/sample-token")
      expect(res?.status()).toBe(200)
      await assertNoindexAndNoCanonical(
        page,
        `/n/unsubscribe ${viewport.width}px`
      )
      await assertAccessibleMain(page, `/n/unsubscribe ${viewport.width}px`)
      await assertNoHorizontalOverflow(
        page,
        `/n/unsubscribe ${viewport.width}px`
      )
      const html = await page.content()
      await assertCleanPublicHtml(html, `/n/unsubscribe ${viewport.width}px`)
      expect(await page.locator("main").innerText()).not.toMatch(/monthly/i)
    }
  })

  test("protects /admin/newsletter with Clerk admin auth and passes axe checks for admins", async ({
    page,
    request
  }) => {
    const anon = await request.get("/admin/newsletter", { maxRedirects: 0 })
    expect(anon.status()).toBe(307)
    expect(anon.headers()["location"]).toContain("/login")

    const nonAdmin = await request.get("/admin/newsletter", {
      maxRedirects: 0,
      headers: { cookie: ephemeralClerkCookieHeader("nonadmin") }
    })
    expect(nonAdmin.status()).toBe(307)
    expect(
      new URL(nonAdmin.headers()["location"]!, "http://localhost:3100").pathname
    ).toBe("/")

    await applyEphemeralClerkSession(page, "admin")
    await page.setViewportSize({ width: 1440, height: 900 })
    const adminRes = await page.goto("/admin/newsletter")
    expect(adminRes?.status()).toBe(200)
    await assertNoindexAndNoCanonical(page, "/admin/newsletter")
    await assertAccessibleMain(page, "/admin/newsletter")
    await assertCleanPublicHtml(await page.content(), "/admin/newsletter")
    await expect(page.locator("main")).toContainText("Sending allowed: No")
    await expect(page.locator("main")).toContainText("447 Sutter St")
    await expect(page.locator("main")).toContainText("San Francisco, CA 94108")
  })
})

test.describe("newsletter signup-enabled pages, round trips and axe checks", () => {
  test.describe.configure({ mode: "serial" })

  let enabledServer: ChildProcess | null = null
  const runSuffix = randomUUID().slice(0, 8)
  const confirmSubId = randomUUID()
  const expiredSubId = randomUUID()
  const prefsSubId = randomUUID()
  const oneClickSubId = randomUUID()
  const webUnsubSubId = randomUUID()

  const confirmCode = randomUUID().replaceAll("-", "")
  const expiredCode = randomUUID().replaceAll("-", "")
  const prefsCode = randomUUID().replaceAll("-", "")
  const oneClickCode = randomUUID().replaceAll("-", "")
  const webUnsubCode = randomUUID().replaceAll("-", "")

  test.beforeAll(async () => {
    await onDisposableDatabase(async sql => {
      await sql`
        INSERT INTO nl_subscribers (
          id, email, status, frequency_instant, frequency_weekly,
          frequency_monthly, canary_bucket, country_hint
        )
        VALUES
          (${confirmSubId}::uuid, ${`e2e-confirm-${runSuffix}@example.test`}, 'pending', false, true, false, 11, 'GB'),
          (${expiredSubId}::uuid, ${`e2e-expired-${runSuffix}@example.test`}, 'pending', false, true, false, 12, 'GB'),
          (${prefsSubId}::uuid, ${`e2e-prefs-${runSuffix}@example.test`}, 'active', false, true, false, 13, 'US'),
          (${oneClickSubId}::uuid, ${`e2e-oneclick-${runSuffix}@example.test`}, 'active', false, true, false, 14, 'US'),
          (${webUnsubSubId}::uuid, ${`e2e-webunsub-${runSuffix}@example.test`}, 'active', true, true, false, 15, 'GB')
      `

      await sql`
        INSERT INTO nl_preferences (subscriber_id, topic_key)
        VALUES
          (${confirmSubId}::uuid, 'series:f1'),
          (${prefsSubId}::uuid, 'series:f1')
      `

      await sql`
        INSERT INTO nl_tokens (subscriber_id, purpose, token_hash, expires_at)
        VALUES
          (${confirmSubId}::uuid, 'confirm', ${hashE2eCode(confirmCode)}, now() + interval '7 days'),
          (${expiredSubId}::uuid, 'confirm', ${hashE2eCode(expiredCode)}, now() - interval '1 hour'),
          (${prefsSubId}::uuid, 'preferences', ${hashE2eCode(prefsCode)}, NULL),
          (${oneClickSubId}::uuid, 'unsubscribe', ${hashE2eCode(oneClickCode)}, NULL),
          (${webUnsubSubId}::uuid, 'unsubscribe', ${hashE2eCode(webUnsubCode)}, NULL)
      `
    })

    enabledServer = await startEnabledNewsletterServer()
  })

  test.afterAll(async () => {
    await stopChildProcess(enabledServer)
    enabledServer = null
  })

  test("renders /newsletter with valid SEO metadata, no monthly/phase-2 copy, and zero axe violations on desktop and mobile", async ({
    page
  }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ]) {
      await page.setViewportSize(viewport)
      const res = await page.goto(`${ENABLED_ORIGIN}/newsletter`)
      expect(res?.status()).toBe(200)
      await expect(page).toHaveTitle(
        "PitLane Travel newsletter: race updates by series and circuit | PitLane Travel"
      )
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        /instant alerts or a weekly roundup/
      )
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        "https://www.pitlanetravel.com/newsletter"
      )
      await assertAccessibleMain(page, `/newsletter ${viewport.width}px`)
      await assertNoHorizontalOverflow(page, `/newsletter ${viewport.width}px`)
      await assertCleanPublicHtml(
        await page.content(),
        `/newsletter ${viewport.width}px`
      )
      expect(await page.locator("main").innerText()).not.toMatch(/monthly/i)
    }
  })

  test("completes confirmation on POST, handles reused/expired/unknown tokens, and passes axe checks", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    const res = await page.goto(`${ENABLED_ORIGIN}/n/confirm/${confirmCode}`)
    expect(res?.status()).toBe(200)
    await assertNoindexAndNoCanonical(page, "/n/confirm ready")
    await assertAccessibleMain(page, "/n/confirm ready")
    await assertCleanPublicHtml(await page.content(), "/n/confirm ready")

    const beforeClick = await onDisposableDatabase(
      sql =>
        sql<{ status: string }[]>`
          SELECT status FROM nl_subscribers WHERE id = ${confirmSubId}::uuid
        `
    )
    expect(beforeClick[0]?.status).toBe("pending")

    await page
      .getByRole("button", { name: "Confirm my subscription", exact: true })
      .click()
    await expect(
      page.getByRole("heading", { name: "You're subscribed", exact: true })
    ).toBeVisible()
    await expect(
      page.getByRole("link", { name: "Manage preferences", exact: true })
    ).toHaveAttribute("href", /^\/n\/preferences\/[A-Za-z0-9_-]+$/)
    await assertAccessibleMain(page, "/n/confirm confirmed")

    const afterClick = await onDisposableDatabase(async sql => {
      const [sub] = await sql<{ status: string; confirmed_at: Date | null }[]>`
        SELECT status, confirmed_at FROM nl_subscribers WHERE id = ${confirmSubId}::uuid
      `
      const consentRows = await sql<{ event: string }[]>`
        SELECT event FROM nl_consents
        WHERE subscriber_id = ${confirmSubId}::uuid AND event = 'confirm'
      `
      return { sub, consentCount: consentRows.length }
    })
    expect(afterClick.sub?.status).toBe("active")
    expect(afterClick.sub?.confirmed_at).not.toBeNull()
    expect(afterClick.consentCount).toBe(1)

    await page.goto(`${ENABLED_ORIGIN}/n/confirm/${confirmCode}`)
    await expect(
      page.getByRole("heading", {
        name: "This link has already been used",
        exact: true
      })
    ).toBeVisible()
    await assertAccessibleMain(page, "/n/confirm used")

    await page.goto(`${ENABLED_ORIGIN}/n/confirm/${expiredCode}`)
    await expect(
      page.getByRole("heading", {
        name: "This confirmation link has expired",
        exact: true
      })
    ).toBeVisible()
    await assertAccessibleMain(page, "/n/confirm expired")

    await page.goto(`${ENABLED_ORIGIN}/n/confirm/not-a-valid-code`)
    await expect(
      page.getByRole("heading", {
        name: "This confirmation link isn't valid",
        exact: true
      })
    ).toBeVisible()
    await assertAccessibleMain(page, "/n/confirm unknown")
  })

  test("round-trips topic-key preferences in the browser, writes consent, and passes axe checks on desktop and mobile", async ({
    page
  }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ]) {
      await page.setViewportSize(viewport)
      const res = await page.goto(
        `${ENABLED_ORIGIN}/n/preferences/${prefsCode}`
      )
      expect(res?.status()).toBe(200)
      await assertNoindexAndNoCanonical(
        page,
        `/n/preferences ${viewport.width}px`
      )
      await assertAccessibleMain(page, `/n/preferences ${viewport.width}px`)
      await assertNoHorizontalOverflow(
        page,
        `/n/preferences ${viewport.width}px`
      )
      const html = await page.content()
      await assertCleanPublicHtml(html, `/n/preferences ${viewport.width}px`)
      const mainText = await page.locator("main").innerText()
      // Serialized client-component props legitimately carry the token the visitor
      // already has in the URL; verify it never leaks into visible text or targets.
      expect(mainText).not.toContain(prefsCode)
      expect(mainText).not.toMatch(/monthly/i)
      const domTargets = await page.evaluate(() => [
        ...Array.from(
          document.querySelectorAll("a[href]"),
          el => el.getAttribute("href") ?? ""
        ),
        ...Array.from(
          document.querySelectorAll("form[action]"),
          el => el.getAttribute("action") ?? ""
        )
      ])
      for (const target of domTargets) {
        expect(target).not.toContain(prefsCode)
      }
    }

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${ENABLED_ORIGIN}/n/preferences/${prefsCode}`)
    await expect(page.locator("#nl-frequency-weekly")).toBeChecked()
    await page.locator('label[for="nl-frequency-instant"]').click()
    await expect(page.locator("#nl-frequency-instant")).toBeChecked()
    await page
      .getByRole("button", { name: "Save preferences", exact: true })
      .click()
    await expect(
      page.getByText("Preferences saved.", { exact: true })
    ).toBeVisible()

    const persisted = await onDisposableDatabase(async sql => {
      const [sub] = await sql<
        { frequency_instant: boolean; frequency_weekly: boolean }[]
      >`
        SELECT frequency_instant, frequency_weekly
        FROM nl_subscribers WHERE id = ${prefsSubId}::uuid
      `
      const prefRows = await sql<{ topic_key: string }[]>`
        SELECT topic_key FROM nl_preferences
        WHERE subscriber_id = ${prefsSubId}::uuid
      `
      const consentRows = await sql<{ event: string }[]>`
        SELECT event FROM nl_consents
        WHERE subscriber_id = ${prefsSubId}::uuid AND event = 'preferences_change'
      `
      return {
        sub,
        topicKeys: prefRows.map(r => r.topic_key),
        consentCount: consentRows.length
      }
    })
    expect(persisted.sub).toEqual({
      frequency_instant: true,
      frequency_weekly: true
    })
    expect(persisted.topicKeys).toContain("series:f1")
    expect(persisted.consentCount).toBe(1)

    await page.goto(`${ENABLED_ORIGIN}/n/preferences/invalid-e2e-code`)
    await expect(
      page.getByRole("heading", {
        name: "This preferences link isn't active",
        exact: true
      })
    ).toBeVisible()
    await assertAccessibleMain(page, "/n/preferences invalid")
  })

  test("handles RFC 8058 one-click POST /n/u/[token] and web /n/unsubscribe/[token] immediately", async ({
    page
  }) => {
    const badRes = await fetch(`${ENABLED_ORIGIN}/n/u/${oneClickCode}`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "List-Unsubscribe=No"
    })
    expect(badRes.status).toBe(400)

    const okRes = await fetch(`${ENABLED_ORIGIN}/n/u/${oneClickCode}`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "List-Unsubscribe=One-Click"
    })
    expect(okRes.status).toBe(200)
    expect(await okRes.text()).toBe("")
    expect(okRes.headers.get("x-robots-tag")).toBe("noindex, nofollow")

    const afterOneClick = await onDisposableDatabase(async sql => {
      const [sub] = await sql<
        { status: string; unsubscribed_at: Date | null }[]
      >`
        SELECT status, unsubscribed_at FROM nl_subscribers
        WHERE id = ${oneClickSubId}::uuid
      `
      const consents = await sql<
        { event: string; source_url: string | null }[]
      >`
        SELECT event, source_url FROM nl_consents
        WHERE subscriber_id = ${oneClickSubId}::uuid AND event = 'unsubscribe'
      `
      return { sub, consents }
    })
    expect(afterOneClick.sub?.status).toBe("unsubscribed")
    expect(afterOneClick.sub?.unsubscribed_at).not.toBeNull()
    expect(afterOneClick.consents).toEqual([
      { event: "unsubscribe", source_url: "/n/u/[token]" }
    ])

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${ENABLED_ORIGIN}/n/unsubscribe/${webUnsubCode}`)
    await page
      .getByRole("button", { name: "Confirm unsubscribe", exact: true })
      .click()
    await expect(
      page.getByRole("heading", { name: "You're unsubscribed", exact: true })
    ).toBeVisible()
    await assertAccessibleMain(page, "/n/unsubscribe confirmed")

    const afterWebUnsub = await onDisposableDatabase(
      sql =>
        sql<{ status: string }[]>`
          SELECT status FROM nl_subscribers WHERE id = ${webUnsubSubId}::uuid
        `
    )
    expect(afterWebUnsub[0]?.status).toBe("unsubscribed")
  })
})

test.describe("AT-14 & AT-12: Postgres RLS for anon role, append-only consents and unique sends", () => {
  test("blocks anon from reading or writing every nl_* table and enforces append-only consents and unique sends", async () => {
    await onDisposableDatabase(async sql => {
      const rlsRows = await sql<{ tablename: string; rowsecurity: boolean }[]>`
        SELECT tablename, rowsecurity
        FROM pg_tables
        WHERE schemaname = 'public' AND LEFT(tablename, 3) = 'nl_'
        ORDER BY tablename
      `
      const foundTables = rlsRows.map(r => r.tablename).sort()
      expect(foundTables).toEqual([...NL_TABLES].sort())
      for (const row of rlsRows) {
        expect(row.rowsecurity, `${row.tablename} RLS enabled`).toBe(true)
      }

      const policyRows = await sql<{ tablename: string; policyname: string }[]>`
        SELECT tablename, policyname
        FROM pg_policies
        WHERE schemaname = 'public' AND LEFT(tablename, 3) = 'nl_'
      `
      expect(policyRows).toEqual([])

      await sql.unsafe(`
        DO $$
        BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
            CREATE ROLE anon NOLOGIN;
          END IF;
        END $$;
      `)
      for (const table of NL_TABLES) {
        await sql.unsafe(`REVOKE ALL ON TABLE public.${table} FROM anon`)
      }

      await sql.begin(async tx => {
        await tx.unsafe("SET LOCAL ROLE anon")
        for (const table of NL_TABLES) {
          let readError: string | null = null
          try {
            await tx.savepoint(async sp => {
              await sp.unsafe(`SELECT * FROM public.${table} LIMIT 1`)
            })
          } catch (err) {
            readError = err instanceof Error ? err.message : String(err)
          }
          expect(readError, `anon SELECT on ${table} must fail`).toMatch(
            /permission denied/i
          )
        }

        let writeError: string | null = null
        try {
          await tx.savepoint(async sp => {
            await sp.unsafe(
              `INSERT INTO public.nl_subscribers (email) VALUES ('anon-denied@example.test')`
            )
          })
        } catch (err) {
          writeError = err instanceof Error ? err.message : String(err)
        }
        expect(writeError, "anon INSERT must fail").toMatch(
          /permission denied/i
        )
      })

      const rollbackSentinel = new Error("ROLLBACK_RLS_PROOF")
      await expect(
        sql.begin(async tx => {
          await tx.unsafe("GRANT USAGE ON SCHEMA public TO anon")
          for (const table of NL_TABLES) {
            await tx.unsafe(
              `GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.${table} TO anon`
            )
          }
          await tx.unsafe("SET LOCAL ROLE anon")

          for (const table of NL_TABLES) {
            const visible = await tx.unsafe(`SELECT * FROM public.${table}`)
            expect(
              visible,
              `even with table grants, RLS must hide all rows of ${table} from anon`
            ).toEqual([])
          }

          let insertRlsError: string | null = null
          try {
            await tx.savepoint(async sp => {
              await sp.unsafe(
                `INSERT INTO public.nl_subscribers (email) VALUES ('anon-rls-blocked@example.test')`
              )
            })
          } catch (err) {
            insertRlsError = err instanceof Error ? err.message : String(err)
          }
          expect(
            insertRlsError,
            "even with table grants, RLS must reject anon INSERT"
          ).toMatch(/row-level security policy/i)

          throw rollbackSentinel
        })
      ).rejects.toThrow("ROLLBACK_RLS_PROOF")

      const appendRollback = new Error("ROLLBACK_CONSTRAINTS_PROOF")
      await expect(
        sql.begin(async tx => {
          const subId = randomUUID()
          const issueId = randomUUID()
          await tx`
            INSERT INTO nl_subscribers (id, email, status)
            VALUES (${subId}::uuid, ${`rls-constraint-${subId}@example.test`}, 'active')
          `
          await tx`
            INSERT INTO nl_consents (subscriber_id, event, consent_text)
            VALUES (${subId}::uuid, 'signup', 'Test consent text')
          `

          let updateErr: string | null = null
          try {
            await tx.savepoint(async sp => {
              await sp`
                UPDATE nl_consents SET consent_text = 'tampered'
                WHERE subscriber_id = ${subId}::uuid
              `
            })
          } catch (err) {
            updateErr = err instanceof Error ? err.message : String(err)
          }
          expect(updateErr).toMatch(/append-only/i)

          let deleteErr: string | null = null
          try {
            await tx.savepoint(async sp => {
              await sp`
                DELETE FROM nl_consents WHERE subscriber_id = ${subId}::uuid
              `
            })
          } catch (err) {
            deleteErr = err instanceof Error ? err.message : String(err)
          }
          expect(deleteErr).toMatch(/append-only/i)

          await tx`
            INSERT INTO nl_issues (id, kind, issue_key, status)
            VALUES (${issueId}::uuid, 'weekly', ${`weekly-e2e-${issueId}`}, 'gated')
          `
          await tx`
            INSERT INTO nl_sends (issue_id, subscriber_id, slice, status)
            VALUES (${issueId}::uuid, ${subId}::uuid, 'main', 'sent')
          `
          let dupErr: string | null = null
          try {
            await tx.savepoint(async sp => {
              await sp`
                INSERT INTO nl_sends (issue_id, subscriber_id, slice, status)
                VALUES (${issueId}::uuid, ${subId}::uuid, 'main', 'sent')
              `
            })
          } catch (err) {
            dupErr = err instanceof Error ? err.message : String(err)
          }
          expect(dupErr).toMatch(/nl_sends_issue_subscriber_key|duplicate key/i)

          throw appendRollback
        })
      ).rejects.toThrow("ROLLBACK_CONSTRAINTS_PROOF")
    })
  })
})
