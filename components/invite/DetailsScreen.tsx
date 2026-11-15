"use client"

import { useState } from "react"
import { Heart, PartyPopper } from "lucide-react"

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
      className="flex w-full flex-col items-center gap-6 text-center"
    >
      <div className="flex flex-col items-center gap-2.5">
        <div className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-[var(--gold)] uppercase glass-soft">
          <PartyPopper className="size-3.5" />
          <span>You said yes!</span>
        </div>

        <h1 className="text-glow font-display text-2xl font-semibold text-foreground sm:text-[1.7rem]">
          Perfect! Let&apos;s lock in our date.
        </h1>
        <p className="text-sm text-muted-foreground">
          Pick a date, time slot, and where we should go!
        </p>
      </div>

      <div className="flex w-full flex-col gap-5">
        {/* Custom Romantic Date Picker */}
        <div className="flex flex-col gap-1.5 text-left">
          <Label className="pl-1 text-[11px] font-semibold tracking-[0.18em] text-[var(--muted-text)]/80 uppercase">
            Select Date
          </Label>
          <RomanticDatePicker
            selectedDate={date}
            onSelectDate={(d) => setDate(d)}
          />
        </div>

        {/* Custom Time Slot Dropdown */}
        <div className="flex flex-col gap-1.5 text-left">
          <Label className="pl-1 text-[11px] font-semibold tracking-[0.18em] text-[var(--muted-text)]/80 uppercase">
            Select Time
          </Label>
          <TimeSelectDropdown
            selectedTime={time}
            onSelectTime={(t) => setTime(t)}
          />
        </div>

        {/* Food Choice Grid */}
        <div className="flex flex-col gap-2 text-left">
          <Label className="pl-1 text-[11px] font-semibold tracking-[0.18em] text-[var(--muted-text)]/80 uppercase">
            Date Experience & Dining
          </Label>
          <RadioGroup
            value={foodChoice}
            onValueChange={(value) => setFoodChoice(String(value))}
          >
            <div className="grid grid-cols-2 gap-2.5 min-[400px]:grid-cols-3">
              {FOOD_OPTIONS.map((option) => {
                const IconComponent = option.icon
                return (
                  <label
                    key={option.value}
                    htmlFor={`food-${option.value}`}
                    className="group relative flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-3 text-center glass-soft transition-all hover:-translate-y-0.5 hover:bg-white/10 has-data-checked:border-[var(--pink-soft)] has-data-checked:bg-gradient-to-br has-data-checked:from-[var(--pink)]/35 has-data-checked:to-[var(--gold)]/15 has-data-checked:shadow-[0_8px_24px_-8px_var(--pink),inset_0_1px_0_rgba(255,255,255,0.3)]"
                  >
                    <RadioGroupItem
                      id={`food-${option.value}`}
                      value={option.value}
                      className="absolute inset-0 z-0 size-full rounded-2xl border-none bg-transparent after:inset-0 data-checked:bg-transparent"
                    />
                    <span className="pointer-events-none relative z-10 flex flex-col items-center gap-1">
                      <span className="flex size-9 items-center justify-center rounded-full bg-white/10 transition-colors group-has-data-checked:bg-white/25">
                        <IconComponent className="size-5 text-[var(--pink-soft)] group-has-data-checked:text-white" />
                      </span>
                      <span className="text-xs font-semibold text-foreground">
                        {option.label}
                      </span>
                      <span className="line-clamp-1 text-[10px] text-muted-foreground/80">
                        {option.description}
                      </span>
                    </span>
                  </label>
                )
              })}
            </div>
          </RadioGroup>
        </div>
      </div>

      {errorMessage && (
        <p className="w-full rounded-xl px-3 py-2 text-xs font-medium text-red-200 glass-soft">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={!isComplete || submitting}
        className={cn(
          buttonVariants({ variant: "default" }),
          "flex h-15 w-full items-center justify-center gap-2 rounded-full border-none btn-romance font-display text-base font-bold disabled:opacity-40 disabled:shadow-none"
        )}
      >
        <span>{submitting ? "Locking in details..." : "Confirm Our Date"}</span>
        <Heart className="size-4.5 fill-[var(--bg-deep)] text-[var(--bg-deep)]" />
      </button>
    </form>
  )
}
