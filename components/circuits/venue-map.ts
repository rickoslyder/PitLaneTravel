import { Map, Marker, NavigationControl, setWorkerUrl } from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"

// Next bundles the library into a chunk, so its sibling worker URL is lost.
// Let webpack emit the matching worker as a separately fetched static asset.
setWorkerUrl(
  new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href
)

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
  function onLoad() {
    // A later tile request can fail while the rest of the map is usable.
    map.off("error", fail)
    ready()
  }
  map.once("load", onLoad)
  map.getCanvas().addEventListener("webglcontextlost", fail)
  map.addControl(new NavigationControl({ showCompass: false }))
  const marker = new Marker({ color: "#8B5A2E" }).setLngLat(center).addTo(map)
  marker.getElement().setAttribute("aria-label", name)
  return () => {
    map.getCanvas().removeEventListener("webglcontextlost", fail)
    map.off("error", fail)
    map.off("load", onLoad)
    map.remove()
  }
}
