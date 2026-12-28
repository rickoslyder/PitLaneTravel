"use client"

import { useEffect, useId, useState } from "react"
import {
  CURRENCY_COOKIE,
  DISPLAY_CURRENCIES,
  PREFERENCE_EVENT,
  UNITS_COOKIE,
  isDisplayCurrency,
  isUnitSystem,
  readCookie,
  savePreference,
  type UnitSystem
} from "@/lib/units/preference"
import { cn } from "@/lib/utils"

const UNIT_LABELS: Record<UnitSystem, string> = {
  us: "US: °F, miles",
  uk: "UK: °C, miles",
  metric: "Metric: °C, km"
}

const SELECT_CLASS =
  "border-input bg-background text-foreground focus-visible:ring-ring h-11 rounded-md border px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"

// Label over the select on phones, so the two fields sit side by side.
const LABEL_CLASS = "flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2"

/**
 * Units and currency, each "Automatic" (by the visitor's country) or a choice
 * that is remembered. Native selects, so keyboard and touch work as usual.
 */
export function UnitSwitcher({ className }: { className?: string }) {
  const id = useId()
  const [units, setUnits] = useState("")
  const [currency, setCurrency] = useState("")

  useEffect(() => {
    const read = () => {
      const storedUnits = readCookie(document.cookie, UNITS_COOKIE)
      const storedCurrency = readCookie(document.cookie, CURRENCY_COOKIE)
      setUnits(isUnitSystem(storedUnits) ? storedUnits : "")
      setCurrency(isDisplayCurrency(storedCurrency) ? storedCurrency : "")
    }
    read()
    window.addEventListener(PREFERENCE_EVENT, read)
    return () => window.removeEventListener(PREFERENCE_EVENT, read)
  }, [])

  return (
    <div
      role="group"
      aria-label="Units and currency"
      data-unit-switcher=""
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-2 text-sm",
        className
      )}
    >
      <label htmlFor={`${id}-units`} className={LABEL_CLASS}>
        Units
        <select
          id={`${id}-units`}
          className={cn(SELECT_CLASS, "w-40")}
          value={units}
          onChange={event =>
            savePreference(UNITS_COOKIE, event.target.value || null)
          }
        >
          <option value="">Automatic</option>
          {(Object.keys(UNIT_LABELS) as UnitSystem[]).map(system => (
            <option key={system} value={system}>
              {UNIT_LABELS[system]}
            </option>
          ))}
        </select>
      </label>
      <label htmlFor={`${id}-currency`} className={LABEL_CLASS}>
        Currency
        <select
          id={`${id}-currency`}
          className={cn(SELECT_CLASS, "w-32")}
          value={currency}
          onChange={event =>
            savePreference(CURRENCY_COOKIE, event.target.value || null)
          }
        >
          <option value="">Automatic</option>
          {DISPLAY_CURRENCIES.map(code => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
