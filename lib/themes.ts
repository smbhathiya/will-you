export const ROMANTIC_THEMES = [
  { id: "velvet-rose", name: "Velvet Rose", primary: "#ff2a6d", accent: "#ffd700", bg: "#1a0814" },
  { id: "sweet-blush", name: "Sweet Blush", primary: "#ff85a2", accent: "#ffbe0b", bg: "#200e17" },
  { id: "midnight-romance", name: "Midnight Romance", primary: "#e056fd", accent: "#f1c40f", bg: "#0b091a" },
  { id: "champagne-glow", name: "Champagne Glow", primary: "#ffb703", accent: "#ffe3a8", bg: "#1c150c" },
] as const

export type RomanticThemeId = (typeof ROMANTIC_THEMES)[number]["id"]

export const DEFAULT_THEME_ID: RomanticThemeId = "velvet-rose"

export const THEME_STORAGE_KEY = "will-you-theme"

export function isValidThemeId(value: string | null | undefined): value is RomanticThemeId {
  return !!value && ROMANTIC_THEMES.some((t) => t.id === value)
}

export function getStoredThemeId(): RomanticThemeId {
  if (typeof window === "undefined") return DEFAULT_THEME_ID
  const saved = localStorage.getItem(THEME_STORAGE_KEY)
  return isValidThemeId(saved) ? saved : DEFAULT_THEME_ID
}

export function readThemeRGB(varName: string, fallback: [number, number, number]): [number, number, number] {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(varName).trim()
  const match = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!match) return fallback
  const n = parseInt(match[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
