import { CreditedPhoto } from "@/components/travel/credited-photo"
import { HubSwitcher } from "@/components/travel-hubs/hub-switcher"
import { TravelHubRichText } from "@/components/travel-hubs/travel-hub-rich-text"
import type { LicensedHubPhoto } from "@/lib/travel-hub-photos"
import type { TravelHub } from "@/lib/travel-hubs"

export function HubHero({
  hub,
  intro,
  photo
}: {
  hub: TravelHub
  intro: string
  photo: LicensedHubPhoto | null
}) {
  return (
    <header className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,28rem)]">
      <div className="min-w-0">
        <HubSwitcher current={hub.slug} />
        <h1 className="text-h1 text-foreground mt-5 font-bold">
          {hub.headline}
        </h1>
        <TravelHubRichText
          source={intro}
          className="max-w-reading mt-4 space-y-3"
        />
      </div>
      {photo ? (
        <CreditedPhoto
          photo={photo}
          priority
          imageClassName="aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3]"
        />
      ) : null}
    </header>
  )
}
