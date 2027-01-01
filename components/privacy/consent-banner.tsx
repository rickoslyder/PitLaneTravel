"use client"

import React, { useEffect, useLayoutEffect, useState } from "react"
import { createPortal } from "react-dom"
import {
  useAnalyticsConsent,
  type AnalyticsConsentStatus
} from "@/lib/analytics-consent"

/* Every consent choice uses this one outlined style, so accepting is never
   more prominent than rejecting. */
const actionClassName =
  "inline-flex min-h-11 w-full min-w-0 items-center justify-center whitespace-nowrap rounded-md border border-foreground bg-background px-0 py-1 text-[0.75rem] font-medium text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-3 sm:text-sm"

const settingsClassName =
  "inline-flex min-h-6 items-center rounded-md py-1 text-sm font-medium text-foreground underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"

const linkClassName =
  "inline-block min-h-6 font-medium text-foreground underline underline-offset-2"

/**
 * While the first-visit bar is open the page keeps room under it: body
 * padding and scroll padding both follow the measured bar height
 * (--consent-height), so focused fields and in-page jumps clear the bar.
 * From 768px the bar is a compact bottom-left card, 360px at most. The
 * public sheet on /races is deferred, so these rules are inline and win
 * over the layered right-hand utility.
 */
const desktopCardStyle = `
html {
  scroll-padding-bottom: var(--consent-height, 6rem);
}
body {
  padding-bottom: var(--consent-height, 6rem);
}
[data-analytics-consent-bar] [data-analytics-consent-layout] {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) minmax(0, 1fr) auto;
  column-gap: 0.5rem;
  padding: 0 0.25rem max(0.125rem, env(safe-area-inset-bottom));
}
[data-analytics-consent-bar] [data-analytics-consent-copy] {
  grid-column: 1 / -1;
  font-size: 0.75rem;
  line-height: 1rem;
}
[data-analytics-consent-bar] [data-analytics-consent-copy] p {
  display: inline;
  font-size: 0.75rem;
  line-height: 1rem;
}
[data-analytics-consent-bar] [data-analytics-consent-actions] {
  display: contents;
}
[data-analytics-consent-bar] details {
  min-width: 0;
}
[data-analytics-consent-bar] details[open] {
  grid-column: 1 / -1;
}
[data-analytics-consent-bar] summary,
[data-analytics-consent-bar] [data-analytics-consent-privacy] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.75rem;
  min-height: 2.75rem;
  padding-inline: 0.25rem;
  font-size: 0.75rem;
  line-height: 1rem;
}
[data-analytics-consent-bar] details p,
[data-analytics-consent-bar] [data-analytics-consent-actions] button {
  font-size: 0.75rem;
  line-height: 1rem;
}
@media (max-width: 767px) {
  [data-analytics-consent-bar] [data-analytics-consent-actions] button {
    padding-inline: 0.5rem;
    white-space: normal;
    overflow-wrap: anywhere;
  }
}
@media (min-width: 768px) {
  [data-analytics-consent-bar] {
    left: 0.75rem;
    right: auto;
    width: 360px;
    max-width: calc(100% - 1.5rem);
    border-right-width: 1px;
    border-radius: 0.5rem 0.5rem 0 0;
  }
  [data-analytics-consent-bar] [data-analytics-consent-layout] {
    grid-template-columns: auto minmax(0, 1fr) minmax(0, 1fr);
    column-gap: 0.5rem;
    row-gap: 0.125rem;
    padding: 0.25rem 0.625rem max(0.25rem, env(safe-area-inset-bottom));
  }
  [data-analytics-consent-bar] [data-analytics-consent-copy] {
    padding-right: 5.5rem;
  }
  [data-analytics-consent-bar] summary,
  [data-analytics-consent-bar] [data-analytics-consent-privacy] {
    padding-inline: 0.25rem;
  }
  [data-analytics-consent-bar] [data-analytics-consent-privacy] {
    position: absolute;
    top: 0.25rem;
    right: 0.625rem;
    min-height: 1rem;
    height: 1rem;
  }
  [data-analytics-consent-bar] button {
    font-size: 0.75rem;
  }
}
`

const useClientLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

export type ConsentBannerViewProps = {
  status: AnalyticsConsentStatus
  settingsOpen: boolean
  onAccept: () => void
  onReject: () => void
  onWithdraw: () => void
  onOpenSettings: () => void
  onCloseSettings: () => void
}

function privacySettingsTarget(): HTMLElement | null {
  const slots = document.querySelectorAll<HTMLElement>(
    "[data-privacy-settings-slot]"
  )
  for (const slot of slots) {
    if (slot.isConnected) return slot
  }
  return document.querySelector<HTMLElement>("[data-privacy-settings-fallback]")
}

