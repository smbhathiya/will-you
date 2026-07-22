"use client"

import { useState } from "react"
import Link from "next/link"
import { Heart, Sparkles, Copy, Check, ArrowRight, Utensils, ShieldAlert, Download } from "lucide-react"

import { Background3DCanvas } from "@/components/3d/Background3DCanvas"
import { FloatingPetals } from "@/components/animations/FloatingPetals"
import { ThemeSelector } from "@/components/ThemeSelector"
import { createInviteAction } from "@/app/actions"
import { InviteFlow } from "@/components/invite/InviteFlow"

const DEFAULT_QUESTIONS = [
  "Will you go on a date with me? 🌹",
  "Will you be my Valentine? 💖",
  "Will you come to prom with me? ✨",
  "Will you let me buy you dinner? 🍕",
]

export default function Home() {
  const [recipientName, setRecipientName] = useState("Sweetheart")
  const [question, setQuestion] = useState(DEFAULT_QUESTIONS[0])
  const [customQuestion, setCustomQuestion] = useState("")
  const [createdUrl, setCreatedUrl] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [copied, setCopied] = useState(false)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setIsCreating(true)
    try {
      const finalQuestion = customQuestion.trim() || question
      const res = await createInviteAction({
        recipientName: recipientName.trim(),
        question: finalQuestion,
      })
      if (res.success && res.slug) {
        const fullUrl = `${window.location.origin}/invite/${res.slug}`
        setCreatedUrl(fullUrl)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setIsCreating(false)
    }
  }

  function handleCopy() {
    if (!createdUrl) return
    navigator.clipboard.writeText(createdUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 3000)
  }

  // Demo invite object for real-time live preview
  const demoInvite = {
    id: "demo-id",
    slug: "demo",
    recipientName: recipientName || "Someone Special",
    question: customQuestion.trim() || question,
    status: "pending" as const,
    createdAt: new Date(),
  }

  return (
    <main className="relative min-h-svh w-full flex flex-col items-center justify-between p-4 sm:p-8 md:p-12 overflow-x-hidden">
      <Background3DCanvas />
      <FloatingPetals />
      <ThemeSelector />

      {/* Navigation Header */}
      <header className="relative z-10 w-full max-w-6xl flex items-center justify-between py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--pink)] to-[var(--gold)] shadow-[0_0_20px_var(--pink)]">
            <Heart className="size-5 fill-[var(--bg-deep)] text-[var(--bg-deep)]" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-foreground text-glow">
            Will You...
          </span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="#create-builder"
            className="hidden sm:inline-flex items-center gap-2 rounded-full border border-card-border bg-card/60 px-4 py-2 text-xs font-semibold text-foreground backdrop-blur-md hover:bg-card/80 transition-all"
          >
            Create Invite
            <ArrowRight className="size-3.5" />
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 w-full max-w-6xl my-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 flex flex-col gap-6 text-left">
  

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.1] text-glow">
            Ask them out with a <span className="text-[var(--pink)]">playful, romantic</span> experience.
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground max-w-xl">
            Create a custom interactive date proposal with an evasive &quot;No&quot; button that dodges, 3D floating hearts, date/food planner, and a downloadable PDF date pass!
          </p>

          {/* Builder Form Card */}
          <div id="create-builder" className="card-romantic rounded-3xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-semibold text-foreground flex items-center gap-2">
              <Heart className="size-5 text-[var(--pink)] fill-[var(--pink)]" />
              Customize Your Invitation
            </h2>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Recipient Name
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="e.g. Sophia, Alex, Babe"
                  className="w-full h-12 rounded-2xl border border-border bg-input/40 px-4 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-[var(--pink)] focus:ring-2 focus:ring-[var(--pink)]/30"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Choose Question
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
                  {DEFAULT_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        setQuestion(q)
                        setCustomQuestion("")
                      }}
                      className={`px-3 py-2 rounded-xl text-xs text-left transition-all border ${
                        question === q && !customQuestion
                          ? "border-[var(--pink)] bg-[var(--pink)]/20 text-foreground font-medium"
                          : "border-border bg-input/20 text-muted-foreground hover:bg-input/40"
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  placeholder="Or type a custom question..."
                  className="w-full h-10 rounded-xl border border-border bg-input/30 px-3 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-[var(--pink)]"
                />
              </div>

              <button
                type="submit"
                disabled={isCreating}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-[var(--pink)] via-[var(--pink-soft)] to-[var(--gold)] font-display text-base font-bold text-[var(--bg-deep)] shadow-[0_10px_30px_rgba(255,42,109,0.4)] hover:brightness-110 active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Sparkles className="size-5" />
                {isCreating ? "Generating Link..." : "Create & Get Share Link"}
              </button>
            </form>

            {createdUrl && (
              <div className="mt-4 p-4 rounded-2xl bg-input/40 border border-[var(--pink)]/40 space-y-2 animate-in fade-in slide-in-from-bottom-2">
                <p className="text-xs font-semibold text-[var(--pink)] flex items-center gap-1.5">
                  <Check className="size-4" />
                  Your Romantic Invitation is Ready!
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={createdUrl}
                    className="w-full h-10 rounded-xl bg-background/80 border border-border px-3 text-xs font-mono text-foreground outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="h-10 px-4 rounded-xl bg-[var(--pink)] text-[var(--bg-deep)] font-medium text-xs flex items-center gap-1.5 hover:brightness-110 shrink-0"
                  >
                    {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                    {copied ? "Copied!" : "Copy"}
                  </button>
                </div>
                <div className="pt-1 flex justify-end">
                  <Link
                    href={createdUrl}
                    target="_blank"
                    className="text-xs text-[var(--gold)] hover:underline flex items-center gap-1 font-medium"
                  >
                    Open invite page live <ArrowRight className="size-3" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live Interactive Preview Card */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center relative">
          <div className="w-full max-w-md">
            <div className="mb-3 text-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--pink)] bg-[var(--pink)]/10 px-3 py-1 rounded-full border border-[var(--pink)]/20">
                <Sparkles className="size-3" /> Live Demo Preview
              </span>
            </div>
            <InviteFlow invite={demoInvite} />
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="relative z-10 w-full max-w-6xl my-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <FeatureCard
          icon={<ShieldAlert className="size-6 text-[var(--pink)]" />}
          title="Playful Evasive 'No' Button"
          description="The 'No' button playfully flees and dodges the cursor using GSAP spring physics while the 'Yes' button grows bigger and more enticing!"
        />
        <FeatureCard
          icon={<Utensils className="size-6 text-[var(--gold)]" />}
          title="Date & Food Planner"
          description="Once they say Yes, an interactive date picker unlocks where they choose their ideal date, time, and favorite food cuisine."
        />
        <FeatureCard
          icon={<Download className="size-6 text-[var(--pink-soft)]" />}
          title="Downloadable Date Ticket"
          description="Generates an elegant, printable PDF date ticket summary that both of you can save as a keepsake memory."
        />
      </section>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-6xl py-6 border-t border-card-border flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
        <p>Made with 💖 for unforgettable date proposals.</p>
        <p className="font-mono">Theme switchable • 3D R3F Graphics</p>
      </footer>
    </main>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="card-romantic rounded-3xl p-6 flex flex-col gap-3 text-left hover:scale-[1.02] transition-transform">
      <div className="size-12 rounded-2xl bg-input/40 border border-card-border flex items-center justify-center">
        {icon}
      </div>
      <h3 className="font-display text-lg font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  )
}
