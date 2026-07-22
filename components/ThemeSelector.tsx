"use client"

import { useEffect, useState } from "react"
import { Palette } from "lucide-react"

export const ROMANTIC_THEMES = [
  { id: "velvet-rose", name: "Velvet Rose", primary: "#ff2a6d", accent: "#ffd700", bg: "#1a0814" },
  { id: "sweet-blush", name: "Sweet Blush", primary: "#ff85a2", accent: "#ffbe0b", bg: "#200e17" },
  { id: "midnight-romance", name: "Midnight Romance", primary: "#e056fd", accent: "#f1c40f", bg: "#0b091a" },
  { id: "champagne-glow", name: "Champagne Glow", primary: "#ffb703", accent: "#ffe3a8", bg: "#1c150c" },
] as const

export type RomanticThemeId = (typeof ROMANTIC_THEMES)[number]["id"]

export function ThemeSelector() {
  const [currentTheme, setCurrentTheme] = useState<RomanticThemeId>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("will-you-theme") as RomanticThemeId | null
      if (saved && ROMANTIC_THEMES.some((t) => t.id === saved)) {
        return saved
      }
    }
    return "velvet-rose"
  })

  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", currentTheme)
  }, [currentTheme])


  function handleSelect(themeId: RomanticThemeId) {
    setCurrentTheme(themeId)
    localStorage.setItem("will-you-theme", themeId)
    document.documentElement.setAttribute("data-theme", themeId)
    setIsOpen(false)
  }

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Customize Theme"
          className="flex items-center gap-2 rounded-full border border-card-border bg-card/80 px-4 py-2 text-xs font-medium text-foreground shadow-lg backdrop-blur-md transition-all hover:scale-105 active:scale-95"
        >
          <Palette className="size-4 text-[var(--pink)] animate-spin-slow" />
          <span className="hidden sm:inline">Theme:</span>
          <span className="capitalize text-[var(--pink)]">{currentTheme.replace("-", " ")}</span>
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-card-border bg-card/95 p-3 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Romantic Color Palettes
            </p>
            <div className="flex flex-col gap-1.5">
              {ROMANTIC_THEMES.map((theme) => {
                const isActive = currentTheme === theme.id
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => handleSelect(theme.id)}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                      isActive
                        ? "bg-[var(--pink)]/20 text-foreground ring-1 ring-[var(--pink)]"
                        : "text-muted-foreground hover:bg-input/30 hover:text-foreground"
                    }`}
                  >
                    <span>{theme.name}</span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="size-3.5 rounded-full shadow-inner"
                        style={{ backgroundColor: theme.primary }}
                      />
                      <span
                        className="size-3.5 rounded-full shadow-inner"
                        style={{ backgroundColor: theme.accent }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
