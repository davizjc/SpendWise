import { createClient } from "@/lib/supabase/server"
import { formatCurrency } from "@/lib/utils"
import Link from "next/link"
import { Plus, Users, ReceiptText } from "lucide-react"
import Card from "@/components/ui/Card"
import SectionHeading from "@/components/shared/SectionHeading"

function initials(name?: string | null, email?: string | null) {
  return ((name ?? email ?? "?").trim()[0] ?? "?").toUpperCase()
}

export default async function SocialPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const profileRes = await supabase.from("profiles").select("currency").eq("id", user!.id).single()
  const currency = profileRes.data?.currency ?? "THB"

  // Accepted friends (with profile)
  const { data: friendRows } = await supabase
    .from("friends")
    .select("status, friend:profiles!friends_friend_id_fkey(id, full_name, email)")
    .eq("user_id", user!.id)
    .eq("status", "accepted")

  // Expenses I created
  const { data: myExpenses } = await supabase
    .from("split_expenses")
    .select("*")
    .eq("created_by", user!.id)
    .order("created_at", { ascending: false })

  const myExpenseIds = (myExpenses ?? []).map(e => e.id)

  // My own shares on expenses (to compute what I owe), with the expense
  const { data: myShares } = await supabase
    .from("split_shares")
    .select("*, expense:split_expenses(id, title, total_amount, created_by, created_at)")
    .eq("user_id", user!.id)

  // Others' shares on expenses I created (to compute what I'm owed)
  let owedShares: any[] = []
  if (myExpenseIds.length > 0) {
    const { data } = await supabase
      .from("split_shares")
      .select("amount, paid, user_id, expense_id")
      .in("expense_id", myExpenseIds)
      .neq("user_id", user!.id)
    owedShares = data ?? []
  }

  const youOwe = (myShares ?? [])
    .filter(s => s.expense && s.expense.created_by !== user!.id && !s.paid)
    .reduce((sum, s) => sum + Number(s.amount), 0)

  const youAreOwed = owedShares
    .filter(s => !s.paid)
    .reduce((sum, s) => sum + Number(s.amount), 0)

  // Active splits = expenses I'm part of (created by me OR I have a share)
  const splitMap: Record<string, any> = {}
  for (const e of myExpenses ?? []) splitMap[e.id] = e
  for (const s of myShares ?? []) if (s.expense) splitMap[s.expense.id] = s.expense
  const activeSplits = Object.values(splitMap).sort(
    (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  const friends = friendRows ?? []

  return (
    <div className="min-h-full bg-[#F7F5EF] px-5 pt-6 pb-6 space-y-4">
      {/* Header */}
      <div>
        <h1 className="font-display text-[30px] text-[#1C2B22] leading-tight">Split</h1>
        <p className="text-[13px] text-[#9A9384] font-medium mt-0.5">Shared expenses</p>
      </div>

      {/* Balance cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4" style={{ background: "#E8EFE9", borderColor: "#D4E5D8" }}>
          <p className="text-[11px] font-semibold uppercase tracking-[.05em] text-[#2E7D5B]">You&apos;re owed</p>
          <p className="text-[20px] font-bold text-[#2E7D5B] mt-1 tabular-nums">{formatCurrency(youAreOwed, currency)}</p>
        </Card>
        <Card className="p-4" style={{ background: "#FAF0EB", borderColor: "#F0DDD2" }}>
          <p className="text-[11px] font-semibold uppercase tracking-[.05em] text-[#B0613A]">You owe</p>
          <p className="text-[20px] font-bold text-[#B0613A] mt-1 tabular-nums">{formatCurrency(youOwe, currency)}</p>
        </Card>
      </div>

      {/* New split */}
      <Link
        href="/social/new"
        className="w-full py-3.5 rounded-[16px] font-semibold text-[15px] text-[#F7F5EF] flex items-center justify-center gap-2 active:scale-[.98] transition-transform"
        style={{ background: "#1F4D38" }}
      >
        <Plus size={18} strokeWidth={2.2} /> New split
      </Link>

      {/* Friends */}
      <div>
        <SectionHeading className="mb-2 px-1">Friends</SectionHeading>
        {friends.length === 0 ? (
          <Card className="flex items-center gap-3 py-4">
            <Users size={20} color="#9A9384" strokeWidth={1.8} />
            <p className="text-[13px] text-[#9A9384]">No friends added yet</p>
          </Card>
        ) : (
          <Card className="p-0 overflow-hidden">
            {friends.map((f: any, i: number) => (
              <div
                key={f.friend?.id ?? i}
                className="flex items-center gap-3 px-4 py-3"
                style={i < friends.length - 1 ? { borderBottom: "1px solid #F2EEE4" } : undefined}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
                  style={{ background: "linear-gradient(155deg,#23583F,#1A4330)" }}
                >
                  {initials(f.friend?.full_name, f.friend?.email)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14.5px] font-semibold text-[#1C2B22] truncate">{f.friend?.full_name ?? f.friend?.email ?? "Friend"}</p>
                  <p className="text-[12px] text-[#9A9384]">Settled</p>
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>

      {/* Active splits */}
      <div>
        <SectionHeading className="mb-2 px-1">Active splits</SectionHeading>
        {activeSplits.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <ReceiptText size={36} color="#D8D2C4" strokeWidth={1.5} />
            <p className="text-[#9A9384] text-sm mt-3">No active splits</p>
          </div>
        ) : (
          <Card className="p-0 overflow-hidden">
            {activeSplits.map((s: any, i: number) => (
              <div
                key={s.id}
                className="flex items-center gap-3 px-4 py-3"
                style={i < activeSplits.length - 1 ? { borderBottom: "1px solid #F2EEE4" } : undefined}
              >
                <div className="w-10 h-10 rounded-[14px] flex items-center justify-center flex-shrink-0" style={{ background: "#1F4D381A" }}>
                  <ReceiptText size={18} color="#1F4D38" strokeWidth={1.8} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14.5px] font-semibold text-[#1C2B22] truncate">{s.title}</p>
                  <p className="text-[12px] text-[#9A9384]">
                    {new Date(s.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </p>
                </div>
                <p className="text-[15px] font-bold text-[#1C2B22] tabular-nums flex-shrink-0">{formatCurrency(Number(s.total_amount), s.currency ?? currency)}</p>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  )
}
