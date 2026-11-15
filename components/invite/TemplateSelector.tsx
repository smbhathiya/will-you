"use client"

import { useState } from "react"
import { Palette, Sparkles, ChevronDown, Check } from "lucide-react"
import {
  PROPOSAL_TEMPLATES,
  THEME_STYLES,
  type ProposalKind,
  type ThemeStyle,
} from "@/lib/templates"
import { cn } from "@/lib/utils"

interface TemplateSelectorProps {
  currentProposal: ProposalKind
  currentTheme: ThemeStyle
  onSelectProposal: (proposal: ProposalKind) => void
  onSelectTheme: (theme: ThemeStyle) => void
}

export function TemplateSelector({
  currentProposal,
  currentTheme,
  onSelectProposal,
  onSelectTheme,
}: TemplateSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<"styles" | "types">("styles")

  const selectedTemplate = PROPOSAL_TEMPLATES[currentProposal]
  const selectedThemeConfig = THEME_STYLES[currentTheme]

  return (
    <div className="relative z-50 mb-4 flex flex-col items-center">
      {/* Trigger Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-foreground glass-soft transition-all hover:bg-white/15 hover:shadow-lg focus:outline-none"
        aria-label="Customize template and theme"
      >
        <span
          className="size-2.5 rounded-full shadow-sm"
          style={{ backgroundColor: selectedThemeConfig.primaryColor }}
        />
        <span className="font-semibold text-[var(--gold)]">
          {selectedThemeConfig.name}
        </span>
        <span className="text-white/40">•</span>
        <span className="text-muted-foreground">{selectedTemplate.name}</span>
        <ChevronDown
          className={cn(
            "size-3.5 text-muted-foreground transition-transform duration-200",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {/* Popover Card */}
      {isOpen && (
        <div className="absolute top-10 w-[92vw] max-w-sm animate-in rounded-3xl p-4 shadow-2xl glass-strong backdrop-blur-2xl zoom-in-95 fade-in">
          {/* Header Tabs */}
          <div className="flex rounded-xl bg-black/20 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("styles")}
              className={cn(
                "flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all",
                activeTab === "styles"
                  ? "bg-white/20 text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Palette className="mr-1.5 inline size-3.5" />
              Theme Styles
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("types")}
              className={cn(
                "flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all",
                activeTab === "types"
                  ? "bg-white/20 text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Sparkles className="mr-1.5 inline size-3.5" />
              Proposal Types
            </button>
          </div>

          {/* Theme Styles List */}
          {activeTab === "styles" && (
            <div className="mt-3 flex flex-col gap-1.5">
              {(Object.keys(THEME_STYLES) as ThemeStyle[]).map((key) => {
                const theme = THEME_STYLES[key]
                const isSelected = currentTheme === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      onSelectTheme(key)
                      setIsOpen(false)
                    }}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-all",
                      isSelected
                        ? "border border-white/30 bg-white/15 text-foreground shadow-inner"
                        : "text-muted-foreground hover:bg-white/10"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="size-3.5 rounded-full shadow-sm ring-2 ring-white/40"
                        style={{ backgroundColor: theme.primaryColor }}
                      />
                      <div>
                        <div className="font-semibold text-foreground">
                          {theme.name}
                        </div>
                        <div className="text-[10px] text-muted-foreground/80">
                          {theme.description}
                        </div>
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="size-4 text-[var(--gold)]" />
                    )}
                  </button>
                )
              })}
            </div>
          )}

          {/* Proposal Types List */}
          {activeTab === "types" && (
            <div className="mt-3 flex flex-col gap-1.5">
              {(Object.keys(PROPOSAL_TEMPLATES) as ProposalKind[]).map(
                (key) => {
                  const template = PROPOSAL_TEMPLATES[key]
                  const isSelected = currentProposal === key
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        onSelectProposal(key)
                        setIsOpen(false)
                      }}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-all",
                        isSelected
                          ? "border border-white/30 bg-white/15 text-foreground shadow-inner"
                          : "text-muted-foreground hover:bg-white/10"
                      )}
                    >
                      <div>
                        <div className="font-semibold text-foreground">
                          {template.name}
                        </div>
                        <div className="text-[10px] text-muted-foreground/80">
                          &quot;{template.defaultTitle}&quot;
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="size-4 text-[var(--gold)]" />
                      )}
                    </button>
                  )
                }
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
