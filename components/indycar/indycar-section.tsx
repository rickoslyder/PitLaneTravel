import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** A titled block inside the IndyCar guide. Titles are h3 under the block h2. */
export function IndyCarSection({
  id,
  title,
  description,
  children,
  className
}: {
  id: string
  title: string
  description?: string | null
  children: ReactNode
  className?: string
}) {
  const headingId = `${id}-heading`
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      data-indycar-section={id}
      className={cn("min-w-0 scroll-mt-24 space-y-3", className)}
    >
      <div className="space-y-1">
        <h3 id={headingId} className="text-lg font-semibold">
          {title}
        </h3>
        {description ? (
          <p className="text-muted-foreground max-w-[70ch] text-sm">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  )
}

/** Host name for a source link, without "www.". */
export function sourceHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

/**
 * Small external source link. Text stays at the shared 11px credit size and
 * the link keeps a 44px tap height.
 */
export function SourceLink({
  href,
  label,
  className
}: {
  href: string
  label?: string
  className?: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "attribution inline-flex min-h-11 items-center underline underline-offset-4",
        className
      )}
    >
      {label ?? `Source: ${sourceHost(href)}`}
    </a>
  )
}

/** A small rounded label such as "Covered" or "Sun: afternoon". */
export function Chip({ children }: { children: ReactNode }) {
  return (
    <li className="bg-muted text-foreground rounded-full border px-2.5 py-1 text-xs">
      {children}
    </li>
  )
}
