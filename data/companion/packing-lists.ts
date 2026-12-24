import type { PackingList } from "@/lib/companion/schemas"
import { KMI_STAVELOT_CLIMATE, SPA_GP_FAQS } from "@/data/companion/sources"

/**
 * Every reason cites a sourced fact in this layer: the KMI/IRM Stavelot
 * normals or the organiser's published rules. Status stays `draft` until a
 * person has read the list against a live race page.
 */
export const packingLists: PackingList[] = [
  {
    id: "circuit-de-spa-francorchamps-july",
    scope: {
      type: "circuit_month",
      circuit_slug: "circuit-de-spa-francorchamps",
      month: 7
    },
    review_status: "draft",
    items: [
      {
        category: "weather",
        name: "Waterproof jacket",
        reason:
          "July in Stavelot averages 12.3 days with 1 mm of rain or more, and 3.2 days with 10 mm or more (1991–2020)."
      },
      {
        category: "clothing",
        name: "Warm layer for mornings and evenings",
        reason:
          "July averages 21.9 °C for the daily high and 11.7 °C for the daily low (1991–2020)."
      },
      {
        category: "comfort",
        name: "Empty reusable water bottle",
        reason:
          "The organiser allows empty reusable bottles and sealed plastic bottles, bans opened plastic bottles and glass, and lists more than 25 water points."
      },
      {
        category: "money",
        name: "Debit or credit card (not American Express)",
        reason:
          "There is no ATM at the circuit, and food and drink stands take cards other than American Express."
      },
      {
        category: "tickets_and_documents",
        name: "Tickets and maps saved offline",
        reason: "The organiser says there is no Wi-Fi on site."
      },
      {
        category: "comfort",
        name: "Small bag with nothing on the banned list",
        reason:
          "The organiser publishes no bag size limit, but bans items such as glass, tents, ladders, parasols and flags with poles."
      },
      {
        category: "health",
        name: "Ear protection",
        reason: "The organiser says earplugs are sold in the F1 shops on site."
      }
    ],
    sources: [KMI_STAVELOT_CLIMATE, SPA_GP_FAQS],
    verified_at: "2026-12-24",
    review_by: "2027-05-01"
  }
]
