"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { Heart } from "lucide-react"


import { FindMeScreen } from "@/components/invite/FindMeScreen"
import { AskScreen } from "@/components/invite/AskScreen"
import { DetailsScreen } from "@/components/invite/DetailsScreen"
import { CelebrateScreen } from "@/components/invite/CelebrateScreen"
import { ThemeSelector } from "@/components/ThemeSelector"
import { CosmicBackground } from "@/components/CosmicBackground"
import { submitResponse } from "@/app/actions"
import { INVITE, INVITE_STORAGE_ID } from "@/lib/invite-config"
import type { ResponseData } from "@/lib/types"

type Screen = "findme" | "ask" | "details" | "celebrate"

export function InviteFlow() {
  const [response, setResponse] = useState<ResponseData | null>(() => {
    if (typeof window !== "undefined") {
      const localData = localStorage.getItem(`invite-response-${INVITE_STORAGE_ID}`)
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
      if (localStorage.getItem(`invite-findme-seen-${INVITE_STORAGE_ID}`)) return "ask"
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "ask"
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
  }, [screen])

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
        localStorage.setItem(`invite-response-${INVITE_STORAGE_ID}`, JSON.stringify(data))
      }
      setResponse(data)
      setScreen("celebrate")
    } catch {
      setErrorMessage("Something went wrong saving your answer. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }


  if (screen === "findme") {
    return (
      <>
        <ThemeSelector initialThemeId={INVITE.theme} />
        <FindMeScreen onContinue={handleFindMeContinue} />
      </>
    )
  }

  return (
    <>
      <CosmicBackground />
      <ThemeSelector initialThemeId={INVITE.theme} />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-6 px-4 py-10 my-auto">
        <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] shadow-[0_8px_30px_rgba(255,42,109,0.5)] animate-pulse-glow">
          <Heart className="size-5 fill-[var(--cream)] text-[var(--cream)] animate-bounce" />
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
            <DetailsScreen onSubmit={handleSubmit} submitting={submitting} errorMessage={errorMessage} />
          )}
          {screen === "celebrate" && response && (
            <CelebrateScreen response={response} recipientName={INVITE.recipientName} />
          )}
        </div>
      </div>
    </>
  )
}

