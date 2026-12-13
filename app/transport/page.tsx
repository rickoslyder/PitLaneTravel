import {
  TravelHubPage,
  travelHubMetadata
} from "@/components/travel-hubs/travel-hub-page"

export const revalidate = 3600

export const metadata = travelHubMetadata("transport")

export default function Page() {
  return <TravelHubPage slug="transport" />
}
