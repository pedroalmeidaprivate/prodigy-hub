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
        // ── Prodigy Brandbook ──────────────────────────────────────────
        accent:          "#8F08FA",
        "accent-hover":  "#7A00E0",
        "accent-dim":    "rgba(143,8,250,0.10)",
        "accent-border": "rgba(143,8,250,0.25)",

        // ── Surface scale (Stripe-dark) ────────────────────────────────
        app:      "#09090B",   // base background
        surface:  "#111113",   // sidebar, cards
        elevated: "#18181B",   // modals, dropdowns
        overlay:  "#1F1F23",   // hover states

        // ── Border scale ───────────────────────────────────────────────
        line:     "#27272A",   // default borders
        "line-subtle": "#1F1F23",

        // ── Text scale ─────────────────────────────────────────────────
        hi:       "#F4F4F5",   // headings, numbers
        mid:      "#A1A1AA",   // body text
        lo:       "#52525B",   // labels, placeholders

        // ── Semantic ───────────────────────────────────────────────────
        success:  "#22C55E",
        warning:  "#F59E0B",
        danger:   "#EF4444",
        info:     "#3B82F6",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      borderRadius: {
        sm: "4px",
        md: "6px",
        lg: "8px",
        xl: "12px",
        "2xl": "16px",
      },
      boxShadow: {
        card:  "0 0 0 1px rgba(255,255,255,0.06), 0 2px 8px rgba(0,0,0,0.3)",
        modal: "0 0 0 1px rgba(255,255,255,0.06), 0 24px 80px rgba(0,0,0,0.5)",
        glow:  "0 0 24px rgba(143,8,250,0.3)",
      },
      animation: {
        "fade-in": "fadeIn .2s ease",
        "in-up":   "inUp .25s ease",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" },                          to: { opacity: "1" } },
        inUp:   { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "translateY(0)" } },
      },
    },
  },
  plugins: [],
};

export default config;
