import { createClient } from "@/lib/supabase/server"
import { formatCurrency } from "@/lib/utils"
import Link from "next/link"
import { Target, Check, PiggyBank } from "lucide-react"
import Card from "@/components/ui/Card"
import ProgressBar from "@/components/shared/ProgressBar"
import AddFundsButton from "./AddFundsButton"

export default async function GoalsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [profileRes, goalsRes] = await Promise.all([
    supabase.from("profiles").select("currency").eq("id", user!.id).single(),
    supabase.from("goals").select("*").eq("user_id", user!.id).order("created_at", { ascending: false }),
  ])

  const currency = profileRes.data?.currency ?? "THB"
  const goals = goalsRes.data ?? []

  const totalSaved = goals.reduce((s, g) => s + Number(g.current_amount), 0)
  const totalTarget = goals.reduce((s, g) => s + Number(g.target_amount), 0)
  const totalPct = totalTarget > 0 ? Math.min((totalSaved / totalTarget) * 100, 100) : 0

  return (
    <div className="min-h-full bg-[#F7F5EF] px-5 pt-6 pb-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="font-display text-[30px] text-[#1C2B22] leading-tight">Goals</h1>
        <Link
          href="/goals/add"
          className="px-4 py-2 text-[13px] font-semibold rounded-full text-[#F7F5EF] active:scale-[.97] transition-transform"
          style={{ background: "#1F4D38" }}
        >
          New
        </Link>
      </div>

      {goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Target size={40} color="#D8D2C4" strokeWidth={1.5} />
          <p className="text-[#9A9384] text-sm mt-3 mb-3">No savings goals yet</p>
          <Link href="/goals/add" className="text-[#1F4D38] text-sm font-semibold">Create your first goal →</Link>
        </div>
      ) : (
        <>
          {/* Summary card */}
          <Card className="p-5">
            <div className="flex items-end justify-between mb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[.06em] text-[#9A9384]">Total saved</p>
                <p className="font-display text-[32px] leading-none text-[#1C2B22] mt-1 tabular-nums">{formatCurrency(totalSaved, currency)}</p>
              </div>
              <p className="text-[12.5px] text-[#9A9384] mb-1">of {formatCurrency(totalTarget, currency)}</p>
            </div>
            <ProgressBar value={totalPct} color="green" height={7} />
            <p className="text-[11.5px] text-[#9A9384] mt-1.5">{totalPct.toFixed(0)}% of all goals</p>
          </Card>

          {/* Goal cards */}
          <div className="space-y-3">
            {goals.map((g: any) => {
              const saved = Number(g.current_amount)
              const target = Number(g.target_amount)
              const pct = Math.min((saved / target) * 100, 100)
              const done = saved >= target
              return (
                <Card key={g.id} className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-11 h-11 rounded-[14px] flex items-center justify-center flex-shrink-0"
                      style={{ background: done ? "#E8EFE9" : "#1F4D381A" }}
                    >
                      <PiggyBank size={20} color={done ? "#2E7D5B" : "#1F4D38"} strokeWidth={1.8} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[15px] font-semibold text-[#1C2B22] truncate">{g.name}</p>
                      {g.deadline && <p className="text-[12px] text-[#9A9384] mt-0.5">Due {g.deadline}</p>}
                    </div>
                    {done && (
                      <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full flex-shrink-0" style={{ background: "#E8EFE9", color: "#2E7D5B" }}>
                        <Check size={12} strokeWidth={3} /> Done
                      </span>
                    )}
                  </div>
                  <ProgressBar value={pct} color={done ? "green" : "gold"} height={7} />
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-[12.5px] font-semibold text-[#1C2B22] tabular-nums">{formatCurrency(saved, currency)}</p>
                    <p className="text-[12px] text-[#9A9384] tabular-nums">{formatCurrency(target, currency)}</p>
                  </div>
                  {!done && <AddFundsButton goalId={g.id} currentAmount={saved} />}
                </Card>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
