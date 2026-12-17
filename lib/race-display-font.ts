import localFont from "next/font/local"

/**
 * The race page heading face: Archivo, SIL Open Font Licence, self-hosted.
 * One variable file (latin, width pinned to 88, weights 400 to 700, about
 * 26KB). It is used for the H1 and H2 and the short editorial sketch only.
 * Everything else stays Inter. `adjustFontFallback` gives the fallback face a
 * size adjustment that matches the font's metrics, so the nav and the text
 * below the hero do not move when the file arrives.
 */
export const raceDisplayFont = localFont({
  src: "../app/fonts/archivo-race-display.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-race-display",
  adjustFontFallback: "Arial",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
  declarations: [{ prop: "font-stretch", value: "88%" }]
})
