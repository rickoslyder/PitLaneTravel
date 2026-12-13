export function OnThisPage({
  items
}: {
  items: readonly { href: string; label: string }[]
}) {
  return (
    <nav aria-label="On this page" className="flex flex-wrap gap-2">
      {items.map(item => (
        <a
          key={item.href}
          href={item.href}
          className="bg-card text-small ring-border focus-visible:ring-foreground rounded-full px-3 py-1 font-medium ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          {item.label}
        </a>
      ))}
    </nav>
  )
}
