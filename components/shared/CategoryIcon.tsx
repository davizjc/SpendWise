import { cn } from "@/lib/utils"
import {
  Utensils, ShoppingBasket, Bus, ShoppingBag, Coffee, Receipt,
  House, HeartPulse, Gamepad2, Briefcase, Laptop, CircleDollarSign,
  Plane, BookOpen, Zap, Gift, TrendingUp, type LucideIcon,
} from "lucide-react"

const ICON_MAP: Record<string, LucideIcon> = {
  "food & drinks": Utensils,
  "food": Utensils,
  "grocery": ShoppingBasket,
  "groceries": ShoppingBasket,
  "transport": Bus,
  "transportation": Bus,
  "shopping": ShoppingBag,
  "coffee": Coffee,
  "bills & utilities": Receipt,
  "bills": Receipt,
  "utilities": Receipt,
  "rent": House,
  "housing": House,
  "health": HeartPulse,
  "entertainment": Gamepad2,
  "leisure": Gamepad2,
  "salary": Briefcase,
  "freelance": Laptop,
  "investment": TrendingUp,
  "travel": Plane,
  "education": BookOpen,
  "electric": Zap,
  "gift": Gift,
}

const COLOR_MAP: Record<string, string> = {
  "food & drinks": "#ef4444",
  "food": "#ef4444",
  "grocery": "#22c55e",
  "transport": "#3b82f6",
  "shopping": "#8b5cf6",
  "coffee": "#b45309",
  "bills & utilities": "#84cc16",
  "bills": "#84cc16",
  "housing": "#14b8a6",
  "rent": "#14b8a6",
  "health": "#f43f5e",
  "entertainment": "#f97316",
  "leisure": "#f97316",
  "salary": "#10b981",
  "freelance": "#6366f1",
  "investment": "#f59e0b",
  "travel": "#06b6d4",
  "education": "#0ea5e9",
  "gift": "#ec4899",
}

interface Props {
  name: string
  color?: string
  size?: number
  iconSize?: number
  className?: string
}

export default function CategoryIcon({ name, color, size = 40, iconSize = 18, className }: Props) {
  const key = name.toLowerCase()
  const Icon = ICON_MAP[key] ?? CircleDollarSign
  const chipColor = color ?? COLOR_MAP[key] ?? "#9A9384"

  return (
    <div
      className={cn("flex items-center justify-center flex-shrink-0", className)}
      style={{
        width: size,
        height: size,
        borderRadius: 14,
        backgroundColor: chipColor + "1A",
      }}
    >
      <Icon size={iconSize} color={chipColor} strokeWidth={1.8} />
    </div>
  )
}
