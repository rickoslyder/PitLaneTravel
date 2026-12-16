import type { ReactNode } from "react"

export function MapToggle({
  pressed,
  onChange,
  children
}: {
  pressed: boolean
  onChange: (next: boolean) => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      className="focus-visible:outline-foreground aria-pressed:bg-foreground aria-pressed:text-background inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      aria-pressed={pressed}
      onClick={() => onChange(!pressed)}
    >
      {children}
    </button>
  )
}
