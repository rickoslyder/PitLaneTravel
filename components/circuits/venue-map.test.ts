import { describe, expect, it, vi } from "vitest"
import { mountVenueMap } from "./venue-map"

const events = new EventTarget()
const canvas = new EventTarget()

vi.mock("maplibre-gl", () => ({
  setWorkerUrl: vi.fn(),
  Map: class {
    on = events.addEventListener.bind(events)
    once = (type: string, handler: EventListener) =>
      events.addEventListener(type, handler, { once: true })
    off = events.removeEventListener.bind(events)
    getCanvas = () => canvas
    addControl = vi.fn()
    remove = vi.fn()
  },
  NavigationControl: class {},
  Marker: class {
    setLngLat = () => this
    addTo = () => this
    getElement = () => ({ setAttribute: vi.fn() })
  }
}))

describe("venue map failure handling", () => {
  it("falls back on initial failure but keeps a loaded map after a tile error", () => {
    const ready = vi.fn()
    const fail = vi.fn()
    const mount = () =>
      mountVenueMap({} as HTMLElement, [0, 0], "Circuit", ready, fail)

    const dispose = mount()
    events.dispatchEvent(new Event("error"))
    expect(fail).toHaveBeenCalledOnce()
    dispose()

    fail.mockClear()
    const remove = mount()
    events.dispatchEvent(new Event("load"))
    expect(ready).toHaveBeenCalledOnce()
    events.dispatchEvent(new Event("error"))
    expect(fail).not.toHaveBeenCalled()
    canvas.dispatchEvent(new Event("webglcontextlost"))
    expect(fail).toHaveBeenCalledOnce()
    remove()
    canvas.dispatchEvent(new Event("webglcontextlost"))
    expect(fail).toHaveBeenCalledOnce()
  })
})
