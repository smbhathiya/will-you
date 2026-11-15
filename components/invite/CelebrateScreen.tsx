"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import dynamic from "next/dynamic"
import gsap from "gsap"
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  Quote,
  Ticket,
} from "lucide-react"

import { HeartConfetti } from "@/components/invite/HeartConfetti"
import { getDateTime, downloadCalendarEvent } from "@/lib/calendar"
import { getFoodLabel } from "@/lib/food-options"
import { formatTime } from "@/lib/format"
import { downloadKeepsake, randomQuote } from "@/lib/keepsake"
import type { ProposalTemplate } from "@/lib/templates"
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

type KeepsakeStatus = "idle" | "saving" | "saved" | "error"

export function CelebrateScreen({
  response,
  recipientName,
  justSubmitted = false,
  template,
}: {
  response: ResponseData
  recipientName?: string | null
  /** True right after they confirm: plays confetti and auto-downloads the keepsake. */
  justSubmitted?: boolean
  template?: ProposalTemplate
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const autoDownloaded = useRef(false)
  const [quote] = useState(randomQuote)
  const [status, setStatus] = useState<KeepsakeStatus>("idle")
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  )

  const when = getDateTime(response)
  const place = getFoodLabel(response.foodChoice)

  async function saveKeepsake() {
    setStatus("saving")
    try {
      await downloadKeepsake(response, recipientName, quote, response.themeId)
      setStatus("saved")
    } catch (err) {
      console.error("Keepsake download failed", err)
      setStatus("error")
    }
  }

  useEffect(() => {
    if (!containerRef.current || reducedMotion) return
    const items = containerRef.current.querySelectorAll("[data-stagger]")
    gsap.fromTo(
      items,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.55, stagger: 0.1, ease: "power2.out" }
    )
    // Only animate on first appearance
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!justSubmitted) return
    // Short delay lets the confetti start first. The ref guard (checked inside the
    // timer, so Strict Mode's cancel-and-rerun still downloads exactly once) prevents repeats.
    const id = setTimeout(() => {
      if (autoDownloaded.current) return
      autoDownloaded.current = true
      void saveKeepsake()
    }, 900)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [justSubmitted])

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center gap-5 text-center"
    >
      {justSubmitted && !reducedMotion && <HeartConfetti />}

      {/* 3D floating hearts */}
      <div className="relative -mt-6 h-32 w-full">
        {reducedMotion ? (
          <div className="mx-auto size-full max-w-48 rounded-full bg-gradient-to-br from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] opacity-30 blur-2xl" />
        ) : (
          <CelebrationScene />
        )}
      </div>

      <div
        data-stagger
        className="-mt-2 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-[var(--pink-soft)] uppercase glass-soft"
      >
        <CheckCircle2 className="size-3.5" />
        <span>{template?.badge || "Confirmed"}</span>
      </div>

      <div data-stagger className="space-y-2">
        <h1 className="bg-gradient-to-r from-[var(--cream)] via-[var(--pink-soft)] to-[var(--gold)] bg-clip-text font-display text-4xl font-bold text-transparent drop-shadow-[0_2px_18px_rgba(255,77,141,0.45)] sm:text-5xl">
          {template?.celebrationTitle || "It's a date!"}
        </h1>
        <p className="text-sm text-balance text-muted-foreground sm:text-base">
          I&apos;ll be there at{" "}
          <span className="font-semibold text-foreground">
            {formatTime(response.time)}
          </span>
          . {recipientName ? `Can't wait, ${recipientName}!` : "Can't wait!"}
        </p>
      </div>

      {when && <Countdown target={when} />}

      {/* Ticket */}
      <div
        data-stagger
        className="relative w-full overflow-hidden rounded-3xl text-left glass-soft"
      >
        <div className="flex items-center justify-between bg-gradient-to-r from-[var(--pink)]/30 via-[var(--pink-soft)]/15 to-[var(--gold)]/20 px-5 py-2.5 text-[10px] font-semibold tracking-[0.2em] text-[var(--gold)] uppercase">
          <span className="flex items-center gap-1.5">
            <Ticket className="size-3.5" /> Admit two
          </span>
          <span className="font-mono opacity-70">
            #LOVE-{response.date.replace(/-/g, "").slice(2)}
          </span>
        </div>

        <div className="flex items-center gap-4 px-5 py-4">
          {/* Calendar-style date block */}
          <div className="flex w-20 shrink-0 flex-col items-center overflow-hidden rounded-2xl border border-white/20 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
            <span className="w-full bg-gradient-to-r from-[var(--pink)] to-[var(--pink-soft)] py-1 text-center text-[10px] font-bold tracking-[0.2em] text-white uppercase">
              {when
                ? when.toLocaleDateString(undefined, { month: "short" })
                : "Soon"}
            </span>
            <span className="font-display text-3xl leading-tight font-bold text-foreground">
              {when ? when.getDate() : "♥"}
            </span>
            <span className="pb-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              {when
                ? when.toLocaleDateString(undefined, { weekday: "short" })
                : ""}
            </span>
          </div>

          <div className="min-w-0 flex-1 space-y-2.5">
            <DetailRow
              icon={<Clock className="size-4 text-[var(--gold)]" />}
              label="Time"
              value={formatTime(response.time)}
            />
            <div className="border-t border-dashed border-white/20" />
            <DetailRow
              icon={<MapPin className="size-4 text-[var(--lilac)]" />}
              label="Place"
              value={place}
            />
          </div>
        </div>

        {/* Perforation + quote */}
        <div className="mx-5 border-t border-dashed border-white/25" />
        <figure className="relative px-6 pt-4 pb-5 text-center">
          <Quote className="mx-auto mb-1.5 size-5 rotate-180 fill-[var(--pink)]/40 text-[var(--pink)]/60" />
          <blockquote className="font-display text-[15px] leading-snug text-foreground/90 italic">
            {quote}
          </blockquote>
        </figure>
      </div>

      {/* Actions */}
      <div
        data-stagger
        className="grid w-full grid-cols-1 gap-2.5 min-[380px]:grid-cols-2"
      >
        <button
          type="button"
          onClick={saveKeepsake}
          disabled={status === "saving"}
          className="flex h-12 items-center justify-center gap-2 rounded-full btn-romance px-4 font-display text-sm font-bold disabled:opacity-70"
        >
          {status === "saved" ? (
            <Check className="size-4" />
          ) : (
            <Download className="size-4" />
          )}
          {status === "saving"
            ? "Saving..."
            : status === "saved"
              ? "Save again"
              : "Save keepsake"}
        </button>
        <button
          type="button"
          onClick={() => downloadCalendarEvent(response, recipientName)}
          disabled={!when}
          className="flex h-12 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-foreground glass-soft transition-all hover:bg-white/12 disabled:opacity-50"
        >
          <CalendarPlus className="size-4 text-[var(--pink-soft)]" />
          Add to calendar
        </button>
      </div>

      <p
        aria-live="polite"
        className="-mt-1 min-h-4 text-xs text-muted-foreground"
      >
        {status === "saved" && "✓ Keepsake image saved to your downloads"}
        {status === "saving" && "Preparing your keepsake..."}
        {status === "error" && "Couldn't save the image. Try the button again."}
      </p>
    </div>
  )
}

