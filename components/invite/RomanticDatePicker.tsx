"use client"

import { useState } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Heart,
} from "lucide-react"

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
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

  const initialDate = selectedDate
    ? new Date(`${selectedDate}T00:00:00`)
    : today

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
    return d.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <div className="relative w-full">
      {/* Selector Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="flex h-13 w-full items-center justify-between rounded-2xl px-4 text-sm font-medium text-foreground glass-soft transition-all outline-none hover:bg-white/10 focus-visible:border-[var(--pink-soft)] focus-visible:ring-2 focus-visible:ring-[var(--pink)]/30"
      >
        <div className="flex items-center gap-2.5">
          <CalendarIcon className="size-4.5 text-[var(--pink-soft)]" />
          <span
            className={
              selectedDate
                ? "font-semibold text-foreground"
                : "text-muted-foreground"
            }
          >
            {formatSelectedDisplay(selectedDate)}
          </span>
        </div>
        <span className="text-xs font-semibold text-[var(--pink-soft)]">
          {isOpen ? "Close" : "Change"}
        </span>
      </button>

      {/* Calendar Grid Popover */}
      {isOpen && (
        <div className="z-30 mt-2 w-full animate-in rounded-3xl p-4 glass-strong duration-200 zoom-in-95 fade-in">
          {/* Quick Presets */}
          <div className="mb-3 flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
            <button
              type="button"
              onClick={() => {
                const target = new Date(today)
                target.setDate(today.getDate() + 1)
                const str = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, "0")}-${String(target.getDate()).padStart(2, "0")}`
                setCurrentMonth(target.getMonth())
                setCurrentYear(target.getFullYear())
                onSelectDate(str)
                setIsOpen(false)
              }}
              className="rounded-full px-2.5 py-1 whitespace-nowrap text-muted-foreground glass-soft hover:bg-white/15 hover:text-foreground"
            >
              Tomorrow
            </button>
            <button
              type="button"
              onClick={() => {
                const target = new Date(today)
                const daysUntilFri = (5 - today.getDay() + 7) % 7 || 7
                target.setDate(today.getDate() + daysUntilFri)
                const str = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, "0")}-${String(target.getDate()).padStart(2, "0")}`
                setCurrentMonth(target.getMonth())
                setCurrentYear(target.getFullYear())
                onSelectDate(str)
                setIsOpen(false)
              }}
              className="rounded-full px-2.5 py-1 whitespace-nowrap text-muted-foreground glass-soft hover:bg-white/15 hover:text-foreground"
            >
              This Friday
            </button>
            <button
              type="button"
              onClick={() => {
                const target = new Date(today)
                const daysUntilSat = (6 - today.getDay() + 7) % 7 || 7
                target.setDate(today.getDate() + daysUntilSat)
                const str = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, "0")}-${String(target.getDate()).padStart(2, "0")}`
                setCurrentMonth(target.getMonth())
                setCurrentYear(target.getFullYear())
                onSelectDate(str)
                setIsOpen(false)
              }}
              className="rounded-full px-2.5 py-1 whitespace-nowrap text-muted-foreground glass-soft hover:bg-white/15 hover:text-foreground"
            >
              This Saturday
            </button>
          </div>

          {/* Header Month Navigation */}
          <div className="mb-3 flex items-center justify-between px-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="flex size-8 items-center justify-center rounded-full text-foreground glass-soft transition-all hover:bg-white/15"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="font-display text-sm font-bold text-foreground">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="flex size-8 items-center justify-center rounded-full text-foreground glass-soft transition-all hover:bg-white/15"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          {/* Days of Week Header */}
          <div className="mb-1 grid grid-cols-7 gap-1 text-center">
            {DAYS_OF_WEEK.map((d) => (
              <span
                key={d}
                className="text-[11px] font-semibold text-muted-foreground uppercase"
              >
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
                  className={`relative flex size-9 items-center justify-center rounded-xl text-xs font-semibold transition-all ${
                    isPast
                      ? "cursor-not-allowed text-muted-foreground opacity-25"
                      : isSelected
                        ? "z-10 scale-105 bg-gradient-to-br from-[var(--pink)] to-[var(--pink-soft)] font-bold text-white shadow-[0_0_18px_-2px_var(--pink)]"
                        : isToday
                          ? "border border-[var(--gold)] font-bold text-[var(--gold)] hover:bg-[var(--gold)]/20"
                          : "text-foreground hover:bg-white/10"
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
