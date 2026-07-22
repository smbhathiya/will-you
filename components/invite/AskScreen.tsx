"use client"

import { useCallback, useRef, useState } from "react"
import gsap from "gsap"
import { Heart, XCircle } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"


const STAGES = [
  {
    title: "Will you go on a date with me?",
    subtitle: "No pressure. Okay, maybe a little pressure.",
  },
  {
    title: "Wait, let me ask again.",
    subtitle: "Are you sure about that?",
  },
  {
    title: "Let's try that one more time.",
    subtitle: "I promise it'll be worth it.",
  },
  {
    title: "Okay, but for real this time.",
    subtitle: "The “no” button is getting shy.",
  },
  {
    title: "C'mon, one more chance?",
    subtitle: "It's dodging because it's nervous, not because I am.",
  },
  {
    title: "This is getting embarrassing for that button.",
    subtitle: "It's sweating.",
  },
  {
    title: "The “yes” button is huge now.",
    subtitle: "Can you even miss it?",
  },
  {
    title: "Okay, last one. Just say yes already!",
    subtitle: "The “no” button has officially given up.",
  },
]

const MAX_YES_SCALE = 1.5
const MIN_NO_FONT_PX = 12
const NO_TOUCH_TARGET_PX = 44
const YES_AVOID_MARGIN_PX = 20
const MAX_DODGE_ATTEMPTS = 12

export function AskScreen({
  onYes,
  recipientName,
}: {
  onYes: (dodgeCount: number) => void
  recipientName?: string | null
}) {
  const [dodgeCount, setDodgeCount] = useState(0)
  const areaRef = useRef<HTMLDivElement>(null)
  const noRef = useRef<HTMLButtonElement>(null)
  const yesRef = useRef<HTMLButtonElement>(null)

  const stage = STAGES[Math.min(dodgeCount, STAGES.length - 1)]

  const dodge = useCallback(() => {
    const area = areaRef.current
    const btn = noRef.current
    if (!area || !btn) return

    const currentX = Number(gsap.getProperty(btn, "x")) || 0
    const currentY = Number(gsap.getProperty(btn, "y")) || 0
    const btnRect = btn.getBoundingClientRect()
    const areaRect = area.getBoundingClientRect()

    const naturalLeft = btnRect.left - currentX
    const naturalTop = btnRect.top - currentY

    const maxLeft = Math.max(areaRect.right - btnRect.width, areaRect.left)
    const maxTop = Math.max(areaRect.bottom - btnRect.height, areaRect.top)

    const yesRect = yesRef.current?.getBoundingClientRect()
    function overlapsYes(left: number, top: number) {
      if (!yesRect) return false
      return !(
        left + btnRect.width < yesRect.left - YES_AVOID_MARGIN_PX ||
        left > yesRect.right + YES_AVOID_MARGIN_PX ||
        top + btnRect.height < yesRect.top - YES_AVOID_MARGIN_PX ||
        top > yesRect.bottom + YES_AVOID_MARGIN_PX
      )
    }

    let targetLeft = areaRect.left
    let targetTop = areaRect.top
    for (let attempt = 0; attempt < MAX_DODGE_ATTEMPTS; attempt++) {
      targetLeft = areaRect.left + Math.random() * (maxLeft - areaRect.left)
      targetTop = areaRect.top + Math.random() * (maxTop - areaRect.top)
      if (!overlapsYes(targetLeft, targetTop)) break
    }

    gsap.to(btn, {
      x: targetLeft - naturalLeft,
      y: targetTop - naturalTop,
      duration: 0.6,
      ease: "elastic.out(1, 0.5)",
    })

    if (yesRef.current) {
      const nextScale = Math.min(1 + (dodgeCount + 1) * 0.07, MAX_YES_SCALE)
      gsap.to(yesRef.current, { scale: nextScale, duration: 0.4, ease: "back.out(2)" })
    }

    setDodgeCount((count) => count + 1)
  }, [dodgeCount])

  const handleTouchStart = useCallback(
    (event: React.TouchEvent<HTMLButtonElement>) => {
      event.preventDefault()
      dodge()
    },
    [dodge]
  )

  const noFontSize = Math.max(18 - dodgeCount * 0.8, MIN_NO_FONT_PX)
  const noPaddingX = Math.max(26 - dodgeCount * 1.6, 8)
  const noPaddingY = Math.max(16 - dodgeCount * 1, 4)

  return (
    <div className="flex flex-col items-center gap-8 text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--pink)]/30 bg-[var(--pink)]/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-[var(--pink)] backdrop-blur-md">
        <span>Romantic Proposal</span>
        {dodgeCount > 0 && <span className="opacity-80">• {dodgeCount} dodges</span>}
      </div>


      <div className="space-y-3">
        <h1 className="font-display text-3xl font-semibold text-balance text-foreground text-glow sm:text-4xl">
          {recipientName ? `${recipientName}, ${stage.title.charAt(0).toLowerCase()}${stage.title.slice(1)}` : stage.title}
        </h1>
        <p className="text-balance text-muted-foreground text-sm sm:text-base">{stage.subtitle}</p>
      </div>

      <div
        ref={areaRef}
        className="relative flex min-h-64 w-full max-w-sm items-center justify-center gap-5 sm:min-h-72"
      >
        <button
          ref={yesRef}
          type="button"
          onClick={() => {
            gsap.to(yesRef.current, {
              scale: 1.8,
              opacity: 0.8,
              duration: 0.3,
              ease: "back.in(2)",
              onComplete: () => onYes(dodgeCount),
            })
          }}
          className={cn(
            buttonVariants({ variant: "default" }),
            "font-display h-16 rounded-3xl border-none bg-gradient-to-br from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] px-10 text-xl font-bold text-[var(--bg-deep)] shadow-[0_10px_35px_-5px_var(--pink)] hover:brightness-110 animate-pulse-glow flex items-center gap-2"
          )}
          style={{ willChange: "transform" }}
        >
          <span>Yes</span>
          <Heart className="size-5 fill-[var(--bg-deep)] text-[var(--bg-deep)]" />
        </button>
        <button
          ref={noRef}
          type="button"
          onMouseEnter={dodge}
          onFocus={dodge}
          onTouchStart={handleTouchStart}
          aria-label="No"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "min-h-[44px] min-w-[44px] touch-none border-card-border bg-card/40 text-muted-foreground hover:bg-card/60 backdrop-blur-md flex items-center gap-1.5"
          )}
          style={{
            fontSize: `${noFontSize}px`,
            paddingLeft: `${noPaddingX}px`,
            paddingRight: `${noPaddingX}px`,
            paddingTop: `${noPaddingY}px`,
            paddingBottom: `${noPaddingY}px`,
            minHeight: `${NO_TOUCH_TARGET_PX}px`,
            minWidth: `${NO_TOUCH_TARGET_PX}px`,
            willChange: "transform",
          }}
        >
          <span>No</span>
          <XCircle className="size-3.5 opacity-60" />
        </button>
      </div>
    </div>
  )
}


