import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Reads a `#rrggbb` CSS custom property from :root as an RGB tuple (for canvas drawing). */
export function readCssRGB(
  varName: string,
  fallback: [number, number, number]
): [number, number, number] {
  const hex = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim()
  const match = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!match) return fallback
  const n = parseInt(match[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
