import { Sparkles } from "lucide-react"
import { Metadata } from "next"
import { PageIntro } from "@/components/design/page-intro"
import { StandalonePlanner } from "@/components/ai-trip-planner/standalone-planner"

export const metadata: Metadata = {
  title: "AI Trip Planner | PitLane Travel",
  description:
    "Plan your race weekend with an AI assistant — tickets, viewing spots, transport, accommodation and things to do, for any series and circuit."
}

export default async function TripPlannerPage() {
  return (
    <div className="max-w-reading px-gutter pb-section mx-auto w-full space-y-6">
      <PageIntro
        title={
          <span className="flex items-center gap-2">
            AI Trip Planner
            <Sparkles className="text-primary size-6" />
          </span>
        }
        lede="Ask anything about planning your race weekend — tickets and grandstands, getting to the circuit, where to stay, and what to do nearby. Save suggestions and drop them into a trip when you're ready."
      />
      <StandalonePlanner />
    </div>
  )
}
