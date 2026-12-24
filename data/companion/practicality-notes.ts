import type { PracticalityNote } from "@/lib/companion/schemas"
import {
  BELGIUM_112,
  FCDO_BELGIUM_SAFETY,
  SPA_GP_FAQS
} from "@/data/companion/sources"

export const practicalityNotes: PracticalityNote[] = [
  {
    id: "spa-francorchamps-cash-and-cards",
    kind: "money",
    scope: { type: "circuit", circuit_slug: "circuit-de-spa-francorchamps" },
    title: "No cash machine at the circuit",
    body: "There is no ATM at the circuit. The nearest are in Spa, Stavelot and Malmedy. Food and drink stands take credit cards (not American Express), debit cards and cashless cards. Cash only buys cashless cards at the cashless stands. It cannot pay at the food and drink stands directly.",
    sources: [SPA_GP_FAQS],
    verified_at: "2026-12-24",
    review_by: "2027-05-01"
  },
  {
    id: "spa-francorchamps-no-wifi",
    kind: "connectivity",
    scope: { type: "circuit", circuit_slug: "circuit-de-spa-francorchamps" },
    title: "No Wi-Fi on site",
    body: "The organiser says there is no Wi-Fi at the circuit.",
    sources: [SPA_GP_FAQS],
    verified_at: "2026-12-24",
    review_by: "2027-05-01"
  },
  {
    id: "belgium-112-app",
    kind: "apps",
    scope: { type: "country", country_code: "BE" },
    title: "112 BE emergency app",
    body: "The Belgian government's 112 BE app has one button each for the fire brigade, an ambulance and the police, so you do not need to remember the numbers. Dial 112 for an ambulance or the fire brigade and 101 for the police. 112 is free from any phone in Europe.",
    sources: [BELGIUM_112],
    verified_at: "2026-12-24",
    review_by: "2027-12-24"
  },
  {
    id: "belgium-carry-passport-uk",
    kind: "entry",
    scope: { type: "country", country_code: "BE" },
    applies_to_origins: ["UK"],
    title: "Carry your passport in Belgium",
    body: "UK government advice says you must carry your passport with you at all times in Belgium. Check the live travel advice before you travel.",
    expires_on: "2027-01-24",
    sources: [FCDO_BELGIUM_SAFETY],
    verified_at: "2026-12-24",
    review_by: "2027-01-24"
  }
]
