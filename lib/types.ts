import type { ProposalKind, ThemeStyle } from "./templates"

export type ResponseData = {
  date: string
  time: string
  foodChoice: string
  templateId?: ProposalKind
  themeId?: ThemeStyle
  dodgeCount?: number
}
