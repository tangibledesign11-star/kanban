import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";
import scrollbar from "tailwind-scrollbar";

export default {
  content: ["./src/**/*.tsx"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "sans-serif"],
      },
      fontSize: {
        sm: "0.8rem",
      },
      spacing: {
        "control-xs": "var(--control-xs)",
        "control-sm": "var(--control-sm)",
        "control-md": "var(--control-md)",
        "control-lg": "var(--control-lg)",
        "control-row": "var(--control-row)",
      },
      borderRadius: {
        card: "var(--radius-card)",
      },
      boxShadow: {
        flat: "var(--shadow-flat)",
        raised: "var(--shadow-raised)",
        floating: "var(--shadow-floating)",
        overlay: "var(--shadow-overlay)",
        "3xl-dark": "0px 16px 70px rgba(0, 0, 0, 0.5)",
        "3xl-light":
          "rgba(0, 0, 0, 0.12) 0px 4px 30px, rgba(0, 0, 0, 0.04) 0px 3px 17px, rgba(0, 0, 0, 0.04) 0px 2px 8px, rgba(0, 0, 0, 0.04) 0px 1px 1px",
      },
      animation: {
        "border-spin": "border-spin 4s linear infinite",
        "fade-down": "fade-down 0.5s ease-out",
        "fade-in": "fade-in 0.5s ease-out",
        scroll: "scroll 40s linear infinite",
      },

      keyframes: {
        "border-spin": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        "fade-down": {
          "0%": {
            opacity: "0",
            transform: "translateY(-20px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        "fade-in": {
          "0%": {
            opacity: "0",
          },
          "100%": {
            opacity: "1",
          },
        },
        scroll: {
          "0%": {
            transform: "translateX(0)",
          },
          "100%": {
            transform: "translateX(calc(-50% - 1.5rem))",
          },
        },
      },
      colors: {
        // Pottr DS semantic tokens
        surface: {
          DEFAULT: "var(--surface)",
          canvas: "var(--surface-canvas)",
          muted: "var(--surface-muted)",
          hover: "var(--surface-hover)",
          pressed: "var(--surface-pressed)",
          selected: "var(--surface-selected)",
          inverse: "var(--surface-inverse)",
          overlay: "var(--surface-overlay)",
        },
        input: {
          bg: "var(--input-bg)",
          "bg-hover": "var(--input-bg-hover)",
          "bg-focus": "var(--input-bg-focus)",
          "bg-disabled": "var(--input-bg-disabled)",
        },
        accent: {
          DEFAULT: "var(--accent-default)",
          hover: "var(--accent-hover)",
          pressed: "var(--accent-pressed)",
          soft: "var(--accent-soft)",
          "soft-hover": "var(--accent-soft-hover)",
          edge: "var(--accent-edge)",
          ring: "var(--accent-ring)",
        },
        status: {
          success: "var(--status-success)",
          "success-dot": "var(--status-success-dot)",
          "success-soft": "var(--status-success-soft)",
          warning: "var(--status-warning)",
          "warning-dot": "var(--status-warning-dot)",
          "warning-soft": "var(--status-warning-soft)",
          danger: "var(--status-danger)",
          "danger-dot": "var(--status-danger-dot)",
          "danger-soft": "var(--status-danger-soft)",
          "danger-ring": "var(--status-danger-ring)",
        },
        code: {
          bg: "var(--code-bg)",
          surface: "var(--code-surface)",
          header: "var(--code-header)",
          text: "var(--code-text)",
          comment: "var(--code-comment)",
          punct: "var(--code-punct)",
          keyword: "var(--code-keyword)",
          string: "var(--code-string)",
          number: "var(--code-number)",
          function: "var(--code-function)",
          property: "var(--code-property)",
        },
        switch: {
          track: "var(--switch-track)",
          "track-hover": "var(--switch-track-hover)",
          knob: "var(--switch-knob)",
        },
        // Legacy aliases (kept temporarily for incremental view migration)
        "dark-50": "#161616",
        "dark-100": "#1c1c1c",
        "dark-200": "#232323",
        "dark-300": "#282828",
        "dark-400": "#2e2e2e",
        "dark-500": "#343434",
        "dark-600": "#3e3e3e",
        "dark-700": "#505050",
        "dark-800": "#707070",
        "dark-900": "#7e7e7e",
        "dark-950": "#bbb",
        "dark-1000": "#ededed",
        "light-50": "hsl(0deg 0% 98.8%)",
        "light-100": "hsl(0deg 0% 97.3%)",
        "light-200": "hsl(0deg 0% 95.3%)",
        "light-300": "hsl(0deg 0% 92.9%)",
        "light-400": "hsl(0deg 0% 91%)",
        "light-500": "hsl(0deg 0% 88.6%)",
        "light-600": "hsl(0deg 0% 85.9%)",
        "light-700": "hsl(0deg 0% 78%)",
        "light-800": "hsl(0deg 0% 56.1%)",
        "light-900": "hsl(0deg 0% 52.2%)",
        "light-950": "hsl(0deg 0% 43.5%)",
        "light-1000": "hsl(0deg 0% 9%)",
      },
      textColor: {
        primary: "var(--text-primary)",
        secondary: "var(--text-secondary)",
        subtle: "var(--text-subtle)",
        placeholder: "var(--text-placeholder)",
        "on-accent": "var(--text-on-accent)",
        "on-inverse": "var(--text-on-inverse)",
        accent: "var(--text-accent)",
      },
      borderColor: {
        default: "var(--border-default)",
        strong: "var(--border-strong)",
        control: "var(--border-control)",
        "control-hover": "var(--border-control-hover)",
        mark: "var(--border-mark)",
        "mark-hover": "var(--border-mark-hover)",
        danger: "var(--border-danger)",
      },
      ringColor: {
        default: "var(--border-default)",
        strong: "var(--border-strong)",
        control: "var(--border-control)",
        "control-hover": "var(--border-control-hover)",
        danger: "var(--border-danger)",
        "accent-ring": "var(--accent-ring)",
        "danger-ring": "var(--status-danger-ring)",
      },
      transitionDuration: {
        DEFAULT: "7ms",
      },
      transitionTimingFunction: {
        DEFAULT: "ease-out",
      },
      screens: {
        "2xl": "1600px",
      },
    },
  },
  plugins: [forms, scrollbar],
} satisfies Config;
