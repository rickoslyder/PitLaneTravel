import { describe, expect, it } from "vitest"
import { compareGrandstandsByView } from "./grandstand-order"

function stand(id: string, name: string, viewRating: number | null) {
  return { id, name, slug: id, viewRating }
}

describe("compareGrandstandsByView", () => {
  it("keeps one order for stands that share a view rating, whichever way they arrive", () => {
    const stands = [
      stand("s-north", "North Grandstand", 4),
      stand("s-south", "South Grandstand", 4),
      stand("s-main", "Main Grandstand", 4),
      stand("s-ten", "Grandstand 10", 4)
    ]
    const order = (rows: typeof stands) =>
      [...rows].sort(compareGrandstandsByView).map(row => row.id)
    expect(order(stands)).toEqual(["s-ten", "s-main", "s-north", "s-south"])
    expect(order([...stands].reverse())).toEqual(order(stands))
    expect(order([stands[2], stands[0], stands[3], stands[1]])).toEqual(
      order(stands)
    )
  })

  it("puts the higher view rating first and reads a missing rating as the lowest", () => {
    const rows = [
      stand("s-none", "A Grandstand", null),
      stand("s-two", "Z Grandstand", 2),
      stand("s-five", "M Grandstand", 5)
    ]
    expect([...rows].sort(compareGrandstandsByView).map(row => row.id)).toEqual(
      ["s-five", "s-two", "s-none"]
    )
  })

  it("falls back to the slug and then the id for stands with one name", () => {
    const rows = [
      stand("s-b", "Main Grandstand", 3),
      stand("s-a", "Main Grandstand", 3)
    ]
    expect([...rows].sort(compareGrandstandsByView).map(row => row.id)).toEqual(
      ["s-a", "s-b"]
    )
  })
})
