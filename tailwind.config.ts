/*
<ai_context>
Configures Tailwind CSS for the app.
</ai_context>
*/

import type { Config } from "tailwindcss"
import { globalContent } from "./config/tailwind-content"
import {
  containerWidths,
  displayScale,
  fontScale
} from "./config/design-tokens"

const config = {
  darkMode: ["class"],
  // Public sheet only. Admin utilities: styles/admin.css.
  // Typography: styles/prose.css. See config/tailwind-content.ts.
  content: globalContent,
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1rem", sm: "1.5rem" },
      screens: {
        "2xl": containerWidths.page
      }
    },
    // Six text sizes site-wide. Every Tailwind size key maps onto one of
    // them, so existing classes snap to the scale. See config/design-tokens.ts.
    fontSize: { ...fontScale, ...displayScale },
    extend: {
      maxWidth: {
        // Three container widths. Wider keys snap to `page`, the mid keys
        // to `reading`. Small keys (sm, md, lg) stay for dialogs and cards.
        page: containerWidths.page,
        reading: containerWidths.reading,
        measure: containerWidths.measure,
        xl: containerWidths.reading,
        "2xl": containerWidths.reading,
        "3xl": containerWidths.reading,
        "4xl": containerWidths.page,
        "5xl": containerWidths.page,
        "6xl": containerWidths.page,
        "7xl": containerWidths.page,
        "screen-xl": containerWidths.page,
        "screen-2xl": containerWidths.page
      },
      spacing: {
        gutter: "var(--space-gutter)",
        section: "var(--space-section)"
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))"
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))"
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))"
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))"
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))"
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))"
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))"
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))"
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))"
        },
        info: {
          DEFAULT: "hsl(var(--info))",
          foreground: "hsl(var(--info-foreground))"
        },
        brand: {
          DEFAULT: "var(--brand)",
          foreground: "var(--brand-foreground)",
          hover: "var(--brand-hover)",
          pressed: "var(--brand-pressed)",
          tint: "var(--brand-tint)",
          halo: "var(--brand-halo)",
          text: "var(--brand-text)"
        },
        // Red is only for buying tickets that can be bought now.
        cta: {
          DEFAULT: "var(--cta)",
          foreground: "var(--cta-foreground)",
          hover: "var(--cta-hover)",
          pressed: "var(--cta-pressed)"
        },
        band: {
          DEFAULT: "var(--surface-band)",
          rule: "var(--surface-band-rule)",
          ink: "var(--surface-ink)"
        },
        copper: {
          50: "#fbf4ec",
          100: "#f5e9dc",
          300: "#d9a273",
          500: "#c9905f",
          700: "#8b5a2e",
          800: "#6f4522",
          900: "#4a2f17"
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))"
        }
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)"
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0"
          },
          to: {
            height: "var(--radix-accordion-content-height)"
          }
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)"
          },
          to: {
            height: "0"
          }
        },
        gradient: {
          to: {
            backgroundPosition: "var(--bg-size) 0"
          }
        }
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        gradient: "gradient 8s linear infinite"
      }
    }
  },
  plugins: [require("tailwindcss-animate")]
} satisfies Config

export default config
