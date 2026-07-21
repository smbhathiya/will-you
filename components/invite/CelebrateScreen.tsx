"use client"

import type { ResponseData } from "@/lib/types"

// Placeholder — replaced with the full celebration scene in Phase 6.
export function CelebrateScreen({ response }: { response: ResponseData }) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <h2 className="font-display text-2xl text-foreground">It&apos;s a date! 🎉</h2>
      <p className="text-muted-foreground">
        {response.date} at {response.time} — {response.foodChoice}
      </p>
    </div>
  )
}
