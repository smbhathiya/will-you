import { Coffee, Pizza, Wine, Sparkles, Gift, IceCream } from "lucide-react"

export interface FoodOption {
  value: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  description: string
}

export const FOOD_OPTIONS = [
  {
    value: "candlelight",
    label: "Candlelight Dinner",
    icon: Wine,
    description: "Fine dining, soft candlelight & exquisite cuisine",
  },
  {
    value: "cozy-cafe",
    label: "Cozy Cafe & Bakery",
    icon: Coffee,
    description: "Artisan coffee, warm pastries & intimate talks",
  },
  {
    value: "pizza-movies",
    label: "Pizza & Movie Night",
    icon: Pizza,
    description: "Gourmet woodfired pizza, snacks & cozy movies",
  },
  {
    value: "stargazing",
    label: "Rooftop Stargazing",
    icon: Sparkles,
    description: "Stunning night skyline, cocktails & stargazing",
  },
  {
    value: "sweet-dessert",
    label: "Sweet Treat & Gelato",
    icon: IceCream,
    description: "Belgian waffles, decadent chocolates & artisan gelato",
  },
  {
    value: "surprise",
    label: "Surprise Adventure",
    icon: Gift,
    description: "A mysterious curated date revealed upon arrival!",
  },
] as const

const LEGACY_LABELS: Record<string, string> = {
  "pizza-hut": "Pizza Hut",
  dominos: "Domino's Pizza",
  barista: "Barista Coffee",
  "small-cafe": "Small Romantic Cafe",
  candlelight: "Candlelight Dinner",
  "cozy-cafe": "Cozy Cafe & Bakery",
  "pizza-movies": "Pizza & Movie Night",
  stargazing: "Rooftop Stargazing",
  "sweet-dessert": "Sweet Treat & Gelato",
  surprise: "Surprise Adventure",
}

export function getFoodLabel(value: string): string {
  if (LEGACY_LABELS[value]) return LEGACY_LABELS[value]
  const found = FOOD_OPTIONS.find((option) => option.value === value)
  return found?.label ?? value
}
