"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import gsap from "gsap"
import { Download } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getFoodLabel } from "@/lib/food-options"
import type { ResponseData } from "@/lib/types"

const CelebrationScene = dynamic(() => import("@/components/invite/CelebrationScene"), {
  ssr: false,
})

function formatDate(dateStr: string) {
  const date = new Date(`${dateStr}T00:00:00`)
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

function formatTime(timeStr: string) {
  const [hours, minutes] = timeStr.split(":").map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
}

export function CelebrateScreen({
  response,
  recipientName,
}: {
  response: ResponseData
  recipientName?: string | null
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [reducedMotion, setReducedMotion] = useState(true)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReducedMotion(mql.matches)
  }, [])

  useEffect(() => {
    if (!containerRef.current) return
    const items = containerRef.current.querySelectorAll("[data-stagger]")
    gsap.fromTo(
      items,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: "power2.out" }
    )
  }, [])

  async function handleDownload() {
    setDownloading(true)
    try {
      const [{ pdf }, { DatePDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/components/invite/DatePDF"),
      ])
      const blob = await pdf(
        <DatePDF
          date={formatDate(response.date)}
          time={formatTime(response.time)}
          food={getFoodLabel(response.foodChoice)}
          recipientName={recipientName ?? undefined}
        />
      ).toBlob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "our-date.pdf"
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div ref={containerRef} className="flex flex-col items-center gap-5 text-center">
      <div className="relative h-36 w-full overflow-hidden rounded-3xl">
        {reducedMotion ? (
          <div className="size-full bg-gradient-to-br from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] opacity-60" />
        ) : (
          <CelebrationScene />
        )}
      </div>

      <div data-stagger className="text-4xl">
        🎉
      </div>
      <h1 data-stagger className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
        It&apos;s a date!
      </h1>

      <div
        data-stagger
        className="w-full space-y-2 rounded-2xl border border-card-border bg-input/20 p-4 text-left"
      >
        <SummaryRow label="Date" value={formatDate(response.date)} />
        <SummaryRow label="Time" value={formatTime(response.time)} />
        <SummaryRow label="Food" value={getFoodLabel(response.foodChoice)} />
      </div>

      <button
        data-stagger
        type="button"
        onClick={handleDownload}
        disabled={downloading}
        className={cn(
          buttonVariants({ variant: "default" }),
          "font-display h-14 w-full gap-2 rounded-3xl border-none bg-gradient-to-br from-[var(--pink)] to-[var(--pink-soft)] text-[var(--bg-deep)] shadow-[0_10px_30px_-8px_var(--pink)] hover:brightness-105 disabled:opacity-60"
        )}
      >
        <Download className="size-4" />
        {downloading ? "Preparing..." : "Download as PDF"}
      </button>
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  )
}
