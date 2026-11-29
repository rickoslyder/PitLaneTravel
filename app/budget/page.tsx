import { Metadata } from "next"
import { PageIntro } from "@/components/design/page-intro"
import { BudgetEstimator } from "@/components/budget/budget-estimator"

export const metadata: Metadata = {
  title: "Race Weekend Budget Estimator | PitLane Travel",
  description:
    "Estimate the full cost of your race weekend — tickets, flights, accommodation and spending money — for any series and party size."
}

export default function BudgetPage() {
  return (
    <div className="max-w-reading px-gutter pb-section mx-auto w-full space-y-6">
      <PageIntro
        title="Race Weekend Budget Estimator"
        lede="Get a realistic all-in estimate for your trip. Adjust the inputs to match your plans — figures are indicative and in GBP."
      />
      <BudgetEstimator />
    </div>
  )
}
