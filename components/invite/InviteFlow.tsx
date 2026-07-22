"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { Heart, Sparkles } from "lucide-react"

import { AskScreen } from "@/components/invite/AskScreen"
import { DetailsScreen } from "@/components/invite/DetailsScreen"
import { CelebrateScreen } from "@/components/invite/CelebrateScreen"
import { ThemeSelector } from "@/components/ThemeSelector"
import { Background3DCanvas } from "@/components/3d/Background3DCanvas"
import { FloatingPetals } from "@/components/animations/FloatingPetals"
import { submitResponse } from "@/app/invite/[slug]/actions"
import type { Invite, ResponseData } from "@/lib/types"

type Screen = "ask" | "details" | "celebrate"

export function InviteFlow({
  invite,
  initialResponse,
}: {
  invite: Invite
  initialResponse?: ResponseData | null
}) {
  const [screen, setScreen] = useState<Screen>(initialResponse ? "celebrate" : "ask")
  const [dodgeCount, setDodgeCount] = useState(0)
  const [response, setResponse] = useState<ResponseData | null>(initialResponse ?? null)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const screenRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!response && typeof window !== "undefined") {
      const localData = localStorage.getItem(`invite-response-${invite.id}`)
      if (localData) {
        try {
          const parsed = JSON.parse(localData)
          setResponse(parsed)
          setScreen("celebrate")
        } catch {
          // Ignore invalid JSON
        }
      }
    }
  }, [invite.id, response])

  useEffect(() => {
    if (!screenRef.current) return
    gsap.fromTo(
      screenRef.current,
      { opacity: 0, scale: 0.95, y: 16 },
      { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "power2.out" }
    )
  }, [screen])

  async function handleSubmit(data: ResponseData) {
    setSubmitting(true)
    setErrorMessage(null)
    try {
      if (invite.id !== "demo-id") {
        await submitResponse({
          inviteId: invite.id,
          date: data.date,
          time: data.time,
          foodChoice: data.foodChoice,
          dodgeCount: String(dodgeCount),
        })
      }
      if (typeof window !== "undefined") {
        localStorage.setItem(`invite-response-${invite.id}`, JSON.stringify(data))
      }
      setResponse(data)
      setScreen("celebrate")
    } catch {
      setErrorMessage("Something went wrong saving your answer. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }


  return (
    <>
      <Background3DCanvas />
      <FloatingPetals />
      <ThemeSelector />

      <div className="relative z-10 w-full max-w-md my-auto">
        <div className="absolute -top-7 left-1/2 z-20 flex size-14 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] shadow-[0_8px_30px_rgba(255,42,109,0.5)] animate-pulse-glow">
          <Heart className="size-6 fill-[var(--cream)] text-[var(--cream)] animate-bounce" />
        </div>

        <div
          ref={screenRef}
          className="card-romantic w-full rounded-[36px] px-6 py-10 shadow-2xl sm:px-10 sm:py-12 relative overflow-hidden"
        >
          <div className="absolute -top-24 -right-24 size-48 rounded-full bg-[var(--pink)]/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 size-48 rounded-full bg-[var(--gold)]/15 blur-3xl pointer-events-none" />

          {screen === "ask" && (
            <AskScreen
              recipientName={invite.recipientName}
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
            <CelebrateScreen response={response} recipientName={invite.recipientName} />
          )}
        </div>
      </div>
    </>
  )
}

