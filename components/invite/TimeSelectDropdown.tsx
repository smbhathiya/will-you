"use client"

import { Clock } from "lucide-react"

// Generate all half-hour time slots from 08:00 AM to 11:30 PM
export const TIME_SLOTS: Array<{ value: string; label: string }> = (() => {
  const slots: Array<{ value: string; label: string }> = []
  for (let hour = 8; hour <= 23; hour++) {
    for (const minute of [0, 30]) {
      const value = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
      const period = hour >= 12 ? "PM" : "AM"
      const hour12 = hour % 12 === 0 ? 12 : hour % 12
      const label = `${String(hour12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${period}`
      slots.push({ value, label })
    }
  }
  return slots
})()

export function TimeSelectDropdown({
  selectedTime,
  onSelectTime,
}: {
  selectedTime: string
  onSelectTime: (timeStr: string) => void
}) {
  return (
    <div className="relative w-full">
      <select
        value={selectedTime}
        onChange={(e) => onSelectTime(e.target.value)}
        className="flex h-13 w-full cursor-pointer appearance-none items-center justify-between rounded-2xl px-4 pr-10 text-sm font-medium text-foreground glass-soft transition-all outline-none hover:bg-white/10 focus-visible:border-[var(--pink-soft)] focus-visible:ring-2 focus-visible:ring-[var(--pink)]/30"
      >
        <option
          value=""
          disabled
          className="bg-[var(--bg-mid)] text-muted-foreground"
        >
          Select Time
        </option>
        {TIME_SLOTS.map((slot) => (
          <option
            key={slot.value}
            value={slot.value}
            className="bg-[var(--bg-mid)] py-2 text-foreground"
          >
            {slot.label}
          </option>
        ))}
      </select>
      <Clock className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-[var(--pink-soft)]" />
    </div>
  )
}
