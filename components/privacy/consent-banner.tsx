"use client"

import React, { useEffect, useLayoutEffect, useState } from "react"
import { createPortal } from "react-dom"
import {
  useAnalyticsConsent,
  type AnalyticsConsentStatus
} from "@/lib/analytics-consent"

/* Accept and Reject share one box (size, type, border width) and differ only in
   fill: brand for Accept, full-contrast ink outline for Reject. */
const actionBaseClassName =
  "inline-flex min-h-11 w-full items-center justify-center whitespace-nowrap rounded-md border px-2 py-1 text-[0.8125rem] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-3 sm:text-sm"

const primaryActionClassName = `${actionBaseClassName} border-brand bg-brand text-brand-foreground hover:bg-brand-hover`

const secondaryActionClassName = `${actionBaseClassName} border-foreground bg-background text-foreground hover:bg-accent`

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
@media (min-width: 768px) {
  [data-analytics-consent-bar] {
    left: 0.75rem;
    right: auto;
    width: 360px;
    max-width: calc(100% - 1.5rem);
    border-right-width: 1px;
    border-radius: 0.5rem 0.5rem 0 0;
  }
  [data-analytics-consent-bar] [data-analytics-consent-copy],
  [data-analytics-consent-bar] [data-analytics-consent-copy] p,
  [data-analytics-consent-bar] [data-analytics-consent-copy] a,
  [data-analytics-consent-bar] summary,
  [data-analytics-consent-bar] details p {
    font-size: 0.75rem;
    line-height: 1rem;
  }
  [data-analytics-consent-bar] button {
    font-size: 0.8125rem;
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
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-2.5 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:max-w-none">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3">
              <div
                data-analytics-consent-copy=""
                className="text-foreground min-w-0 text-[0.75rem] leading-4 sm:text-sm sm:leading-5"
              >
                <p id="analytics-consent-heading" className="font-semibold">
                  Usage analytics
                </p>
                <p id="analytics-consent-description">
                  We use optional analytics.{" "}
                  <a
                    href="/privacy"
                    className={`${linkClassName} max-sm:min-h-0`}
                  >
                    Privacy policy
                  </a>
                </p>
              </div>
              <details className="min-w-0 open:col-span-2">
                <summary className="text-foreground -mx-1 inline-flex min-h-8 cursor-pointer items-center rounded-md px-1 text-[0.75rem] font-medium underline-offset-2 hover:underline sm:text-sm">
                  Details
                </summary>
                <p className="text-foreground mt-1 max-w-xl text-[0.75rem] leading-4 sm:text-sm sm:leading-5">
                  We use optional analytics to improve the site. These are
                  nonessential usage analytics from PostHog, Google, Microsoft
                  Clarity, Vercel Speed Insights, and Meta. Essential features
                  still work if you reject.
                </p>
              </details>
            </div>
            <div
              data-analytics-consent-actions=""
              className="grid grid-cols-2 gap-2.5"
            >
              <button
                type="button"
                className={primaryActionClassName}
                onClick={onAccept}
              >
                Accept analytics
              </button>
              <button
                type="button"
                className={secondaryActionClassName}
                onClick={onReject}
              >
                Reject non-essential
              </button>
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
                      className={secondaryActionClassName}
                      onClick={onWithdraw}
                    >
                      Withdraw analytics consent
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={primaryActionClassName}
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
