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
  currentSlug
}: {
  circuits: readonly CircuitPickerOption[]
  currentSlug: string
}) {
  const router = useRouter()
  if (circuits.length === 0) return null

  return (
    <div className="max-w-md space-y-2">
      <label htmlFor="circuit-picker" className="text-sm font-medium">
        Choose a circuit
      </label>
      <Select
        value={currentSlug}
        onValueChange={slug => {
          const next = circuits.find(circuit => circuit.slug === slug)
          if (next) router.push(next.path)
        }}
      >
        <SelectTrigger id="circuit-picker" aria-label="Choose a circuit">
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
