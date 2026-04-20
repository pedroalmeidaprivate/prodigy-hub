import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── MD3 Primary (Prodigy Purple) ───────────────────────────────
        primary:              "#D0ACFF",   // on-dark primary
        "on-primary":         "#3B0083",
        "primary-container":  "#5900C4",
        "on-primary-cont":    "#EEDCFF",

        // ── MD3 Secondary ──────────────────────────────────────────────
        secondary:            "#CCC2DC",
        "on-secondary":       "#332D41",
        "secondary-container":"#4A4458",
        "on-secondary-cont":  "#E8DEF8",

        // ── MD3 Tertiary ───────────────────────────────────────────────
        tertiary:             "#EFB8C8",
        "on-tertiary":        "#492532",
        "tertiary-container": "#633B48",
        "on-tertiary-cont":   "#FFD8E4",

        // ── MD3 Surfaces (dark theme, purple-tinted) ──────────────────
        "surface-dim":        "#110E16",   // lowest — page background
        "surface":            "#1C1A22",   // default surface
        "surface-low":        "#201E26",   // surface-container-low
        "surface-cont":       "#26232D",   // surface-container (cards)
        "surface-high":       "#312E39",   // surface-container-high (hover)
        "surface-highest":    "#3C3945",   // surface-container-highest

        // ── MD3 Text ───────────────────────────────────────────────────
        "on-surface":         "#E6E0ED",   // primary text
        "on-surface-var":     "#CAC4D4",   // secondary text

        // ── MD3 Outline ────────────────────────────────────────────────
        outline:              "#958FA0",   // decorative borders
        "outline-var":        "#4A4555",   // subtle borders / dividers

        // ── MD3 Semantic ───────────────────────────────────────────────
        error:                "#FFB4AB",
        "error-container":    "#93000A",
        success:              "#6DD58C",
        "success-cont":       "#0A3818",
        warning:              "#FFB951",
        "warning-cont":       "#3B2000",
        info:                 "#9ECAFF",
        "info-cont":          "#003258",
      },
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "SF Pro Display", "Inter", "system-ui", "sans-serif"],
        mono: ["SF Mono", "JetBrains Mono", "monospace"],
      },
      borderRadius: {
        "xs":  "4px",
        "sm":  "8px",
        "md":  "12px",
        "lg":  "16px",    // MD3 medium component
        "xl":  "20px",    // MD3 large
        "2xl": "28px",    // MD3 extra large
        "3xl": "36px",    // MD3 full
        "full": "9999px",
      },
      boxShadow: {
        // MD3 elevation system
        "e1": "0 1px 2px rgba(0,0,0,0.3), 0 1px 3px 1px rgba(0,0,0,0.15)",
        "e2": "0 1px 2px rgba(0,0,0,0.3), 0 2px 6px 2px rgba(0,0,0,0.15)",
        "e3": "0 4px 8px 3px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.3)",
        "e4": "0 6px 10px 4px rgba(0,0,0,0.15), 0 2px 3px rgba(0,0,0,0.3)",
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "88": "22rem",
      },
      fontSize: {
        // MD3 type scale
        "display-lg": ["57px", { lineHeight: "64px", letterSpacing: "-0.25px", fontWeight: "400" }],
        "display-md": ["45px", { lineHeight: "52px", fontWeight: "400" }],
        "display-sm": ["36px", { lineHeight: "44px", fontWeight: "400" }],
        "headline-lg": ["32px", { lineHeight: "40px", fontWeight: "600" }],
        "headline-md": ["28px", { lineHeight: "36px", fontWeight: "600" }],
        "headline-sm": ["24px", { lineHeight: "32px", fontWeight: "600" }],
        "title-lg": ["22px", { lineHeight: "28px", fontWeight: "600" }],
        "title-md": ["16px", { lineHeight: "24px", letterSpacing: "0.15px", fontWeight: "500" }],
        "title-sm": ["14px", { lineHeight: "20px", letterSpacing: "0.1px",  fontWeight: "500" }],
        "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0.1px",  fontWeight: "500" }],
        "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.5px",  fontWeight: "500" }],
        "label-sm": ["11px", { lineHeight: "16px", letterSpacing: "0.5px",  fontWeight: "500" }],
        "body-lg":  ["16px", { lineHeight: "24px", letterSpacing: "0.5px"  }],
        "body-md":  ["14px", { lineHeight: "20px", letterSpacing: "0.25px" }],
        "body-sm":  ["12px", { lineHeight: "16px", letterSpacing: "0.4px"  }],
      },
      animation: {
        "fade-in":    "fadeIn .22s cubic-bezier(0.2,0,0,1)",
        "slide-up":   "slideUp .3s cubic-bezier(0.2,0,0,1)",
        "scale-in":   "scaleIn .2s cubic-bezier(0.2,0,0,1)",
      },
      keyframes: {
        fadeIn:  { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        scaleIn: { from: { opacity: "0", transform: "scale(0.96)" }, to: { opacity: "1", transform: "scale(1)" } },
      },
    },
  },
  plugins: [],
};

export default config;
