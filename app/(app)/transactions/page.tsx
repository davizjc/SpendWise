import { createClient } from "@/lib/supabase/server"
import { formatCurrency, getMonthRange } from "@/lib/utils"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Receipt } from "lucide-react"
import Card from "@/components/ui/Card"
import SectionHeading from "@/components/shared/SectionHeading"
import TransactionRow from "@/components/shared/TransactionRow"

function groupByDate(txs: any[]) {
  const groups: Record<string, any[]> = {}
  const today = new Date().toISOString().split("T")[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0]

  for (const tx of txs) {
    let label = tx.date
    if (tx.date === today) label = "Today"
    else if (tx.date === yesterday) label = "Yesterday"
    else {
      const d = new Date(tx.date)
      label = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
    }
    if (!groups[label]) groups[label] = []
    groups[label].push(tx)
  }
  return groups
}

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; month?: string }>
}) {
  const sp = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const profileRes = await supabase.from("profiles").select("currency").eq("id", user!.id).single()
  const currency = profileRes.data?.currency ?? "THB"

  // Resolve month
  const now = new Date()
  const currentMonth = sp.month ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  const [year, mon] = currentMonth.split("-").map(Number)
  const { start: startOfMonth, end: endOfMonth } = getMonthRange(currentMonth)

  // Prev / next month for navigation
  const prevDate = new Date(year, mon - 2, 1)
  const nextDate = new Date(year, mon, 1)
  const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`
  const nextMonth = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, "0")}`
  const monthShort = new Date(year, mon - 1, 1).toLocaleDateString("en-US", { month: "short" })

  const activeFilter = sp.type ?? "all"

  let query = supabase
    .from("transactions")
    .select("*, category:categories(name, icon, color)")
    .eq("user_id", user!.id)
    .gte("date", startOfMonth)
    .lte("date", endOfMonth)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })

  if (activeFilter !== "all") query = query.eq("type", activeFilter)

  const { data: transactions } = await query
  const txs = transactions ?? []

  const income = txs.filter(t => t.type === "income").reduce((s, t) => s + Number(t.amount), 0)
  const expense = txs.filter(t => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0)
  const net = income - expense

  const groups = groupByDate(txs)

  return (
    <div className="min-h-full bg-[#F7F5EF] px-5 pt-6 pb-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="font-display text-[30px] text-[#1C2B22] leading-tight">Transactions</h1>
        <div className="flex items-center gap-1 bg-white border border-[#EFEBE1] rounded-full px-1.5 py-1" style={{ boxShadow: "0 1px 2px rgba(28,43,34,.04)" }}>
          <Link
            href={`/transactions?month=${prevMonth}${activeFilter !== "all" ? `&type=${activeFilter}` : ""}`}
            className="w-7 h-7 flex items-center justify-center rounded-full text-[#9A9384] active:bg-[#F2EEE4]"
          >
            <ChevronLeft size={18} />
          </Link>
          <span className="text-[13px] font-bold text-[#1C2B22] w-9 text-center">{monthShort}</span>
          <Link
            href={`/transactions?month=${nextMonth}${activeFilter !== "all" ? `&type=${activeFilter}` : ""}`}
            className="w-7 h-7 flex items-center justify-center rounded-full text-[#9A9384] active:bg-[#F2EEE4]"
          >
            <ChevronRight size={18} />
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="py-3 px-3 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[.05em] text-[#9A9384]">In</p>
          <p className="text-[15px] font-bold text-[#2E7D5B] mt-0.5 tabular-nums">{formatCurrency(income, currency)}</p>
        </Card>
        <Card className="py-3 px-3 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[.05em] text-[#9A9384]">Out</p>
          <p className="text-[15px] font-bold text-[#B0613A] mt-0.5 tabular-nums">{formatCurrency(expense, currency)}</p>
        </Card>
        <Card className="py-3 px-3 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[.05em] text-[#9A9384]">Net</p>
          <p className="text-[15px] font-bold mt-0.5 tabular-nums" style={{ color: net >= 0 ? "#1F4D38" : "#B0613A" }}>{formatCurrency(net, currency)}</p>
        </Card>
      </div>

      {/* Filter chips */}
      <div className="flex gap-2">
        {[
          { key: "all", label: "All" },
          { key: "expense", label: "Expense" },
          { key: "income", label: "Income" },
        ].map(f => {
          const active = activeFilter === f.key
          return (
            <Link
              key={f.key}
              href={`/transactions?month=${currentMonth}&type=${f.key}`}
              className="px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors"
              style={{
                background: active ? "#1F4D38" : "#fff",
                color: active ? "#F7F5EF" : "#9A9384",
                border: active ? "none" : "1px solid #EFEBE1",
              }}
            >
              {f.label}
            </Link>
          )
        })}
      </div>

      {/* Grouped list */}
      {txs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Receipt size={40} color="#D8D2C4" strokeWidth={1.5} />
          <p className="text-[#9A9384] text-sm mt-3">No transactions here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groups).map(([label, items]) => (
            <div key={label}>
              <SectionHeading className="mb-2 px-1">{label}</SectionHeading>
              <Card className="p-0 overflow-hidden">
                {items.map((tx: any, i: number) => (
                  <TransactionRow
                    key={tx.id}
                    name={tx.category?.name ?? "Uncategorized"}
                    note={tx.note}
                    date={tx.date}
                    amount={Number(tx.amount)}
                    type={tx.type}
                    currency={currency}
                    categoryColor={tx.category?.color}
                    isLast={i === items.length - 1}
                  />
                ))}
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
