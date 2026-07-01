import { formatCurrency } from "@/lib/utils"
import CategoryIcon from "./CategoryIcon"

interface Props {
  name: string
  note?: string | null
  date: string
  amount: number
  type: "income" | "expense"
  currency?: string
  categoryColor?: string
  isLast?: boolean
}

function shortDate(dateStr: string) {
  const today = new Date().toISOString().split("T")[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0]
  if (dateStr === today) return "Today"
  if (dateStr === yesterday) return "Yesterday"
  const d = new Date(dateStr)
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

export default function TransactionRow({ name, note, date, amount, type, currency = "THB", categoryColor, isLast }: Props) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3"
      style={!isLast ? { borderBottom: "1px solid #F2EEE4" } : undefined}
    >
      <CategoryIcon name={name} color={categoryColor} size={40} iconSize={17} />
      <div className="flex-1 min-w-0">
        <p className="text-[14.5px] font-semibold text-[#1C2B22] truncate leading-tight">{name}</p>
        <p className="text-[12px] text-[#9A9384] truncate mt-0.5">
          {note ? note : shortDate(date)}
        </p>
      </div>
      <p
        className="text-[15px] font-bold flex-shrink-0 tabular-nums"
        style={{ color: type === "income" ? "#2E7D5B" : "#1C2B22" }}
      >
        {type === "income" ? "+" : "−"}{formatCurrency(amount, currency)}
      </p>
    </div>
  )
}
