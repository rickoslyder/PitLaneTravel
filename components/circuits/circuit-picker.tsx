"use client"

import { useRouter } from "next/navigation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"

export type CircuitPickerOption = {
  name: string
  slug: string
  path: string
}

export function CircuitPicker({
  circuits,
  currentSlug,
  id = "circuit-picker",
  label = "Choose a circuit",
  triggerClassName,
  layout = "stack"
}: {
  circuits: readonly CircuitPickerOption[]
  currentSlug: string
  /** Set when a second picker shares the page, so ids stay unique. */
  id?: string
  label?: string
  triggerClassName?: string
  /** "inline" places label beside the select on sm+; "stack" keeps existing callers unchanged. */
  layout?: "stack" | "inline"
}) {
  const router = useRouter()
  if (circuits.length === 0) return null

  return (
    <div
      className={
        layout === "inline"
          ? "flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"
          : "max-w-md space-y-2"
      }
    >
      <label
        htmlFor={id}
        className={
          layout === "inline"
            ? "text-muted-foreground shrink-0 text-sm font-medium"
            : "text-sm font-medium"
        }
      >
        {label}
      </label>
      <Select
        value={currentSlug}
        onValueChange={slug => {
          const next = circuits.find(circuit => circuit.slug === slug)
          if (next) router.push(next.path)
        }}
      >
        <SelectTrigger
          id={id}
          aria-label={label}
          className={
            triggerClassName ?? (layout === "inline" ? "sm:w-72" : undefined)
          }
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {circuits.map(circuit => (
            <SelectItem key={circuit.slug} value={circuit.slug}>
              {circuit.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
