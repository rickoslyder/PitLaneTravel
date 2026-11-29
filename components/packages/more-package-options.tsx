"use client"

import { useId, useState } from "react"

export function MorePackageOptions({
  count,
  children
}: {
  count: number
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const id = useId()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between md:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(value => !value)}
          className="text-primary font-medium underline-offset-4 hover:underline"
        >
          More options
        </button>
        <span className="text-muted-foreground text-small">{count} more</span>
      </div>
      <div
        id={id}
        className={open ? "block space-y-6" : "hidden space-y-6 md:block"}
      >
        {children}
      </div>
    </div>
  )
}
