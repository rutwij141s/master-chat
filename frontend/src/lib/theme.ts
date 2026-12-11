export interface Theme {
  id: string;
  name: string;
  description: string;
  type: "light";
  colors: {
    bg: string;
    accent: string;
    highlight: string;
    shadowDark: string;
    shadowLight: string;
  };
}

export const THEMES: Theme[] = [
  {
    id: "opal-crisp",
    name: "Cloud Soft",
    description: "Signature cool alabaster clay surface with balanced dual-light shadows and indigo accents.",
    type: "light",
    colors: {
      bg: "#e8ecf2",
      accent: "#6366f1",
      highlight: "#ffffff",
      shadowDark: "#c6ccd6",
      shadowLight: "#ffffff",
    },
  },
  {
    id: "rose-quartz",
    name: "Rose Velvet",
    description: "Warm blush clay backdrop with pillowy shadows and soft rose-coral highlights.",
    type: "light",
    colors: {
      bg: "#f3e8ec",
      accent: "#e11d48",
      highlight: "#ffffff",
      shadowDark: "#d4c3c9",
      shadowLight: "#ffffff",
    },
  },
  {
    id: "azure-breeze",
    name: "Sky Mist",
    description: "Airy powder-blue neumorphic surface with crisp ocean-blue interactive accents.",
    type: "light",
    colors: {
      bg: "#e6eef8",
      accent: "#2563eb",
      highlight: "#ffffff",
      shadowDark: "#c2cedc",
      shadowLight: "#ffffff",
    },
  },
  {
    id: "mint-sage",
    name: "Sage Pebble",
    description: "Calming botanical mint-stone canvas with organic emerald depth and soft bevels.",
    type: "light",
    colors: {
      bg: "#e6f1ec",
      accent: "#059669",
      highlight: "#ffffff",
      shadowDark: "#c2d2cb",
      shadowLight: "#ffffff",
    },
  },
  {
    id: "sunset-peach",
    name: "Apricot Clay",
    description: "Sun-warmed terracotta cream surface with gentle tactile shadows and warm coral.",
    type: "light",
    colors: {
      bg: "#f4eae4",
      accent: "#ea580c",
      highlight: "#ffffff",
      shadowDark: "#d5c6bd",
      shadowLight: "#ffffff",
    },
  },
  {
    id: "lavender-mist",
    name: "Lilac Silk",
    description: "Velvety lavender-grey clay with plush concave inputs and violet accents.",
    type: "light",
    colors: {
      bg: "#ede9f6",
      accent: "#7c3aed",
      highlight: "#ffffff",
      shadowDark: "#cbc4da",
      shadowLight: "#ffffff",
    },
  },
  {
    id: "arctic-glacier",
    name: "Frost Glass",
    description: "Crisp glacier-teal neumorphic surface with serene cyan highlights.",
    type: "light",
    colors: {
      bg: "#e5f1f5",
      accent: "#0891b2",
      highlight: "#ffffff",
      shadowDark: "#c0d1d7",
      shadowLight: "#ffffff",
    },
  },
  {
    id: "champagne-gold",
    name: "Sandstone Cream",
    description: "Soft warm parchment clay with sculpted relief shadows and amber accents.",
    type: "light",
    colors: {
      bg: "#f3eee2",
      accent: "#d97706",
      highlight: "#ffffff",
      shadowDark: "#d3cbb9",
      shadowLight: "#ffffff",
    },
  },
];

const THEME_STORAGE_KEY = "masterchat_theme";

export function getStoredTheme(): string {
  if (typeof window === "undefined") return "opal-crisp";
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  const valid = THEMES.some((t) => t.id === stored);
  if (!stored || !valid) {
    return "opal-crisp";
  }
  return stored;
}

export function applyTheme(themeId: string): void {
  if (typeof window === "undefined") return;

  const validTheme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  const root = document.documentElement;

  THEMES.forEach((t) => {
    root.classList.remove(`theme-${t.id}`);
  });
  root.classList.remove("dark");
  root.classList.add("light");
  root.classList.add(`theme-${validTheme.id}`);

  // Apply Soft UI / Neumorphism CSS variables directly for instant reactivity
  root.style.setProperty("--background", validTheme.colors.bg);
  root.style.setProperty("--neu-base", validTheme.colors.bg);
  root.style.setProperty("--neu-surface", validTheme.colors.bg);
  root.style.setProperty("--neu-accent", validTheme.colors.accent);
  root.style.setProperty("--neu-accent-hover", validTheme.colors.accent);
  root.style.setProperty("--neu-shadow-dark", validTheme.colors.shadowDark);
  root.style.setProperty("--neu-shadow-light", validTheme.colors.shadowLight);
  root.style.setProperty("--brutal-bg", validTheme.colors.bg);
  root.style.setProperty("--brutal-surface", validTheme.colors.bg);
  root.style.setProperty("--brutal-accent", validTheme.colors.accent);
  root.style.setProperty("--brutal-accent-hover", validTheme.colors.accent);

  localStorage.setItem(THEME_STORAGE_KEY, validTheme.id);
  window.dispatchEvent(new CustomEvent("themechange", { detail: { themeId: validTheme.id } }));
}
