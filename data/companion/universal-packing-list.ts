import {
  FCDO_FOREIGN_TRAVEL_ADVICE,
  FCDO_TRAVEL_INSURANCE,
  NHS_HEARING_LOSS,
  NHS_SUN_SAFETY,
  PACKING_VERIFIED_AT,
  UNIVERSAL_LIST_REVIEW_BY
} from "@/data/companion/packing-sources"
import type { UniversalPackingList } from "@/lib/companion/schemas"

/**
 * The base list every race trip starts from, written once. Each race adds its
 * own climate, circuit and bag-rule items on top (lib/companion/packing-compose.ts).
 * Items marked `sourced` rest on one of this record's sources; items marked
 * `general_advice` are sensible guidance with no page of their own.
 */
export const universalPackingLists: UniversalPackingList[] = [
  {
    id: "universal-base",
    items: [
      {
        category: "tickets_and_documents",
        name: "Passport and any visa or entry permission",
        reason:
          "Entry rules differ by country and change: the UK Foreign Office publishes the entry requirements for each destination, including passport validity.",
        origin: "universal",
        basis: "sourced"
      },
      {
        category: "tickets_and_documents",
        name: "Travel insurance details",
        reason:
          "The UK Foreign Office says a policy should cover emergency medical expenses, and that travellers without cover can be liable for the cost of treatment abroad.",
        origin: "universal",
        basis: "sourced"
      },
      {
        category: "tickets_and_documents",
        name: "Tickets saved offline, plus a printed copy",
        reason:
          "Phone signal and public Wi-Fi are weak at some circuits (see the circuit notes), so a ticket that needs a live connection can fail at the gate.",
        origin: "universal",
        basis: "general_advice"
      },
      {
        category: "weather",
        name: "Sun cream (SPF 30 or higher) and sunglasses",
        reason:
          "The NHS advises at least factor 30 sunscreen, reapplied often, with sunglasses and clothing that protect from the sun, and shade between 11am and 3pm in the UK from March to October.",
        origin: "universal",
        basis: "sourced"
      },
      {
        category: "health",
        name: "Ear protection",
        reason:
          "The NHS lists damage from loud noise as a cause of hearing loss, and a race weekend means hours of engine noise.",
        origin: "universal",
        basis: "sourced"
      },
      {
        category: "electronics",
        name: "Phone, charger and a charged power bank",
        reason:
          "Tickets, maps and circuit apps all live on the phone, and charging points on site are few.",
        origin: "universal",
        basis: "general_advice"
      },
      {
        category: "money",
        name: "Debit or credit card",
        reason:
          "Several circuits publish cashless-only rules for food and drink (see the circuit notes), so a card is the safest way to pay.",
        origin: "universal",
        basis: "general_advice"
      },
      {
        category: "comfort",
        name: "Comfortable, closed shoes",
        reason:
          "A race day is mostly standing and walking between gates, grandstands and car parks, often on grass or gravel.",
        origin: "universal",
        basis: "general_advice"
      }
    ],
    sources: [
      FCDO_FOREIGN_TRAVEL_ADVICE,
      FCDO_TRAVEL_INSURANCE,
      NHS_SUN_SAFETY,
      NHS_HEARING_LOSS
    ],
    verified_at: PACKING_VERIFIED_AT,
    review_by: UNIVERSAL_LIST_REVIEW_BY
  }
]
