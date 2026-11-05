"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import dynamic from "next/dynamic"
import gsap from "gsap"
import {
  Heart,
  Ticket,
  Calendar,
  Clock,
  Utensils,
  CheckCircle2,
  Download,
} from "lucide-react"

import { getFoodLabel } from "@/lib/food-options"
import { formatDate, formatTime } from "@/lib/format"
import { downloadKeepsake } from "@/lib/keepsake"
import type { ResponseData } from "@/lib/types"

const CelebrationScene = dynamic(
  () => import("@/components/invite/CelebrationScene"),
  {
    ssr: false,
  }
)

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
  const [downloading, setDownloading] = useState(false)
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  )
  useEffect(() => {
    if (!containerRef.current) return
    const items = containerRef.current.querySelectorAll("[data-stagger]")
    gsap.fromTo(
      items,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: "power2.out" }
    )
  }, [])

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center gap-5 text-center"
    >
      {/* 3D Header Scene */}
      <div className="relative -mt-4 h-36 w-full overflow-hidden">
        {reducedMotion ? (
          <div className="size-full rounded-xl bg-gradient-to-br from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] opacity-40" />
        ) : (
          <CelebrationScene />
        )}
      </div>

      {/* Confirmation Badge & Headline */}
      <div
        data-stagger
        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-[var(--pink-soft)] uppercase glass-soft"
      >
        <CheckCircle2 className="size-3.5" />
        <span>Date Confirmed</span>
      </div>

      <div data-stagger className="space-y-1.5">
        <h1 className="text-glow flex items-center justify-center gap-2 font-display text-2xl font-bold text-foreground sm:text-3xl">
          Ready! I&apos;ll be there at {formatTime(response.time)}
          <Heart className="size-6 animate-bounce fill-[var(--pink)] text-[var(--pink)]" />
        </h1>
        <p className="text-sm text-muted-foreground">
          {recipientName
            ? `Can't wait for our special date, ${recipientName}!`
            : "Can't wait for our special date!"}
        </p>
      </div>

      {/* Styled Ticket Card */}
      <div
        data-stagger
        className="relative w-full overflow-hidden rounded-3xl text-left glass-soft"
      >
        {/* Ticket stub header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-[var(--pink)]/30 to-[var(--gold)]/20 px-5 py-3 text-[11px] font-semibold tracking-[0.18em] text-[var(--gold)] uppercase">
          <span className="flex items-center gap-1.5">
            <Ticket className="size-3.5" /> Date Reservation Pass
          </span>
          <span className="font-mono text-[10px] opacity-70">#LOVE-2026</span>
        </div>

        {/* Perforation */}
        <div className="mx-5 border-t border-dashed border-white/25" />

        <div className="space-y-3.5 px-5 py-4">
          <SummaryRow
            icon={<Calendar className="size-4 text-[var(--pink-soft)]" />}
            label="Date"
            value={formatDate(response.date)}
          />
          <SummaryRow
            icon={<Clock className="size-4 text-[var(--gold)]" />}
            label="Time"
            value={formatTime(response.time)}
          />
          <SummaryRow
            icon={<Utensils className="size-4 text-[var(--lilac)]" />}
            label="Restaurant"
            value={getFoodLabel(response.foodChoice)}
          />
        </div>
      </div>

      <button
        data-stagger
        type="button"
        disabled={downloading}
        onClick={async () => {
          setDownloading(true)
          try {
            await downloadKeepsake(response, recipientName)
          } finally {
            setDownloading(false)
          }
        }}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-foreground glass-soft transition-all hover:bg-white/12 disabled:opacity-60"
      >
        <Download className="size-4 text-[var(--pink-soft)]" />
        {downloading ? "Preparing keepsake..." : "Download our keepsake"}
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
        <span className="text-xs font-medium sm:text-sm">{label}</span>
      </div>
      <span className="text-glow text-xs font-semibold text-foreground sm:text-sm">
        {value}
      </span>
    </div>
  )
}
