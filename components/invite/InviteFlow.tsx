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
import { submitResponse } from "@/app/invite/[slug]/actions"
import { isValidThemeId } from "@/lib/themes"
import type { Invite, ResponseData } from "@/lib/types"

type Screen = "findme" | "ask" | "details" | "celebrate"

export function InviteFlow({
  invite,
  initialResponse,
  embedded = false,
}: {
  invite: Invite
  initialResponse?: ResponseData | null
  /** True when rendered inside another page's layout (e.g. the homepage live preview) — skips owning the page-level cosmic background/theme selector, which the host page already provides. */
  embedded?: boolean
}) {
  const [response, setResponse] = useState<ResponseData | null>(() => {
    if (initialResponse) return initialResponse
    if (typeof window !== "undefined") {
      const localData = localStorage.getItem(`invite-response-${invite.id}`)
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
    if (invite.id === "demo-id") return "ask"
    if (typeof window !== "undefined") {
      if (localStorage.getItem(`invite-findme-seen-${invite.id}`)) return "ask"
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
      localStorage.setItem(`invite-findme-seen-${invite.id}`, "1")
    }
    setScreen("ask")
  }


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


  const themeId = isValidThemeId(invite.theme) ? invite.theme : undefined

  if (screen === "findme") {
    return (
      <>
        {!embedded && <ThemeSelector initialThemeId={themeId} />}
        <FindMeScreen onContinue={handleFindMeContinue} />
      </>
    )
  }

  return (
    <>
      {!embedded && (
        <>
          <CosmicBackground />
          <ThemeSelector initialThemeId={themeId} />
        </>
      )}

      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-6 px-4 py-10 my-auto">
        <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] shadow-[0_8px_30px_rgba(255,42,109,0.5)] animate-pulse-glow">
          <Heart className="size-5 fill-[var(--cream)] text-[var(--cream)] animate-bounce" />
        </div>

        <div ref={screenRef} className="w-full">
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

