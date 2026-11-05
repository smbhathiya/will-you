import { downloadBlob } from "@/lib/download"
import { getFoodLabel } from "@/lib/food-options"
import type { ResponseData } from "@/lib/types"

const DATE_LENGTH_HOURS = 2

/** The chosen date + time as a local Date, or null if it can't be parsed. */
export function getDateTime(response: ResponseData) {
  const [h, m] = response.time.split(":").map(Number)
  const d = new Date(`${response.date}T00:00:00`)
  if (isNaN(d.getTime()) || isNaN(h)) return null
  d.setHours(h, m || 0, 0, 0)
  return d
}

function icsLocal(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`
}

function icsEscape(text: string) {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n")
}

/** Downloads an .ics file so the date can be added to any calendar app. */
export function downloadCalendarEvent(
  response: ResponseData,
  recipientName?: string | null
) {
  const start = getDateTime(response)
  if (!start) return
  const end = new Date(start.getTime() + DATE_LENGTH_HOURS * 60 * 60 * 1000)
  const place = getFoodLabel(response.foodChoice)
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "")

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Will You//Date Invite//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${stamp}-${Math.random().toString(36).slice(2)}@will-you`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${icsLocal(start)}`,
    `DTEND:${icsLocal(end)}`,
    `SUMMARY:${icsEscape(`Our date at ${place} ♥`)}`,
    `DESCRIPTION:${icsEscape(recipientName ? `A date with ${recipientName}. Can't wait!` : "Can't wait!")}`,
    `LOCATION:${icsEscape(place)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Date in 2 hours ♥",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
  downloadBlob(
    new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }),
    "our-date.ics"
  )
}
