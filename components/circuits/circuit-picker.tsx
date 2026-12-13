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
  triggerClassName
}: {
  circuits: readonly CircuitPickerOption[]
  currentSlug: string
  /** Set when a second picker shares the page, so ids stay unique. */
  id?: string
  label?: string
  triggerClassName?: string
}) {
  const router = useRouter()
  if (circuits.length === 0) return null

  return (
    <div className="max-w-md space-y-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Select
        value={currentSlug}
        onValueChange={slug => {
          const next = circuits.find(circuit => circuit.slug === slug)
          if (next) router.push(next.path)
        }}
      >
        <SelectTrigger id={id} aria-label={label} className={triggerClassName}>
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
