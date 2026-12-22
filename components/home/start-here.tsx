import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SectionHead } from "@/components/home/section-head"

const DOORS = [
  {
    eyebrow: "Gift",
    title: "Buying as a gift",
    line: "Who you pay, how tickets arrive and whether a name can be changed.",
    action: "Read: F1 tickets after you buy",
    href: "/guides/f1-tickets-after-you-buy-refunds-transfers-resale"
  },
  {
    eyebrow: "First race",
    title: "My first race",
    line: "Compare the series as trips, then read a guide for the race you pick.",
    action: "Read: which race should you go to first?",
    href: "/guides/which-race-first-2027"
  },
  {
    eyebrow: "Returning",
    title: "I know my race",
    line: "Go straight to its tickets, seats and travel.",
    action: "Find your race",
    href: "/races"
  }
] as const

export function StartHere() {
  return (
    <div>
      <SectionHead
        eyebrow="Start here"
        title="A gift, a first race, or one you know?"
        titleId="start-title"
        lead="Three routes, each ending at a real page."
      />
      <div className="hp-doors">
        {DOORS.map(door => (
          <Link key={door.href} className="hp-door" href={door.href}>
            <span className="rg-eyebrow">{door.eyebrow}</span>
            <h3 className="rg-h3">{door.title}</h3>
            <span className="hp-door-line">{door.line}</span>
            <span className="rg-link hp-arrow">
              {door.action}
              <ArrowRight aria-hidden="true" className="size-4" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
