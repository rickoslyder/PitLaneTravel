/**
 * The three circuits on the home page. Descriptions are editorial and agree
 * with each circuit page. The fallback facts are used only when the matching
 * record is missing, and say when they were checked.
 */
export const HOME_CIRCUITS_CHECKED_ON = "2026-12-17"

export const HOME_CIRCUITS_PROVISIONAL_NOTE =
  "Formula 1 dates are provisional: they come from the 2027 calendar published on September 16, 2026 and can still change."

export type HomeCircuitContent = {
  profileId: "monaco" | "silverstone" | "monza"
  slug: string
  name: string
  location: string
  description: string
  fallback: { raceDate: string; tickets: string; airport: string }
}

export const HOME_CIRCUITS: readonly HomeCircuitContent[] = [
  {
    profileId: "monaco",
    slug: "circuit-de-monaco",
    name: "Circuit de Monaco",
    location: "Monte Carlo",
    description:
      "A street circuit between the harbour and the hillside. Grandstand A at Sainte-Dévote gets the lap-one launches and the overtaking; Grandstand K on Quai Albert 1er is the best all-round view. The train from Nice stops a short walk from the circuit.",
    fallback: {
      raceDate: "2027-06-06",
      tickets: "On sale",
      airport: "Nice Côte d'Azur, 19 miles (30 km)"
    }
  },
  {
    profileId: "silverstone",
    slug: "silverstone-circuit",
    name: "Silverstone Circuit",
    location: "Northamptonshire",
    description:
      "Built on a wartime airfield. Abbey is the first-timer's stand, on Turn 1 and the start; Becketts is the best value, on the fast esses. There's no station at the gate: the station bus from Milton Keynes takes about 50 minutes.",
    fallback: {
      raceDate: "2027-07-04",
      tickets: "On sale",
      airport: "London Luton, 42 miles (68 km)"
    }
  },
  {
    profileId: "monza",
    slug: "autodromo-nazionale-monza",
    name: "Autodromo Nazionale Monza",
    location: "Monza",
    description:
      "A park north-east of Milan. Grandstand 26 has the start, the pits and the podium; Grandstand 8 at the Prima Variante has the heavy braking. On race day, direct trains from Milan run to Biassono-Lesmo Parco, the closest station.",
    fallback: {
      raceDate: "2027-09-05",
      tickets: "On sale",
      airport: "Milan Linate, 16 miles (25 km)"
    }
  }
]
