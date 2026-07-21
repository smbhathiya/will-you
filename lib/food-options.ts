export const FOOD_OPTIONS = [
  { value: "burger", label: "Burger", emoji: "🍔" },
  { value: "pizza", label: "Pizza", emoji: "🍕" },
  { value: "sushi", label: "Sushi", emoji: "🍣" },
  { value: "pasta", label: "Pasta", emoji: "🍝" },
  { value: "ice-cream", label: "Ice cream", emoji: "🍦" },
  { value: "surprise", label: "Surprise me", emoji: "🎲" },
] as const

export function getFoodLabel(value: string) {
  return FOOD_OPTIONS.find((option) => option.value === value)?.label ?? value
}
