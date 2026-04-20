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
        // ── Prodigy Brandbook palette ─────────────────────────────────
        primary:    "#8F08FA",
        "primary-hover": "#7000CC",
        "primary-container": "#EDD5FF",
        "on-primary": "#FFFFFF",
        surface:    "#FFFFFF",
        "surface-2": "#F4F4F5",
        "surface-dark": "#0D0D0D",
        "on-surface": "#1A1A1A",
        "on-surface-2": "#55595D",
        outline:    "#949597",
        "outline-variant": "#D5D6D7",
        black:      "#000000",
        "cool-gray": "#55595D",
        "ultimate-gray": "#949597",
        // Semantic
        success:    "#1CA97A",
        warning:    "#F0A500",
        danger:     "#D93025",
        info:       "#1A73E8",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm:   "4px",
        md:   "8px",
        lg:   "12px",
        xl:   "16px",
        "2xl":"24px",
        "3xl":"32px",
      },
      boxShadow: {
        card:  "0 2px 8px rgba(0,0,0,.06), 0 1px 2px rgba(0,0,0,.04)",
        hover: "0 12px 40px rgba(0,0,0,.1), 0 4px 12px rgba(143,8,250,.1)",
        glow:  "0 0 32px rgba(143,8,250,.35)",
        modal: "0 24px 80px rgba(0,0,0,.25)",
      },
      backgroundImage: {
        "gradient-primary": "linear-gradient(135deg, #8F08FA 0%, #5800A8 100%)",
        "gradient-dark":    "linear-gradient(135deg, #000000 0%, #1A1A1A 100%)",
        "gradient-surface": "linear-gradient(135deg, #FFFFFF 0%, #F4F4F5 100%)",
      },
      animation: {
        "fade-in":   "fadeIn .25s ease",
        "slide-up":  "slideUp .3s ease",
        "pulse-glow":"pulseGlow 2s infinite",
      },
      keyframes: {
        fadeIn:    { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp:   { from: { transform: "translateY(12px)", opacity: "0" }, to: { transform: "translateY(0)", opacity: "1" } },
        pulseGlow: { "0%,100%": { boxShadow: "0 0 8px rgba(143,8,250,.4)" }, "50%": { boxShadow: "0 0 24px rgba(143,8,250,.8)" } },
      },
    },
  },
  plugins: [],
};

export default config;
