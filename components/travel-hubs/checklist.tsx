import type { TravelHubBullet } from "@/lib/travel-hub-section-blocks"
import { TravelHubRichText } from "@/components/travel-hubs/travel-hub-rich-text"

export function Checklist({
  id,
  title,
  items
}: {
  id: string
  title: string
  items: readonly TravelHubBullet[]
}) {
  return (
    <section aria-labelledby={`${id}-title`}>
      <h2 id={id} className="text-h2 scroll-mt-hub font-semibold">
        <span id={`${id}-title`}>{title}</span>
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map((item, index) => (
          <li
            key={`${item.title ?? item.text}-${index}`}
            className="bg-card border-border rounded-lg border p-4"
          >
            <h3 className="font-semibold leading-snug">{item.title}</h3>
            <TravelHubRichText source={item.text} className="mt-2" />
          </li>
        ))}
      </ul>
    </section>
  )
}
