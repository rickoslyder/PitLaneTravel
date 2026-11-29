import { cn } from "@/lib/utils"

/**
 * The one page-title treatment: optional eyebrow, the single H1 style, and a
 * lede capped at reading width. Use it at the top of every public template.
 */
export function PageIntro({
  title,
  lede,
  eyebrow,
  className,
  children
}: {
  title: React.ReactNode
  lede?: React.ReactNode
  eyebrow?: React.ReactNode
  className?: string
  children?: React.ReactNode
}) {
  return (
    <header className={cn("max-w-reading space-y-3 py-6", className)}>
      {eyebrow ? (
        <p className="text-muted-foreground text-small font-medium uppercase tracking-wide">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="text-h1 text-foreground font-bold">{title}</h1>
      {lede ? <p className="text-muted-foreground text-lead">{lede}</p> : null}
      {children}
    </header>
  )
}

/** Page frame: the `page` container width with the site gutter. */
export function PageContainer({
  className,
  children
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("max-w-page px-gutter mx-auto w-full", className)}>
      {children}
    </div>
  )
}
