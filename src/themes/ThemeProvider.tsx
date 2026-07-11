import React, { createContext, useContext, useEffect } from "react";
import { Theme } from "./types";

export type ThemeId = 'dark' | 'light' | 'cyberpunk' | 'luxury';


export const lightTheme: Theme = {
  id: "light",
  name: "Neoslate Light",
  mood: "Clean, ultra-modern, neoslate primary, white canvas",
  colors: {
    background: "#D6DCFF",
    surface: "#F7F8FF",
    surfaceHover: "#E3E8FF", // slightly darker indigo tint for hover
    primaryText: "#0F172A", // slate-900 (neoslate)
    secondaryText: "#475569", // slate-600
    accent: "#0F172A", // slate-900 (neoslate)
    accentHover: "#1E293B", // slate-800
    border: "rgba(15, 23, 42, 0.08)",
    glassBg: "rgba(255, 255, 255, 0.85)",
    glassBorder: "rgba(15, 23, 42, 0.05)",
    shadowColor: "rgba(15, 23, 42, 0.04)"
  },
  typography: {
    fontFamilyHeading: '"Space Grotesk", "Plus Jakarta Sans", sans-serif',
    fontFamilyBody: '"Inter", sans-serif',
    fontFamilyMono: '"JetBrains Mono", monospace',
    headingWeight: "font-bold",
    letterSpacingHeading: "-0.03em",
    uppercaseHeadings: false,
    lineHeightHeading: "leading-tight"
  },
  borderRadius: {
    card: "16px",
    button: "10px",
    badge: "6px"
  },
  shadows: {
    card: "0 10px 40px -15px rgba(15, 23, 42, 0.05)",
    cardHover: "0 20px 50px -15px rgba(15, 23, 42, 0.12)",
    button: "0 4px 14px rgba(15, 23, 42, 0.08)",
    glow: "0 0 0px transparent"
  }
};

export const darkTheme: Theme = {
  id: "dark",
  name: "Neoslate Dark",
  mood: "Clean, ultra-modern, neoslate primary, dark canvas",
  colors: {
    background: "#090D16", // Deep dark slate/navy
    surface: "#131B2E", // Slightly lighter navy/slate surface
    surfaceHover: "#1E293B", // slate-800
    primaryText: "#F8FAFC", // slate-50
    secondaryText: "#94A3B8", // slate-400
    accent: "#F8FAFC", // slate-50 (elegant white accent matching the near-black accent on light theme)
    accentHover: "#E2E8F0", // slate-200
    border: "rgba(255, 255, 255, 0.08)",
    glassBg: "rgba(9, 13, 22, 0.85)",
    glassBorder: "rgba(255, 255, 255, 0.05)",
    shadowColor: "rgba(0, 0, 0, 0.3)"
  },
  typography: {
    fontFamilyHeading: '"Space Grotesk", "Plus Jakarta Sans", sans-serif',
    fontFamilyBody: '"Inter", sans-serif',
    fontFamilyMono: '"JetBrains Mono", monospace',
    headingWeight: "font-bold",
    letterSpacingHeading: "-0.03em",
    uppercaseHeadings: false,
    lineHeightHeading: "leading-tight"
  },
  borderRadius: {
    card: "16px",
    button: "10px",
    badge: "6px"
  },
  shadows: {
    card: "0 10px 40px -15px rgba(0, 0, 0, 0.3)",
    cardHover: "0 20px 50px -15px rgba(0, 0, 0, 0.5)",
    button: "0 4px 14px rgba(255, 255, 255, 0.1)",
    glow: "0 0 12px rgba(255, 255, 255, 0.05)"
  }
};

interface ThemeContextType {
  currentTheme: Theme;
  activeThemeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
  themes: Theme[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeThemeId, setActiveThemeId] = React.useState<ThemeId>(() => {
    const saved = localStorage.getItem("devengine-theme-id");
    if (saved === "light" || saved === "dark") {
      return saved as ThemeId;
    }
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  });

  const currentTheme = activeThemeId === "dark" ? darkTheme : lightTheme;

  const setThemeId = (id: ThemeId) => {
    if (id === "light" || id === "dark") {
      setActiveThemeId(id);
      localStorage.setItem("devengine-theme-id", id);
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--bg-color", currentTheme.colors.background);
    root.style.setProperty("--surface-color", currentTheme.colors.surface);
    root.style.setProperty("--surface-hover-color", currentTheme.colors.surfaceHover);
    root.style.setProperty("--primary-text-color", currentTheme.colors.primaryText);
    root.style.setProperty("--secondary-text-color", currentTheme.colors.secondaryText);
    root.style.setProperty("--accent-color", currentTheme.colors.accent);
    root.style.setProperty("--accent-hover-color", currentTheme.colors.accentHover);
    root.style.setProperty("--accent-color-10", activeThemeId === "light" ? "rgba(15, 23, 42, 0.08)" : "rgba(248, 250, 252, 0.1)");
    root.style.setProperty("--border-color", currentTheme.colors.border);
    root.style.setProperty("--glass-bg", currentTheme.colors.glassBg);
    root.style.setProperty("--glass-border", currentTheme.colors.glassBorder);
    root.style.setProperty("--shadow-color", currentTheme.colors.shadowColor);

    root.style.setProperty("--font-heading", currentTheme.typography.fontFamilyHeading);
    root.style.setProperty("--font-body", currentTheme.typography.fontFamilyBody);
    root.style.setProperty("--font-mono", currentTheme.typography.fontFamilyMono);

    root.style.setProperty("--radius-card", currentTheme.borderRadius.card);
    root.style.setProperty("--radius-button", currentTheme.borderRadius.button);
    root.style.setProperty("--radius-badge", currentTheme.borderRadius.badge);

    root.style.setProperty("--shadow-card", currentTheme.shadows.card);
    root.style.setProperty("--shadow-card-hover", currentTheme.shadows.cardHover);
    root.style.setProperty("--shadow-button", currentTheme.shadows.button);
    root.style.setProperty("--shadow-glow", currentTheme.shadows.glow);

    // Toggle a body class for theme-specific scoping if needed
    root.classList.remove("theme-light", "theme-dark", "theme-cyberpunk", "theme-luxury");
    root.classList.add(`theme-${activeThemeId}`);

    // Set document background color directly to prevent screen flashes
    document.body.style.backgroundColor = currentTheme.colors.background;
  }, [activeThemeId, currentTheme]);

  return (
    <ThemeContext.Provider value={{ currentTheme, activeThemeId, setThemeId, themes: [lightTheme, darkTheme] }}>
      {children}
    </ThemeContext.Provider>
  );
};
