"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Heart } from "lucide-react"

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
]

const DAYS_OF_WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]

export function RomanticDatePicker({
  selectedDate,
  onSelectDate,
}: {
  selectedDate: string // YYYY-MM-DD
  onSelectDate: (dateStr: string) => void
}) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const initialDate = selectedDate ? new Date(`${selectedDate}T00:00:00`) : today

  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth())
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear())
  const [isOpen, setIsOpen] = useState(false)

  // Get number of days in month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay()

  function handlePrevMonth() {
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear((y) => y - 1)
    } else {
      setCurrentMonth((m) => m - 1)
    }
  }

  function handleNextMonth() {
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear((y) => y + 1)
    } else {
      setCurrentMonth((m) => m + 1)
    }
  }

  function formatSelectedDisplay(dateStr: string) {
    if (!dateStr) return "Choose Date"
    const d = new Date(`${dateStr}T00:00:00`)
    return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })
  }

  return (
    <div className="relative w-full">
      {/* Selector Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-13 rounded-2xl border border-border bg-input/40 px-4 text-sm font-medium text-foreground flex items-center justify-between outline-none focus:border-[var(--pink)] focus:ring-2 focus:ring-[var(--pink)]/30 transition-all hover:bg-input/60"
      >
        <div className="flex items-center gap-2.5">
          <CalendarIcon className="size-4.5 text-[var(--pink)]" />
          <span className={selectedDate ? "text-foreground font-semibold" : "text-muted-foreground"}>
            {formatSelectedDisplay(selectedDate)}
          </span>
        </div>
        <span className="text-xs text-[var(--pink)] font-semibold">
          {isOpen ? "Close" : "Change"}
        </span>
      </button>

      {/* Calendar Grid Popover */}
      {isOpen && (
        <div className="mt-2 w-full rounded-3xl border border-card-border bg-card/95 p-4 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200 z-30">
          {/* Header Month Navigation */}
          <div className="flex items-center justify-between mb-3 px-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="size-8 rounded-full border border-card-border bg-input/40 flex items-center justify-center text-foreground hover:bg-input/70 transition-all"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="font-display text-sm font-bold text-foreground">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="size-8 rounded-full border border-card-border bg-input/40 flex items-center justify-center text-foreground hover:bg-input/70 transition-all"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {DAYS_OF_WEEK.map((d) => (
              <span key={d} className="text-[11px] font-semibold text-muted-foreground uppercase">
                {d}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {/* Empty slots for month start */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="size-9" />
            ))}

            {/* Month days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1
              const dateObj = new Date(currentYear, currentMonth, dayNum)
              dateObj.setHours(0, 0, 0, 0)

              const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`
              const isPast = dateObj < today
              const isSelected = selectedDate === dateStr
              const isToday = dateObj.getTime() === today.getTime()

              return (
                <button
                  key={dayNum}
                  type="button"
                  disabled={isPast}
                  onClick={() => {
                    onSelectDate(dateStr)
                    setIsOpen(false)
                  }}
                  className={`relative size-9 rounded-xl text-xs font-semibold flex items-center justify-center transition-all ${
                    isPast
                      ? "opacity-25 cursor-not-allowed text-muted-foreground"
                      : isSelected
                        ? "bg-[var(--pink)] text-[var(--bg-deep)] font-bold shadow-[0_0_15px_var(--pink)] scale-105 z-10"
                        : isToday
                          ? "border border-[var(--gold)] text-[var(--gold)] font-bold hover:bg-[var(--gold)]/20"
                          : "text-foreground hover:bg-input/50"
                  }`}
                >
                  {dayNum}
                  {isSelected && (
                    <Heart className="absolute -top-1 -right-1 size-3 fill-[var(--gold)] text-[var(--gold)]" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
