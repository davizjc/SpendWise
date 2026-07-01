import { cn } from "@/lib/utils"

export default function SectionHeading({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("text-[11px] font-bold uppercase tracking-[.06em] text-[#9A9384]", className)}>
      {children}
    </p>
  )
}