function Countdown({ target }: { target: Date }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const diff = target.getTime() - now
  if (diff <= 0) {
    return (
      <p
        data-stagger
        className="rounded-full px-4 py-1.5 text-sm font-medium text-[var(--pink-soft)] glass-soft"
      >
        {diff > -3 * 60 * 60 * 1000
          ? "It's happening right now! ♥"
          : "Hope it was magical ♥"}
      </p>
    )
  }

  const s = Math.floor(diff / 1000)
  const units = [
    { label: "Days", value: Math.floor(s / 86400) },
    { label: "Hours", value: Math.floor((s % 86400) / 3600) },
    { label: "Mins", value: Math.floor((s % 3600) / 60) },
    { label: "Secs", value: s % 60 },
  ]

  return (
    <div data-stagger className="w-full">
      <p className="mb-2 text-[10px] font-semibold tracking-[0.2em] text-[var(--muted-text)]/70 uppercase">
        Counting down to us
      </p>
      <div className="grid grid-cols-4 gap-2">
        {units.map((u) => (
          <div key={u.label} className="rounded-2xl px-1 py-2.5 glass-soft">
            <div className="font-display text-2xl leading-none font-bold text-foreground tabular-nums">
              {String(u.value).padStart(2, "0")}
            </div>
            <div className="mt-1 text-[9px] font-semibold tracking-[0.15em] text-muted-foreground uppercase">
              {u.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.15em] text-muted-foreground uppercase">
        {icon}
        {label}
      </span>
      <span className="truncate font-display text-base font-semibold text-foreground">
        {value}
      </span>
    </div>
  )
}
