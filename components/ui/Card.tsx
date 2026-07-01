import { cn } from "@/lib/utils"

interface CardProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

export default function Card({ children, className, style }: CardProps) {
  return (
    <div
      className={cn("bg-white rounded-3xl border border-[#EFEBE1] p-4", className)}
      style={{ boxShadow: "0 1px 2px rgba(28,43,34,.04)", ...style }}
    >
      {children}
    </div>
  )
}
