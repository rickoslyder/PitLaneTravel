export type LocatorViewBox = {
  x: number
  y: number
  w: number
  h: number
}

export type LocatorLabelPlacement = {
  text: string
  x: number
  y: number
  anchor: "start" | "end" | "middle"
  leader: { x1: number; y1: number; x2: number; y2: number } | null
}

type Box = { x: number; y: number; w: number; h: number }

function overlaps(a: Box, b: Box, pad = 1.5): boolean {
  return !(
    a.x + a.w + pad <= b.x ||
    b.x + b.w + pad <= a.x ||
    a.y + a.h + pad <= b.y ||
    b.y + b.h + pad <= a.y
  )
}

function textWidth(text: string, fontSize: number): number {
  return Math.max(fontSize * 2, text.length * fontSize * 0.62)
}

function coversPin(
  box: Box,
  pin: { x: number; y: number },
  radius: number
): boolean {
  const closestX = Math.max(box.x, Math.min(pin.x, box.x + box.w))
  const closestY = Math.max(box.y, Math.min(pin.y, box.y + box.h))
  return Math.hypot(pin.x - closestX, pin.y - closestY) < radius + 2
}

/**
 * Place map labels so they do not sit on each other or on a neighbouring pin.
 * Falls back to a short leader line when the close slots are taken.
 */
export function placeLocatorLabels(
  pins: readonly { x: number; y: number; text: string }[],
  options: {
    fontSize: number
    pinR: number
    view: LocatorViewBox
  }
): LocatorLabelPlacement[] {
  const { fontSize, pinR, view } = options
  const placed: LocatorLabelPlacement[] = []
  const boxes: Box[] = []
  const height = fontSize * 1.15

  for (const pin of pins) {
    const width = textWidth(pin.text, fontSize)
    const candidates: {
      box: Box
      x: number
      y: number
      anchor: LocatorLabelPlacement["anchor"]
      leader: LocatorLabelPlacement["leader"]
    }[] = [
      {
        box: {
          x: pin.x + pinR + 2,
          y: pin.y - height - 1,
          w: width,
          h: height
        },
        x: pin.x + pinR + 2,
        y: pin.y - pinR,
        anchor: "start",
        leader: null
      },
      {
        box: { x: pin.x + pinR + 2, y: pin.y + 2, w: width, h: height },
        x: pin.x + pinR + 2,
        y: pin.y + fontSize + 1,
        anchor: "start",
        leader: null
      },
      {
        box: {
          x: pin.x - pinR - 2 - width,
          y: pin.y - height - 1,
          w: width,
          h: height
        },
        x: pin.x - pinR - 2,
        y: pin.y - pinR,
        anchor: "end",
        leader: null
      },
      {
        box: { x: pin.x - pinR - 2 - width, y: pin.y + 2, w: width, h: height },
        x: pin.x - pinR - 2,
        y: pin.y + fontSize + 1,
        anchor: "end",
        leader: null
      },
      {
        box: {
          x: pin.x - width / 2,
          y: pin.y - pinR - height - 4,
          w: width,
          h: height
        },
        x: pin.x,
        y: pin.y - pinR - 4,
        anchor: "middle",
        leader: null
      },
      {
        box: { x: pin.x - width / 2, y: pin.y + pinR + 4, w: width, h: height },
        x: pin.x,
        y: pin.y + pinR + fontSize + 3,
        anchor: "middle",
        leader: null
      }
    ]

    const angles = [-2.4, -0.7, 0.7, 2.4, 3.4, -3.4]
    for (const angle of angles) {
      const reach = Math.max(18, fontSize * 2.8)
      const lx = pin.x + Math.cos(angle) * reach
      const ly = pin.y + Math.sin(angle) * reach
      const anchor: LocatorLabelPlacement["anchor"] =
        Math.cos(angle) < -0.2
          ? "end"
          : Math.cos(angle) > 0.2
            ? "start"
            : "middle"
      const boxX =
        anchor === "end"
          ? lx - width
          : anchor === "middle"
            ? lx - width / 2
            : lx
      const boxY = ly - height / 2
      candidates.push({
        box: { x: boxX, y: boxY, w: width, h: height },
        x: lx,
        y: ly + fontSize * 0.35,
        anchor,
        leader: { x1: pin.x, y1: pin.y, x2: lx, y2: ly }
      })
    }

    const inView = (box: Box) =>
      box.x >= view.x - 4 &&
      box.y >= view.y - 4 &&
      box.x + box.w <= view.x + view.w + 4 &&
      box.y + box.h <= view.y + view.h + 4

    const otherPins = pins.filter(item => item !== pin)
    const pick =
      candidates.find(
        candidate =>
          inView(candidate.box) &&
          !boxes.some(box => overlaps(box, candidate.box)) &&
          !otherPins.some(item => coversPin(candidate.box, item, pinR * 1.4))
      ) ??
      candidates.find(
        candidate =>
          !boxes.some(box => overlaps(box, candidate.box)) &&
          !otherPins.some(item => coversPin(candidate.box, item, pinR * 1.4))
      ) ??
      candidates[candidates.length - 1]

    boxes.push(pick.box)
    placed.push({
      text: pin.text,
      x: pick.x,
      y: pick.y,
      anchor: pick.anchor,
      leader: pick.leader
    })
  }

  return placed
}
