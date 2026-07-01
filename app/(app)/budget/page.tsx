import { createClient } from "@/lib/supabase/server"
import { formatCurrency, getCurrentMonth, getMonthRange } from "@/lib/utils"
import Link from "next/link"
import { ChartPie } from "lucide-react"
import Card from "@/components/ui/Card"
import CategoryIcon from "@/components/shared/CategoryIcon"
import ProgressBar from "@/components/shared/ProgressBar"
import SectionHeading from "@/components/shared/SectionHeading"

export default async function BudgetPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const month = getCurrentMonth()

  const [profileRes, budgetsRes] = await Promise.all([
    supabase.from("profiles").select("currency").eq("id", user!.id).single(),
    supabase
      .from("budgets")
      .select("*, category:categories(name, icon, color)")
      .eq("user_id", user!.id)
      .eq("month", month),
  ])

  const currency = profileRes.data?.currency ?? "THB"
  const budgets = budgetsRes.data ?? []

  const { start: startOfMonth, end: endOfMonth } = getMonthRange(month)
  const d = new Date(`${startOfMonth}T00:00:00`)

  const { data: txs } = await supabase
    .from("transactions")
    .select("category_id, amount")
    .eq("user_id", user!.id)
    .eq("type", "expense")
    .gte("date", startOfMonth)
    .lte("date", endOfMonth)

  const spendMap: Record<string, number> = {}
  for (const tx of txs ?? []) {
    if (tx.category_id) spendMap[tx.category_id] = (spendMap[tx.category_id] ?? 0) + Number(tx.amount)
  }

  const totalBudget = budgets.reduce((s, b) => s + Number(b.limit_amount), 0)
  const totalSpent = budgets.reduce((s, b) => s + (spendMap[b.category_id] ?? 0), 0)
  const overallPct = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0
  const remaining = totalBudget - totalSpent

  const monthLabel = new Date(d.getFullYear(), d.getMonth(), 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })

  return (
    <div className="min-h-full bg-[#F7F5EF] px-5 pt-6 pb-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-[30px] text-[#1C2B22] leading-tight">Budget</h1>
          <p className="text-[13px] text-[#9A9384] font-medium mt-0.5">{monthLabel}</p>
        </div>
        <Link
          href="/budget/add"
          className="px-4 py-2 text-[13px] font-semibold rounded-full text-[#F7F5EF] active:scale-[.97] transition-transform"
          style={{ background: "#1F4D38" }}
        >
          Set
        </Link>
      </div>

      {/* Hero card */}
      {budgets.length > 0 && (
        <div
          className="rounded-[28px] p-5"
          style={{
            background: "linear-gradient(160deg,#23583F,#1A4330)",
            boxShadow: "0 20px 40px -22px rgba(31,77,56,.55)",
          }}
        >
          <p className="text-[12.5px] font-semibold uppercase tracking-[.06em]" style={{ color: "rgba(247,245,239,.7)" }}>
            Total spent
          </p>
          <p className="font-display text-[44px] leading-none mt-1" style={{ color: "#F7F5EF" }}>
            {formatCurrency(totalSpent, currency)}
          </p>
          <p className="text-[12.5px] mt-1" style={{ color: "rgba(247,245,239,.6)" }}>
            of {formatCurrency(totalBudget, currency)} budget
          </p>

          <div className="mt-4">
            <div className="h-[7px] rounded-full overflow-hidden" style={{ background: "rgba(247,245,239,.16)" }}>
              <div
                className="h-full rounded-full bar-grow"
                style={{ width: `${overallPct}%`, background: overallPct > 90 ? "#E9B08A" : "#E9C46A" }}
              />
            </div>
            <p className="text-[11.5px] mt-1.5" style={{ color: "rgba(247,245,239,.6)" }}>
              {remaining >= 0
                ? `${formatCurrency(remaining, currency)} remaining`
                : `${formatCurrency(Math.abs(remaining), currency)} over budget`}
            </p>
          </div>
        </div>
      )}

      {/* Empty state */}
      {budgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <ChartPie size={40} color="#D8D2C4" strokeWidth={1.5} />
          <p className="text-[#9A9384] text-sm mt-3 mb-3">No budgets set for {monthLabel}</p>
          <Link href="/budget/add" className="text-[#1F4D38] text-sm font-semibold">
            Set your first budget →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <SectionHeading className="px-1">By category</SectionHeading>
          {budgets.map((b: any) => {
            const spent = spendMap[b.category_id] ?? 0
            const limit = Number(b.limit_amount)
            const pct = Math.min((spent / limit) * 100, 100)
            const over = spent > limit
            const warning = !over && pct >= 80
            const barColor = over ? "clay" : warning ? "amber" : "green"
            const label = over
              ? `${formatCurrency(spent - limit, currency)} over`
              : `${(100 - pct).toFixed(0)}% left`

            return (
              <Card key={b.id} className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <CategoryIcon name={b.category?.name ?? "Category"} color={b.category?.color} size={40} iconSize={17} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[14.5px] font-semibold text-[#1C2B22] truncate">{b.category?.name ?? "Category"}</p>
                    <p className="text-[12px] text-[#9A9384] mt-0.5 tabular-nums">
                      {formatCurrency(spent, currency)} of {formatCurrency(limit, currency)}
                    </p>
                  </div>
                  <p className="text-[12px] font-bold flex-shrink-0" style={{ color: over ? "#B0613A" : "#9A9384" }}>
                    {label}
                  </p>
                </div>
                <ProgressBar value={pct} color={barColor} height={7} />
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
