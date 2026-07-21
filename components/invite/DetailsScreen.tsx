"use client"

import { useState } from "react"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { ResponseData } from "@/lib/types"

const FOOD_OPTIONS = [
  { value: "burger", label: "Burger", emoji: "🍔" },
  { value: "pizza", label: "Pizza", emoji: "🍕" },
  { value: "sushi", label: "Sushi", emoji: "🍣" },
  { value: "pasta", label: "Pasta", emoji: "🍝" },
  { value: "ice-cream", label: "Ice cream", emoji: "🍦" },
  { value: "surprise", label: "Surprise me", emoji: "🎲" },
]

function todayString() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  const local = new Date(now.getTime() - offset * 60 * 1000)
  return local.toISOString().slice(0, 10)
}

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
  const [time, setTime] = useState("")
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
      className="flex w-full max-w-sm flex-col items-center gap-8 text-center"
    >
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
          Perfect! Let&apos;s lock in the details.
        </h1>
        <p className="text-muted-foreground">Pick a date, a time, and what we&apos;re eating.</p>
      </div>

      <div className="flex w-full flex-col gap-4">
        <div className="flex flex-col gap-2 text-left">
          <Label htmlFor="invite-date">Date</Label>
          <input
            id="invite-date"
            type="date"
            required
            min={todayString()}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="h-12 rounded-2xl border border-border bg-input/40 px-4 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
          />
        </div>

        <div className="flex flex-col gap-2 text-left">
          <Label htmlFor="invite-time">Time</Label>
          <input
            id="invite-time"
            type="time"
            required
            value={time}
            onChange={(event) => setTime(event.target.value)}
            className="h-12 rounded-2xl border border-border bg-input/40 px-4 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
          />
        </div>

        <div className="flex flex-col gap-2 text-left">
          <Label>Food</Label>
          <RadioGroup value={foodChoice} onValueChange={(value) => setFoodChoice(String(value))}>
            <div className="grid grid-cols-2 gap-3 min-[400px]:grid-cols-3">
              {FOOD_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`food-${option.value}`}
                  className="has-data-checked:border-primary has-data-checked:bg-primary/10 has-data-checked:ring-2 has-data-checked:ring-primary/40 relative flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-2xl border border-border bg-input/20 px-2 py-4 text-center transition-colors"
                >
                  <RadioGroupItem
                    id={`food-${option.value}`}
                    value={option.value}
                    className="absolute inset-0 z-0 size-full rounded-2xl border-none bg-transparent after:inset-0 data-checked:bg-transparent"
                  />
                  <span className="pointer-events-none relative z-10 flex flex-col items-center gap-1">
                    <span className="text-2xl">{option.emoji}</span>
                    <span className="text-xs font-medium text-foreground">{option.label}</span>
                  </span>
                </label>
              ))}
            </div>
          </RadioGroup>
        </div>
      </div>

      {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}

      <button
        type="submit"
        disabled={!isComplete || submitting}
        className={cn(
          buttonVariants({ variant: "default", size: "lg" }),
          "font-display w-full border-none bg-gradient-to-br from-[var(--pink)] to-[var(--pink-soft)] text-[var(--bg-deep)] shadow-[0_10px_30px_-8px_var(--pink)] hover:brightness-105 disabled:opacity-40 disabled:shadow-none"
        )}
      >
        {submitting ? "Saving..." : "Confirm the date"}
      </button>
    </form>
  )
}
