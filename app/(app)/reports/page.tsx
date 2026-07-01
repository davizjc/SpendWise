import { createClient } from "@/lib/supabase/server"
import { formatCurrency, getCurrentMonth, getMonthRange } from "@/lib/utils"
import { TrendingUp, TrendingDown } from "lucide-react"
import Card from "@/components/ui/Card"
import CategoryIcon from "@/components/shared/CategoryIcon"
import ProgressBar from "@/components/shared/ProgressBar"
import SectionHeading from "@/components/shared/SectionHeading"
import ReportsChart from "./ReportsChart"

export default async function ReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const profileRes = await supabase.from("profiles").select("currency").eq("id", user!.id).single()
  const currency = profileRes.data?.currency ?? "THB"

  // Last 6 months summary
  const months: { month: string; label: string; income: number; expense: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setDate(1) // avoid month-skip when today's day exceeds the target month's length
    d.setMonth(d.getMonth() - i)
    const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    const { start, end } = getMonthRange(m)
    const { data: txs } = await supabase
      .from("transactions")
      .select("type, amount")
      .eq("user_id", user!.id)
      .gte("date", start)
      .lte("date", end)
    const income = (txs ?? []).filter(t => t.type === "income").reduce((s, t) => s + Number(t.amount), 0)
    const expense = (txs ?? []).filter(t => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0)
    months.push({ month: m, label: d.toLocaleDateString("en-US", { month: "short" }), income, expense })
  }

  const thisMonth = months[months.length - 1]
  const lastMonth = months[months.length - 2]
  const thisSavings = thisMonth.income - thisMonth.expense
  const lastSavings = lastMonth ? lastMonth.income - lastMonth.expense : 0
  const savingsDelta = thisSavings - lastSavings
  const up = savingsDelta >= 0
  const avgSavings = months.reduce((s, m) => s + (m.income - m.expense), 0) / months.length

  // Category breakdown — current month expenses
  const month = getCurrentMonth()
  const { start: startOfMonth, end: endOfMonth } = getMonthRange(month)
  const monthName = new Date(`${startOfMonth}T00:00:00`).toLocaleDateString("en-US", { month: "long" })

  const { data: catTxs } = await supabase
    .from("transactions")
    .select("amount, category:categories(name, color)")
    .eq("user_id", user!.id)
    .eq("type", "expense")
    .gte("date", startOfMonth)
    .lte("date", endOfMonth)

  const catMap: Record<string, { name: string; color: string; total: number }> = {}
  for (const tx of catTxs ?? []) {
    const cat = (tx as any).category
    if (!cat) continue
    if (!catMap[cat.name]) catMap[cat.name] = { name: cat.name, color: cat.color, total: 0 }
    catMap[cat.name].total += Number(tx.amount)
  }
  const breakdown = Object.values(catMap).sort((a, b) => b.total - a.total)
  const breakdownTotal = breakdown.reduce((s, c) => s + c.total, 0)
  const topCat = breakdown[0]

  return (
    <div className="min-h-full bg-[#F7F5EF] px-5 pt-6 pb-6 space-y-4">
      {/* Header */}
      <div>
        <h1 className="font-display text-[30px] text-[#1C2B22] leading-tight">Reports</h1>
        <p className="text-[13px] text-[#9A9384] font-medium mt-0.5">Last 6 months</p>
      </div>

      {/* Plain-language summary */}
      <div
        className="rounded-[28px] p-5"
        style={{
          background: "linear-gradient(160deg,#23583F,#1A4330)",
          boxShadow: "0 20px 40px -22px rgba(31,77,56,.55)",
        }}
      >
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "rgba(127,209,168,.2)" }}>
            {up ? <TrendingUp size={15} color="#7FD1A8" strokeWidth={2.5} /> : <TrendingDown size={15} color="#E9B08A" strokeWidth={2.5} />}
          </div>
          <p className="text-[12.5px] font-semibold uppercase tracking-[.06em]" style={{ color: "rgba(247,245,239,.7)" }}>
            {monthName} summary
          </p>
        </div>
        <p className="text-[15px] leading-relaxed" style={{ color: "#F7F5EF" }}>
          You {thisSavings >= 0 ? "saved" : "overspent"}{" "}
          <span className="font-bold">{formatCurrency(Math.abs(thisSavings), currency)}</span> this month
          {lastMonth ? (
            <> — {formatCurrency(Math.abs(savingsDelta), currency)} {up ? "more" : "less"} than last month.</>
          ) : "."}
          {topCat && <> Most spending went to <span className="font-bold">{topCat.name}</span>.</>}
        </p>
      </div>

      {/* 6-month bar chart */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-2">
          <SectionHeading>Income vs spending</SectionHeading>
          <p className="text-[11.5px] text-[#9A9384]">Avg saved {formatCurrency(avgSavings, currency)}</p>
        </div>
        <ReportsChart data={months.map(m => ({ label: m.label, income: m.income, expense: m.expense }))} />
        <div className="flex items-center gap-4 mt-2 justify-center">
          <span className="flex items-center gap-1.5 text-[11.5px] text-[#9A9384]">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#7FBF98" }} /> Income
          </span>
          <span className="flex items-center gap-1.5 text-[11.5px] text-[#9A9384]">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#C98A5E" }} /> Spending
          </span>
        </div>
      </Card>

      {/* Category breakdown */}
      {breakdown.length > 0 && (
        <div>
          <SectionHeading className="mb-3 px-1">Where it went · {monthName}</SectionHeading>
          <Card className="p-4 space-y-4">
            {breakdown.map((c) => {
              const pct = breakdownTotal > 0 ? (c.total / breakdownTotal) * 100 : 0
              return (
                <div key={c.name}>
                  <div className="flex items-center gap-3 mb-1.5">
                    <CategoryIcon name={c.name} color={c.color} size={32} iconSize={15} />
                    <p className="flex-1 text-[14px] font-semibold text-[#1C2B22] truncate">{c.name}</p>
                    <p className="text-[13px] font-bold text-[#1C2B22] tabular-nums">{formatCurrency(c.total, currency)}</p>
                    <p className="text-[11.5px] text-[#9A9384] w-9 text-right">{pct.toFixed(0)}%</p>
                  </div>
                  <div className="ml-11">
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(28,43,34,.08)" }}>
                      <div className="h-full rounded-full bar-grow" style={{ width: `${pct}%`, background: c.color }} />
                    </div>
                  </div>
                </div>
              )
            })}
          </Card>
        </div>
      )}
    </div>
  )
}
