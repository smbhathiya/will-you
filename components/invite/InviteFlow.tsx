"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"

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
    <div ref={screenRef}>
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
      {screen === "celebrate" && response && <CelebrateScreen response={response} />}
    </div>
  )
}
