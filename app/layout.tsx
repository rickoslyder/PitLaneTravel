/*
<ai_context>
The root server layout for the app.
</ai_context>
*/

import { SkipLink } from "@/components/skip-link"
import { AnalyticsController } from "@/components/privacy/analytics-controller"
import {
  OutboundLinkTracker,
  PostHogPageview,
  PostHogUserIdentify,
  Toaster
} from "@/components/utilities/deferred-analytics"
import { Providers } from "@/components/utilities/providers"
import { TailwindIndicator } from "@/components/utilities/tailwind-indicator"
import { cn } from "@/lib/utils"
import { brand, brandCopy } from "@/config/brand"
import { getPackagesAvailability } from "@/lib/packages-availability"
import { DEFAULT_OG_IMAGE_URL, SITE_ORIGIN } from "@/lib/site-metadata"
import { racesCriticalUnblockScript } from "@/lib/races-critical-unblock"
import { racesInlineFontCss } from "@/lib/races-critical-font"
import { deferInterFontScript } from "@/lib/defer-inter-font"
import { loadRacesStylesheetManifest } from "@/lib/races-stylesheet-manifest"
import {
  UNIT_PREFERENCE_CSS,
  UNIT_PREFERENCE_SCRIPT
} from "@/lib/units/preference"
import { ClerkProvider } from "@clerk/nextjs"
import type { Metadata } from "next"

export async function generateMetadata(): Promise<Metadata> {
  const availability = await getPackagesAvailability()
  const copy = brandCopy(availability.siteWide)

  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: brand.name,
    description: copy.description,
    applicationName: brand.name,
    creator: brand.name,
    publisher: brand.name,
    // "./" resolves to the current path and drops query strings, so
    // /races/[slug]?tab=info canonicalizes to the path.
    alternates: { canonical: "./" },
    openGraph: {
      type: "website",
      siteName: brand.name,
      images: [{ url: DEFAULT_OG_IMAGE_URL, alt: brand.name }]
    }
  }
}

export default async function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  const fontManifest = loadRacesStylesheetManifest()
  const interFallbackCss = racesInlineFontCss()

  return (
    <ClerkProvider>
      <link
        rel="apple-touch-icon"
        sizes="180x180"
        href="/apple-touch-icon.png"
      />
      <link
        rel="icon"
        type="image/png"
        sizes="32x32"
        href="/favicon-32x32.png"
      />
      <link
        rel="icon"
        type="image/png"
        sizes="16x16"
        href="/favicon-16x16.png"
      />
      <link rel="manifest" href="/site.webmanifest" />
      <html lang="en" suppressHydrationWarning>
        <head>
          <style
            data-unit-preference=""
            dangerouslySetInnerHTML={{ __html: UNIT_PREFERENCE_CSS }}
          />
          <script
            id="unit-preference"
            dangerouslySetInnerHTML={{ __html: UNIT_PREFERENCE_SCRIPT }}
          />
          {interFallbackCss ? (
            <style
              data-inter-fallback=""
              dangerouslySetInnerHTML={{ __html: interFallbackCss }}
            />
          ) : null}
          {fontManifest.fontHref ? (
            <script
              id="defer-inter-font"
              dangerouslySetInnerHTML={{
                __html: deferInterFontScript(fontManifest.fontHref)
              }}
            />
          ) : null}
          <script
            id="races-critical-css-unblock"
            dangerouslySetInnerHTML={{
              __html: racesCriticalUnblockScript(fontManifest.fontHref)
            }}
          />
        </head>
        <body
          className={cn(
            "bg-background mx-auto min-h-screen w-full antialiased motion-safe:scroll-smooth"
          )}
          style={{ fontFamily: 'Inter, "Inter Fallback"' }}
        >
          <SkipLink />
          <Providers
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
            disableTransitionOnChange
          >
            <AnalyticsController />
            <PostHogUserIdentify />
            <PostHogPageview />
            <OutboundLinkTracker />

            {children}

            <div
              data-privacy-settings-fallback=""
              className="border-t px-4 py-3 empty:hidden"
            />

            <TailwindIndicator />

            <Toaster />
          </Providers>
        </body>
      </html>
    </ClerkProvider>
  )
}
