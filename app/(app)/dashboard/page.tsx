import { createClient } from "@/lib/supabase/server"
import { formatCurrency, getCurrentMonth, getMonthRange } from "@/lib/utils"
import Link from "next/link"
import { ArrowUp, ArrowDown, BarChart2, Users, Settings } from "lucide-react"
import SectionHeading from "@/components/shared/SectionHeading"
import CategoryIcon from "@/components/shared/CategoryIcon"
import TransactionRow from "@/components/shared/TransactionRow"
import Card from "@/components/ui/Card"

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const month = getCurrentMonth()
  const { start: startOfMonth, end: endOfMonth } = getMonthRange(month)

  const monthLabel = new Date(`${startOfMonth}T00:00:00`).toLocaleDateString("en-US", { month: "long" })

  const [profileRes, txRes, recentRes, categoryTxRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user!.id).single(),
    supabase.from("transactions").select("type, amount").eq("user_id", user!.id).gte("date", startOfMonth).lte("date", endOfMonth),
    supabase.from("transactions").select("*, category:categories(name, icon, color)").eq("user_id", user!.id).order("date", { ascending: false }).order("created_at", { ascending: false }).limit(6),
    supabase.from("transactions").select("amount, category:categories(name, color)").eq("user_id", user!.id).eq("type", "expense").gte("date", startOfMonth).lte("date", endOfMonth),
  ])

  const profile = profileRes.data
  const currency = profile?.currency ?? "THB"
  const firstName = profile?.full_name?.split(" ")[0] ?? "there"

  const allTx = txRes.data ?? []
  const income = allTx.filter(t => t.type === "income").reduce((s, t) => s + Number(t.amount), 0)
  const expense = allTx.filter(t => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0)
  const balance = income - expense
  const spendRatio = income > 0 ? Math.min((expense / income) * 100, 100) : 0

  // Top spending category
  const catSpend: Record<string, { name: string; color: string; total: number }> = {}
  for (const tx of categoryTxRes.data ?? []) {
    const cat = (tx as any).category
    if (!cat) continue
    const key = cat.name
    if (!catSpend[key]) catSpend[key] = { name: cat.name, color: cat.color, total: 0 }
    catSpend[key].total += Number(tx.amount)
  }
  const topCategory = Object.values(catSpend).sort((a, b) => b.total - a.total)[0] ?? null

  const recent = recentRes.data ?? []

  const now = new Date()
  const hour = now.getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"

  const initials = (profile?.full_name ?? user?.email ?? "?")[0].toUpperCase()

  return (
    <div className="min-h-full bg-[#F7F5EF] px-5 pt-6 pb-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[13px] font-semibold text-[#9A9384]">{greeting}</p>
          <h1 className="font-display text-[32px] font-normal text-[#1C2B22] leading-tight">{firstName}</h1>
        </div>
        <Link href="/settings">
          <div
            className="flex items-center justify-center font-semibold text-white text-base"
            style={{
              width: 42,
              height: 42,
              borderRadius: 16,
              background: "linear-gradient(155deg,#23583F,#1A4330)",
              border: "1px solid #EFEBE1",
            }}
          >
            {initials}
          </div>
        </Link>
      </div>

      {/* Hero balance card */}
      <div
        className="rounded-[28px] p-5"
        style={{
          background: "linear-gradient(160deg,#23583F,#1A4330)",
          boxShadow: "0 20px 40px -22px rgba(31,77,56,.55)",
        }}
      >
        <p className="text-[12.5px] font-semibold uppercase tracking-[.06em]" style={{ color: "rgba(247,245,239,.7)" }}>
          Balance · {monthLabel}
        </p>
        <p className="font-display text-[52px] leading-none mt-1" style={{ color: "#F7F5EF", letterSpacing: "-.01em" }}>
          {formatCurrency(balance, currency)}
        </p>

        <div className="mt-4">
          <div className="h-[7px] rounded-full overflow-hidden" style={{ background: "rgba(247,245,239,.16)" }}>
            <div
              className="h-full rounded-full bar-grow"
              style={{ width: `${spendRatio}%`, background: "#E9C46A" }}
            />
          </div>
          <p className="text-[11.5px] mt-1.5" style={{ color: "rgba(247,245,239,.6)" }}>
            {spendRatio.toFixed(0)}% of income spent this month
          </p>
        </div>

        <div className="flex gap-3 mt-4">
          <div
            className="flex items-center gap-2 rounded-[14px] px-3 py-2"
            style={{ background: "rgba(46,125,91,.25)" }}
          >
            <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: "rgba(127,209,168,.25)" }}>
              <ArrowUp size={13} color="#7FD1A8" strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-[10px] font-medium" style={{ color: "rgba(247,245,239,.6)" }}>Income</p>
              <p className="text-[13px] font-bold text-[#7FD1A8]">{formatCurrency(income, currency)}</p>
            </div>
          </div>
          <div
            className="flex items-center gap-2 rounded-[14px] px-3 py-2"
            style={{ background: "rgba(176,97,58,.22)" }}
          >
            <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: "rgba(233,176,138,.2)" }}>
              <ArrowDown size={13} color="#E9B08A" strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-[10px] font-medium" style={{ color: "rgba(247,245,239,.6)" }}>Spent</p>
              <p className="text-[13px] font-bold text-[#E9B08A]">{formatCurrency(expense, currency)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { href: "/reports", label: "Reports", Icon: BarChart2 },
          { href: "/social", label: "Split", Icon: Users },
          { href: "/settings", label: "Settings", Icon: Settings },
        ].map(({ href, label, Icon }) => (
          <Link key={href} href={href}>
            <Card className="flex flex-col items-center gap-2 py-3 px-2 text-center">
              <Icon size={20} color="#1F4D38" strokeWidth={1.8} />
              <span className="text-[12px] font-semibold text-[#1C2B22]">{label}</span>
            </Card>
          </Link>
        ))}
      </div>

      {/* Insight card */}
      {topCategory && (
        <div
          className="rounded-[24px] p-4 border"
          style={{ background: "#FBF7EE", borderColor: "#F0E7D4" }}
        >
          <SectionHeading className="mb-2">Top spending</SectionHeading>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CategoryIcon name={topCategory.name} color={topCategory.color} size={42} iconSize={18} />
              <p className="text-[15px] font-semibold text-[#1C2B22]">{topCategory.name}</p>
            </div>
            <p className="text-[15px] font-bold text-[#B0613A]">{formatCurrency(topCategory.total, currency)}</p>
          </div>
        </div>
      )}

      {/* Recent activity */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <SectionHeading>Recent activity</SectionHeading>
          <Link href="/transactions" className="text-[12px] font-semibold text-[#1F4D38]">See all</Link>
        </div>

        {recent.length === 0 ? (
          <Card className="text-center py-10">
            <p className="text-[#B7B0A2] text-sm">No transactions yet</p>
          </Card>
        ) : (
          <Card className="p-0 overflow-hidden">
            {recent.map((tx: any, i: number) => (
              <TransactionRow
                key={tx.id}
                name={tx.category?.name ?? "Uncategorized"}
                note={tx.note}
                date={tx.date}
                amount={Number(tx.amount)}
                type={tx.type}
                currency={currency}
                categoryColor={tx.category?.color}
                isLast={i === recent.length - 1}
              />
            ))}
          </Card>
        )}
      </div>
    </div>
  )
}
