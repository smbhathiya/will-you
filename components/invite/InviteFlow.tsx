"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import gsap from "gsap"
import { Heart } from "lucide-react"

import { FindMeScreen } from "@/components/invite/FindMeScreen"
import { AskScreen } from "@/components/invite/AskScreen"
import { DetailsScreen } from "@/components/invite/DetailsScreen"
import { CelebrateScreen } from "@/components/invite/CelebrateScreen"
import { RomanticBackground } from "@/components/RomanticBackground"
import { submitResponse } from "@/app/actions"
import { INVITE, INVITE_STORAGE_ID } from "@/lib/invite-config"
import { downloadKeepsake } from "@/lib/keepsake"
import type { ResponseData } from "@/lib/types"

type Screen = "findme" | "ask" | "details" | "celebrate"

const noopSubscribe = () => () => {}

/**
 * The starting screen depends on localStorage (already answered? intro seen?), which the
 * server can't read. Render nothing on the server and during hydration, then the real
 * screen right after, so server and client HTML always match.
 */
function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  )
}

export function InviteFlow() {
  const hydrated = useHydrated()
  const [response, setResponse] = useState<ResponseData | null>(() => {
    if (typeof window !== "undefined") {
      const localData = localStorage.getItem(
        `invite-response-${INVITE_STORAGE_ID}`
      )
      if (localData) {
        try {
          return JSON.parse(localData)
        } catch {
          return null
        }
      }
    }
    return null
  })

  const [screen, setScreen] = useState<Screen>(() => {
    if (response) return "celebrate"
    if (typeof window !== "undefined") {
      if (localStorage.getItem(`invite-findme-seen-${INVITE_STORAGE_ID}`))
        return "ask"
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        return "ask"
    }
    return "findme"
  })
  const [dodgeCount, setDodgeCount] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const screenRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!screenRef.current) return
    gsap.fromTo(
      screenRef.current,
      { opacity: 0, scale: 0.95, y: 16 },
      { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "power2.out" }
    )
  }, [screen, hydrated])

  function handleFindMeContinue() {
    if (typeof window !== "undefined") {
      localStorage.setItem(`invite-findme-seen-${INVITE_STORAGE_ID}`, "1")
    }
    setScreen("ask")
  }

  async function handleSubmit(data: ResponseData) {
    setSubmitting(true)
    setErrorMessage(null)
    try {
      await submitResponse({
        date: data.date,
        time: data.time,
        foodChoice: data.foodChoice,
        dodgeCount: String(dodgeCount),
      })
      if (typeof window !== "undefined") {
        localStorage.setItem(
          `invite-response-${INVITE_STORAGE_ID}`,
          JSON.stringify(data)
        )
      }
      setResponse(data)
      setScreen("celebrate")
      // Auto-save a keepsake image; the celebrate screen also has a button for re-downloading
      downloadKeepsake(data, INVITE.recipientName).catch((err) =>
        console.error("Keepsake download failed", err)
      )
    } catch {
      setErrorMessage(
        "Something went wrong saving your answer. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (!hydrated) return null

  if (screen === "findme") {
    return <FindMeScreen onContinue={handleFindMeContinue} />
  }

  return (
    <>
      <RomanticBackground />

      <main className="relative z-10 my-auto w-full max-w-md pt-8 pb-6">
        {/* Frosted glass card */}
        <div className="relative rounded-[36px] px-5 pt-12 pb-8 glass sm:px-8 sm:pb-10">
          {/* Glossy top-edge highlight */}
          <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />

          {/* Floating heart badge */}
          <div className="animate-pulse-glow absolute -top-8 left-1/2 flex size-16 -translate-x-1/2 items-center justify-center rounded-full border border-white/30 bg-gradient-to-br from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] shadow-[0_10px_35px_-5px_var(--pink),inset_0_2px_0_rgba(255,255,255,0.5)]">
            <Heart className="size-7 fill-white text-white drop-shadow" />
          </div>

          <div ref={screenRef} className="w-full">
            {screen === "ask" && (
              <AskScreen
                recipientName={INVITE.recipientName}
                onYes={(count) => {
                  setDodgeCount(count)
                  setScreen("details")
                }}
              />
            )}
            {screen === "details" && (
              <DetailsScreen
                onSubmit={handleSubmit}
                submitting={submitting}
                errorMessage={errorMessage}
              />
            )}
            {screen === "celebrate" && response && (
              <CelebrateScreen
                response={response}
                recipientName={INVITE.recipientName}
              />
            )}
          </div>
        </div>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] tracking-[0.25em] text-[var(--muted-text)]/70 uppercase">
          made with{" "}
          <Heart className="size-3 fill-[var(--pink)] text-[var(--pink)]" />{" "}
          just for you
        </p>
      </main>
    </>
  )
}
