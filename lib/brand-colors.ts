/**
 * Brand copper for places that need a literal colour (inline SVG, inline
 * styles, generated markup). Everything else uses the `brand` Tailwind token,
 * which reads the same values from the CSS variables in app/globals.css.
 */
export const BRAND_COLORS = {
  light: {
    brand: "#8b5a2e",
    foreground: "#ffffff",
    hover: "#6f4522",
    pressed: "#4a2f17",
    tint: "#fbf4ec",
    halo: "#f5e9dc"
  },
  dark: {
    brand: "#d9a273",
    foreground: "#1c1916",
    hover: "#c9905f",
    pressed: "#f5e9dc",
    tint: "#2a2622",
    halo: "#4a2f17"
  }
} as const

/** Copper scale. 300 and 500 are fills only on light backgrounds. */
export const COPPER = {
  50: "#fbf4ec",
  100: "#f5e9dc",
  300: "#d9a273",
  500: "#c9905f",
  700: "#8b5a2e",
  800: "#6f4522",
  900: "#4a2f17"
} as const

export const BRAND_HEX = BRAND_COLORS.light.brand
