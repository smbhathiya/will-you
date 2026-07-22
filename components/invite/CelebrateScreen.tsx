"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import dynamic from "next/dynamic"
import gsap from "gsap"
import { Download, Heart, Ticket, Calendar, Clock, Utensils, CheckCircle2 } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getFoodLabel } from "@/lib/food-options"
import type { ResponseData } from "@/lib/types"

const CelebrationScene = dynamic(() => import("@/components/invite/CelebrationScene"), {
  ssr: false,
})

function formatDate(dateStr: string) {
  if (!dateStr) return "Upcoming Date"
  const date = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`)
  if (isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

function formatTime(timeStr: string) {
  if (!timeStr) return "7:00 PM"
  if (timeStr.includes("AM") || timeStr.includes("PM")) return timeStr
  const [hours, minutes] = timeStr.split(":").map(Number)
  if (isNaN(hours)) return timeStr
  const date = new Date()
  date.setHours(hours, minutes || 0, 0, 0)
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
      a.download = "our-date-pass.pdf"
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div ref={containerRef} className="flex flex-col items-center gap-5 text-center">
      {/* 3D Header Scene */}
      <div className="relative h-36 w-full overflow-hidden rounded-xl border border-card-border shadow-inner">
        {reducedMotion ? (
          <div className="size-full bg-gradient-to-br from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] opacity-60" />
        ) : (
          <CelebrationScene />
        )}
      </div>

      {/* Confirmation Badge & Headline */}
      <div data-stagger className="inline-flex items-center gap-1.5 rounded-full border border-[var(--pink)]/30 bg-[var(--pink)]/15 px-3.5 py-1 text-xs font-semibold text-[var(--pink)] backdrop-blur-md">
        <CheckCircle2 className="size-3.5 text-[var(--pink)]" />
        <span>Date Confirmed</span>
      </div>

      <div data-stagger className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground text-glow flex items-center justify-center gap-2">
          It&apos;s Official! It&apos;s a Date!
          <Heart className="size-6 fill-[var(--pink)] text-[var(--pink)] animate-bounce" />
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {recipientName ? `Can't wait for our special date, ${recipientName}!` : "Can't wait for our special date!"}
        </p>
      </div>

      {/* Styled Ticket Card */}
      <div
        data-stagger
        className="w-full space-y-3.5 rounded-xl border border-[var(--pink)]/30 bg-input/40 p-5 text-left backdrop-blur-md relative overflow-hidden"
      >
        <div className="border-b border-card-border pb-2 text-xs font-semibold text-[var(--gold)] uppercase tracking-wider flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Ticket className="size-3.5" /> Date Reservation Pass
          </span>
          <span className="font-mono text-[10px] opacity-70">#LOVE-2026</span>
        </div>

        <SummaryRow
          icon={<Calendar className="size-4 text-[var(--pink)]" />}
          label="Date"
          value={formatDate(response.date)}
        />
        <SummaryRow
          icon={<Clock className="size-4 text-[var(--gold)]" />}
          label="Time"
          value={formatTime(response.time)}
        />
        <SummaryRow
          icon={<Utensils className="size-4 text-[var(--pink-soft)]" />}
          label="Food Choice"
          value={getFoodLabel(response.foodChoice)}
        />
      </div>

      {/* Download Action Button */}
      <button
        data-stagger
        type="button"
        onClick={handleDownload}
        disabled={downloading}
        className={cn(
          buttonVariants({ variant: "default" }),
          "font-display h-14 w-full gap-2 rounded-xl border-none bg-gradient-to-r from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] text-base font-bold text-[var(--bg-deep)] shadow-[0_10px_30px_rgba(255,42,109,0.4)] hover:brightness-110 disabled:opacity-60 transition-all flex items-center justify-center"
        )}
      >
        <Download className="size-4" />
        <span>{downloading ? "Generating PDF Pass..." : "Download Keepsake PDF Pass"}</span>
      </button>
    </div>
  )
}

function SummaryRow({

  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <div className="flex items-center gap-2 text-muted-foreground">
        {icon}
        <span className="text-xs sm:text-sm font-medium">{label}</span>
      </div>
      <span className="font-semibold text-foreground text-glow text-xs sm:text-sm">{value}</span>
    </div>
  )
}



