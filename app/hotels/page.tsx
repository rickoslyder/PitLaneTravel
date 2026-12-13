import {
  TravelHubPage,
  travelHubMetadata
} from "@/components/travel-hubs/travel-hub-page"

export const metadata = travelHubMetadata("hotels")

export default function Page() {
  return <TravelHubPage slug="hotels" />
}
