import { Pizza, Coffee, Store, Gift } from "lucide-react"

export const FOOD_OPTIONS = [
  { value: "pizza-hut", label: "Pizza Hut", icon: Pizza },
  { value: "dominos", label: "Domino's", icon: Pizza },
  { value: "barista", label: "Barista", icon: Coffee },
  { value: "small-cafe", label: "Small Cafe", icon: Store },
  { value: "surprise", label: "Surprise me", icon: Gift },
] as const

export function getFoodLabel(value: string) {
  return FOOD_OPTIONS.find((option) => option.value === value)?.label ?? value
}
