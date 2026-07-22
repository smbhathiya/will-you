"use client"

import { useState } from "react"
import { Heart } from "lucide-react"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { FOOD_OPTIONS } from "@/lib/food-options"
import { RomanticDatePicker } from "@/components/invite/RomanticDatePicker"
import { TimeSelectDropdown } from "@/components/invite/TimeSelectDropdown"
import type { ResponseData } from "@/lib/types"

export function DetailsScreen({
  onSubmit,
  submitting = false,
  errorMessage,
}: {
  onSubmit: (data: ResponseData) => void
  submitting?: boolean
  errorMessage?: string | null
}) {
  const [date, setDate] = useState("")
  const [time, setTime] = useState("19:00") // Default to 7:00 PM Candlelight Dinner
  const [foodChoice, setFoodChoice] = useState("")

  const isComplete = Boolean(date && time && foodChoice)

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!isComplete || submitting) return
    onSubmit({ date, time, foodChoice })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-sm flex-col items-center gap-6 text-center"
    >
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)]/30 bg-[var(--gold)]/10 px-3 py-0.5 text-xs font-semibold text-[var(--gold)]">
          <span>She Said Yes!</span>
        </div>

        <h1 className="font-display text-xl font-semibold text-foreground text-glow sm:text-2xl">
          Perfect! Let&apos;s lock in our date.
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Pick a date, time slot, and delicious food choice!
        </p>
      </div>

      <div className="flex w-full flex-col gap-4">
        {/* Custom Romantic Date Picker */}
        <div className="flex flex-col gap-1.5 text-left">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Select Date
          </Label>
          <RomanticDatePicker selectedDate={date} onSelectDate={(d) => setDate(d)} />
        </div>

        {/* Custom Time Slot Dropdown */}
        <div className="flex flex-col gap-1.5 text-left">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Select Time
          </Label>
          <TimeSelectDropdown selectedTime={time} onSelectTime={(t) => setTime(t)} />
        </div>

        {/* Food Choice Grid */}
        <div className="flex flex-col gap-2 text-left">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Food & Cuisine
          </Label>
          <RadioGroup value={foodChoice} onValueChange={(value) => setFoodChoice(String(value))}>
            <div className="grid grid-cols-2 gap-2.5 min-[400px]:grid-cols-3">
              {FOOD_OPTIONS.map((option) => {
                const IconComponent = option.icon
                return (
                  <label
                    key={option.value}
                    htmlFor={`food-${option.value}`}
                    className="has-data-checked:border-[var(--pink)] has-data-checked:bg-[var(--pink)]/20 has-data-checked:ring-2 has-data-checked:ring-[var(--pink)]/50 relative flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-border bg-input/30 px-2 py-3 text-center transition-all hover:scale-105 hover:bg-input/50 cursor-pointer"
                  >
                    <RadioGroupItem
                      id={`food-${option.value}`}
                      value={option.value}
                      className="absolute inset-0 z-0 size-full rounded-2xl border-none bg-transparent after:inset-0 data-checked:bg-transparent"
                    />
                    <span className="pointer-events-none relative z-10 flex flex-col items-center gap-1.5">
                      <IconComponent className="size-6 text-[var(--pink)]" />
                      <span className="text-xs font-medium text-foreground">{option.label}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </RadioGroup>
        </div>
      </div>

      {errorMessage && <p className="text-xs font-medium text-destructive">{errorMessage}</p>}

      <button
        type="submit"
        disabled={!isComplete || submitting}
        className={cn(
          buttonVariants({ variant: "default" }),
          "font-display h-15 w-full rounded-2.5xl border-none bg-gradient-to-r from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] text-base font-bold text-[var(--bg-deep)] shadow-[0_10px_30px_rgba(255,42,109,0.4)] hover:brightness-110 disabled:opacity-40 disabled:shadow-none transition-all flex items-center justify-center gap-2"
        )}
      >
        <span>{submitting ? "Locking in details..." : "Confirm Our Date"}</span>
        <Heart className="size-4.5 fill-[var(--bg-deep)] text-[var(--bg-deep)]" />
      </button>
    </form>
  )
}



