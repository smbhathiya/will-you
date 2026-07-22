"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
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

function subscribeToReducedMotion(callback: () => void) {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)")
  mql.addEventListener("change", callback)
  return () => mql.removeEventListener("change", callback)
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function getReducedMotionServerSnapshot() {
  return true
}

export function CelebrateScreen({
  response,
  recipientName,
}: {
  response: ResponseData
  recipientName?: string | null
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  )
  const [downloading, setDownloading] = useState(false)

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
      <div className="relative h-40 w-full overflow-hidden rounded-3xl border border-card-border shadow-inner">
        {reducedMotion ? (
          <div className="size-full bg-gradient-to-br from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] opacity-60" />
        ) : (
          <CelebrationScene />
        )}
      </div>

      <div data-stagger className="text-4xl animate-bounce">
        🎉 💖 🍾
      </div>
      <h1 data-stagger className="font-display text-3xl font-bold text-foreground text-glow sm:text-4xl">
        It&apos;s Official! It&apos;s a Date!
      </h1>
      <p data-stagger className="text-xs sm:text-sm text-muted-foreground">
        {recipientName ? `Can't wait for our special date, ${recipientName}!` : "Can't wait for our special date!"}
      </p>

      <div
        data-stagger
        className="w-full space-y-3 rounded-2.5xl border border-[var(--pink)]/30 bg-input/30 p-5 text-left backdrop-blur-md"
      >
        <div className="border-b border-card-border pb-2 text-xs font-semibold text-[var(--gold)] uppercase tracking-wider flex items-center justify-between">
          <span>Date Reservation Ticket</span>
          <span>VIP Pass</span>
        </div>
        <SummaryRow label="Date" value={formatDate(response.date)} />
        <SummaryRow label="Time" value={formatTime(response.time)} />
        <SummaryRow label="Food Choice" value={getFoodLabel(response.foodChoice)} />
      </div>

      <button
        data-stagger
        type="button"
        onClick={handleDownload}
        disabled={downloading}
        className={cn(
          buttonVariants({ variant: "default" }),
          "font-display h-15 w-full gap-2 rounded-2.5xl border-none bg-gradient-to-r from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] text-base font-bold text-[var(--bg-deep)] shadow-[0_10px_30px_rgba(255,42,109,0.4)] hover:brightness-110 disabled:opacity-60 transition-all"
        )}
      >
        <Download className="size-4" />
        {downloading ? "Generating PDF Pass..." : "Download Keepsake PDF Pass 🎟️"}
      </button>
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold text-foreground text-glow">{value}</span>
    </div>
  )
}

