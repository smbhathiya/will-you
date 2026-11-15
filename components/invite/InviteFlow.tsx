"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { Heart } from "lucide-react"

import { FindMeScreen } from "@/components/invite/FindMeScreen"
import { AskScreen } from "@/components/invite/AskScreen"
import { DetailsScreen } from "@/components/invite/DetailsScreen"
import { CelebrateScreen } from "@/components/invite/CelebrateScreen"
import { TemplateSelector } from "@/components/invite/TemplateSelector"
import { RomanticBackground } from "@/components/RomanticBackground"
import { submitResponse } from "@/app/actions"
import { INVITE } from "@/lib/invite-config"
import {
  PROPOSAL_TEMPLATES,
  type ProposalKind,
  type ThemeStyle,
} from "@/lib/templates"
import type { ResponseData } from "@/lib/types"

type Screen = "findme" | "ask" | "details" | "celebrate"

export function InviteFlow() {
  const [response, setResponse] = useState<ResponseData | null>(null)
  const [screen, setScreen] = useState<Screen>("findme")
  const [currentProposal, setCurrentProposal] = useState<ProposalKind>("date")
  const [currentTheme, setCurrentTheme] = useState<ThemeStyle>("midnight")
  const [dodgeCount, setDodgeCount] = useState(0)
  const [justSubmitted, setJustSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const screenRef = useRef<HTMLDivElement>(null)

  // Sync active theme to html tag for seamless background & CSS variable updates
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", currentTheme)
  }, [currentTheme])

  useEffect(() => {
    if (!screenRef.current) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    gsap.fromTo(
      screenRef.current,
      { opacity: 0, scale: 0.95, y: 16 },
      { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "power2.out" }
    )
  }, [screen])

  // Stable identity so the intro's canvas effect isn't restarted by re-renders
  const handleFindMeContinue = useCallback(() => setScreen("ask"), [])

  async function handleSubmit(data: ResponseData) {
    setSubmitting(true)
    setErrorMessage(null)
    const enrichedData: ResponseData = {
      ...data,
      templateId: currentProposal,
      themeId: currentTheme,
      dodgeCount,
    }
    try {
      await submitResponse({
        date: enrichedData.date,
        time: enrichedData.time,
        foodChoice: enrichedData.foodChoice,
        dodgeCount: String(dodgeCount),
        templateId: currentProposal,
        themeId: currentTheme,
      })
      setResponse(enrichedData)
      setScreen("celebrate")
      setJustSubmitted(true)
    } catch {
      setErrorMessage(
        "Something went wrong saving your answer. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (screen === "findme") {
    return <FindMeScreen onContinue={handleFindMeContinue} />
  }

  const activeTemplate = PROPOSAL_TEMPLATES[currentProposal]

  return (
    <div
      data-theme={currentTheme}
      className="flex min-h-svh w-full flex-col items-center justify-center"
    >
      <RomanticBackground />

      <main className="relative z-10 my-auto w-full max-w-md pt-4 pb-6">
        {/* Floating Template & Style Switcher */}
        <TemplateSelector
          currentProposal={currentProposal}
          currentTheme={currentTheme}
          onSelectProposal={setCurrentProposal}
          onSelectTheme={setCurrentTheme}
        />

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
                template={activeTemplate}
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
                justSubmitted={justSubmitted}
                template={activeTemplate}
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
    </div>
  )
}
