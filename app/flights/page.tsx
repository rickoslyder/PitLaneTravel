import {
  TravelHubPage,
  travelHubMetadata
} from "@/components/travel-hubs/travel-hub-page"

export const revalidate = 3600

export const metadata = travelHubMetadata("flights")

export default function Page() {
  return <TravelHubPage slug="flights" />
}
