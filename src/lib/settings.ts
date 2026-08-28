import type { AISettings } from "../types";

const SETTINGS_KEY = "ncert-ai-workspace:settings";
const THEME_KEY = "ncert-ai-workspace:theme";

export function loadSettings(): AISettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { provider: "openai", apiKey: "", model: "" };
    const parsed = JSON.parse(raw);
    return {
      provider: parsed.provider === "anthropic" ? "anthropic" : "openai",
      apiKey: parsed.apiKey || "",
      model: parsed.model || "",
    };
  } catch {
    return { provider: "openai", apiKey: "", model: "" };
  }
}

export function saveSettings(settings: AISettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadTheme(): "light" | "dark" {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === "dark" || stored === "light") return stored;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function saveTheme(theme: "light" | "dark") {
  localStorage.setItem(THEME_KEY, theme);
}
