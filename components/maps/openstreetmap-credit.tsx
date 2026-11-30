import { locatorLinkClass } from "@/components/maps/locator-frame"

/** Attribution for map artwork drawn from OpenStreetMap data. */
export function OpenStreetMapCredit() {
  return (
    <p className="attribution text-[11px]" data-map-credit="openstreetmap">
      ©{" "}
      <a
        className={locatorLinkClass}
        href="https://www.openstreetmap.org/copyright"
      >
        OpenStreetMap contributors
      </a>
      , ODbL
    </p>
  )
}
