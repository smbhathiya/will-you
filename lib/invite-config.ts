import type { RomanticThemeId } from "@/lib/themes"

/** Hardcoded invite — edit these values to personalise the proposal. */
export const INVITE = {
  recipientName: "Sweetheart",
  theme: "velvet-rose" as RomanticThemeId,
} as const

/** Bump this to reset the "already answered" state stored in visitors' browsers. */
export const INVITE_STORAGE_ID = "main"