function PrivacySettingsDock({ children }: { children: React.ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null)

  useClientLayoutEffect(() => {
    const apply = () => {
      const next = privacySettingsTarget()
      setTarget(current => (current === next ? current : next))
    }
    apply()
    const observer = new MutationObserver(apply)
    observer.observe(document.body, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])

  if (target?.isConnected) return createPortal(children, target)
  return <div hidden>{children}</div>
}

export function ConsentBannerView({
  status,
  settingsOpen,
  onAccept,
  onReject,
  onWithdraw,
  onOpenSettings,
  onCloseSettings
}: ConsentBannerViewProps) {
  const showFirstVisit = status === "undecided"
  const showSettingsButton = status !== "undecided"

  useEffect(() => {
    const root = document.documentElement
    const clear = () => {
      root.style.removeProperty("--consent-height")
      root.style.removeProperty("--consent-bar-height")
    }
    if (!showFirstVisit) {
      clear()
      return
    }

    const bar = document.querySelector("[data-analytics-consent-bar]")
    if (!(bar instanceof HTMLElement)) return

    const apply = () => {
      const height = `${Math.ceil(bar.getBoundingClientRect().height)}px`
      root.style.setProperty("--consent-height", height)
      root.style.setProperty("--consent-bar-height", height)
    }
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(bar)
    return () => {
      observer.disconnect()
      clear()
    }
  }, [showFirstVisit])

  return (
    <>
      {showFirstVisit ? (
        <section
          role="region"
          aria-labelledby="analytics-consent-heading"
          data-analytics-consent-bar=""
          className="border-brand bg-background text-foreground fixed inset-x-0 bottom-0 z-[60] border-t shadow-[0_-4px_16px_rgba(28,25,22,0.12)] sm:left-auto sm:w-[min(32rem,calc(100%-1rem))] sm:rounded-tl-lg sm:border-l"
        >
          <style>{desktopCardStyle}</style>
          <div
            className="mx-auto w-full max-w-6xl sm:max-w-none"
            data-analytics-consent-layout=""
          >
            <div
              data-analytics-consent-copy=""
              className="text-foreground min-w-0"
            >
              <p id="analytics-consent-heading" className="font-semibold">
                Usage analytics
              </p>
              <p id="analytics-consent-description">
                {". We use optional analytics."}
              </p>
            </div>
            <div data-analytics-consent-actions="">
              <details className="min-w-0">
                <summary className="text-foreground cursor-pointer rounded-md px-1 font-medium underline-offset-2 hover:underline">
                  Details
                </summary>
                <p className="text-foreground mt-1 max-w-xl">
                  We use optional analytics to improve the site. These are
                  nonessential usage analytics from PostHog, Google, Microsoft
                  Clarity, Vercel Speed Insights, and Meta. Essential features
                  still work if you reject.
                </p>
              </details>
              <button
                type="button"
                className={actionClassName}
                onClick={onAccept}
              >
                Accept analytics
              </button>
              <button
                type="button"
                className={actionClassName}
                onClick={onReject}
              >
                Reject non-essential
              </button>
              <a
                href="/privacy"
                className={`${linkClassName} rounded-md px-1`}
                data-analytics-consent-privacy=""
              >
                Privacy policy
              </a>
            </div>
          </div>
        </section>
      ) : null}

      {showSettingsButton ? (
        <PrivacySettingsDock>
          <div className="flex w-full max-w-md flex-col items-start gap-3">
            {settingsOpen ? (
              <section
                id="analytics-privacy-settings"
                aria-labelledby="analytics-privacy-settings-heading"
                className="border-border bg-background text-foreground w-full rounded-lg border p-4 shadow-lg"
              >
                <h2
                  id="analytics-privacy-settings-heading"
                  className="text-foreground text-base font-semibold"
                >
                  Privacy settings
                </h2>
                <p className="text-foreground mt-2 text-sm leading-6">
                  These nonessential usage analytics from PostHog, Google,
                  Microsoft Clarity, Vercel Speed Insights, and Meta{" "}
                  {status === "granted" ? "are on." : "are off."}{" "}
                  <a href="/privacy" className={linkClassName}>
                    Privacy policy
                  </a>
                </p>
                <div className="mt-4 flex w-full max-w-full flex-col gap-3 sm:flex-row">
                  {status === "granted" ? (
                    <button
                      type="button"
                      className={actionClassName}
                      onClick={onWithdraw}
                    >
                      Withdraw analytics consent
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={actionClassName}
                      onClick={onAccept}
                    >
                      Accept analytics
                    </button>
                  )}
                </div>
              </section>
            ) : null}
            <button
              type="button"
              className={settingsClassName}
              data-privacy-settings=""
              aria-expanded={settingsOpen}
              aria-controls="analytics-privacy-settings"
              onClick={settingsOpen ? onCloseSettings : onOpenSettings}
            >
              Privacy settings
            </button>
          </div>
        </PrivacySettingsDock>
      ) : null}
    </>
  )
}

export function ConsentBanner({
  onAccept,
  onReject,
  onWithdraw
}: {
  onAccept: () => void
  onReject: () => void
  onWithdraw: () => void
}) {
  const status = useAnalyticsConsent()
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <ConsentBannerView
      status={status}
      settingsOpen={settingsOpen}
      onAccept={() => {
        onAccept()
        setSettingsOpen(false)
      }}
      onReject={() => {
        onReject()
        setSettingsOpen(false)
      }}
      onWithdraw={() => {
        onWithdraw()
        setSettingsOpen(false)
      }}
      onOpenSettings={() => setSettingsOpen(true)}
      onCloseSettings={() => setSettingsOpen(false)}
    />
  )
}
