"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { Heart } from "lucide-react"

import { AskScreen } from "@/components/invite/AskScreen"
import { DetailsScreen } from "@/components/invite/DetailsScreen"
import { CelebrateScreen } from "@/components/invite/CelebrateScreen"
import { submitResponse } from "@/app/invite/[slug]/actions"
import type { Invite, ResponseData } from "@/lib/types"

type Screen = "ask" | "details" | "celebrate"

export function InviteFlow({ invite }: { invite: Invite }) {
  const [screen, setScreen] = useState<Screen>("ask")
  const [dodgeCount, setDodgeCount] = useState(0)
  const [response, setResponse] = useState<ResponseData | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const screenRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!screenRef.current) return
    gsap.fromTo(
      screenRef.current,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
    )
  }, [screen])

  async function handleSubmit(data: ResponseData) {
    setSubmitting(true)
    setErrorMessage(null)
    try {
      await submitResponse({
        inviteId: invite.id,
        date: data.date,
        time: data.time,
        foodChoice: data.foodChoice,
        dodgeCount: String(dodgeCount),
      })
      setResponse(data)
      setScreen("celebrate")
    } catch {
      setErrorMessage("Something went wrong saving your answer. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative w-full max-w-md">
      <div className="absolute -top-6 left-1/2 z-10 flex size-12 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pink)] to-[var(--pink-soft)] shadow-[0_8px_24px_-4px_var(--pink)]">
        <Heart className="size-5 fill-[var(--cream)] text-[var(--cream)]" />
      </div>
      <div
        ref={screenRef}
        className="w-full rounded-[32px] border border-card-border bg-card/70 px-5 py-8 shadow-2xl shadow-black/40 backdrop-blur-sm sm:px-10 sm:py-10"
      >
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
  )
}
