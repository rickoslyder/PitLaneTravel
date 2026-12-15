import { Map, Marker, NavigationControl } from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"

export function mountVenueMap(
  container: HTMLElement,
  center: [number, number],
  name: string,
  ready: () => void,
  fail: () => void
) {
  const map = new Map({
    container,
    center,
    zoom: 14,
    style: "https://tiles.openfreemap.org/styles/liberty",
    // Always-visible credits below the canvas, including on narrow screens.
    attributionControl: false
  })
  map.on("error", fail)
  map.once("load", ready)
  map.getCanvas().addEventListener("webglcontextlost", fail)
  map.addControl(new NavigationControl({ showCompass: false }))
  const marker = new Marker({ color: "#8B5A2E" }).setLngLat(center).addTo(map)
  marker.getElement().setAttribute("aria-label", name)
  return () => {
    map.getCanvas().removeEventListener("webglcontextlost", fail)
    map.off("error", fail)
    map.remove()
  }
}
