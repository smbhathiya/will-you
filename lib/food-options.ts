import { Pizza, Fish, Utensils, IceCream, Gift, Beef } from "lucide-react"

export const FOOD_OPTIONS = [
  { value: "burger", label: "Burger", icon: Beef },
  { value: "pizza", label: "Pizza", icon: Pizza },
  { value: "sushi", label: "Sushi", icon: Fish },
  { value: "pasta", label: "Pasta", icon: Utensils },
  { value: "ice-cream", label: "Ice cream", icon: IceCream },
  { value: "surprise", label: "Surprise me", icon: Gift },
] as const

export function getFoodLabel(value: string) {
  return FOOD_OPTIONS.find((option) => option.value === value)?.label ?? value
}
