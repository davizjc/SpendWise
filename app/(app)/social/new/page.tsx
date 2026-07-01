"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import Card from "@/components/ui/Card"
import SectionHeading from "@/components/shared/SectionHeading"

interface FriendOpt {
  id: string
  name: string
}

export default function NewSplitPage() {
  const router = useRouter()
  const [title, setTitle] = useState("")
  const [total, setTotal] = useState("")
  const [friends, setFriends] = useState<FriendOpt[]>([])
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    (async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from("friends")
        .select("friend:profiles!friends_friend_id_fkey(id, full_name, email)")
        .eq("user_id", user.id)
        .eq("status", "accepted")
      const opts = (data ?? [])
        .map((r: any) => r.friend)
        .filter(Boolean)
        .map((f: any) => ({ id: f.id, name: f.full_name ?? f.email ?? "Friend" }))
      setFriends(opts)
    })()
  }, [])

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const amount = Number(total)
  const isValid = title.trim() !== "" && amount > 0
  // Split equally between me + selected friends
  const participants = selected.size + 1
  const perHead = amount > 0 ? amount / participants : 0

  async function handleSave() {
    if (!isValid) return
    setSaving(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setSaving(false); return }

    const { data: expense, error } = await supabase
      .from("split_expenses")
      .insert({ created_by: user.id, title: title.trim(), total_amount: amount, currency: "THB" })
      .select()
      .single()

    if (error || !expense) { setSaving(false); return }

    const shares = [
      { expense_id: expense.id, user_id: user.id, amount: perHead, paid: true },
      ...[...selected].map((fid) => ({ expense_id: expense.id, user_id: fid, amount: perHead, paid: false })),
    ]
    await supabase.from("split_shares").insert(shares)

    setSaving(false)
    router.push("/social")
    router.refresh()
  }

  return (
    <div className="min-h-full bg-[#F7F5EF] px-5 pt-6 pb-6 space-y-4">
      <div className="flex items-center gap-2">
        <Link href="/social" className="w-9 h-9 rounded-full bg-white border border-[#EFEBE1] flex items-center justify-center text-[#1C2B22]">
          <ChevronLeft size={20} />
        </Link>
        <h1 className="font-display text-[26px] text-[#1C2B22]">New split</h1>
      </div>

      <Card className="p-4 space-y-3">
        <div>
          <label className="block text-[13px] font-semibold text-[#1C2B22] mb-1.5">What for?</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Dinner, rent, trip…"
            className="w-full px-3.5 py-2.5 rounded-[14px] bg-white border border-[#EFEBE1] text-sm text-[#1C2B22] outline-none focus:border-[#1F4D38] placeholder:text-[#B7B0A2]"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#1C2B22] mb-1.5">Total amount</label>
          <input
            type="number"
            inputMode="decimal"
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            placeholder="0"
            className="w-full px-3.5 py-2.5 rounded-[14px] bg-white border border-[#EFEBE1] text-sm text-[#1C2B22] outline-none focus:border-[#1F4D38] placeholder:text-[#B7B0A2]"
          />
        </div>
      </Card>

      <div>
        <SectionHeading className="mb-2 px-1">Split with</SectionHeading>
        {friends.length === 0 ? (
          <Card className="py-4 text-center">
            <p className="text-[13px] text-[#9A9384]">No friends to split with yet</p>
          </Card>
        ) : (
          <Card className="p-0 overflow-hidden">
            {friends.map((f, i) => {
              const on = selected.has(f.id)
              return (
                <button
                  key={f.id}
                  onClick={() => toggle(f.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left"
                  style={i < friends.length - 1 ? { borderBottom: "1px solid #F2EEE4" } : undefined}
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
                    style={{ background: "linear-gradient(155deg,#23583F,#1A4330)" }}
                  >
                    {f.name[0]?.toUpperCase()}
                  </div>
                  <span className="flex-1 text-[14.5px] font-semibold text-[#1C2B22] truncate">{f.name}</span>
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: on ? "#1F4D38" : "transparent", border: on ? "none" : "1.5px solid #D8D2C4" }}
                  >
                    {on && <span className="text-white text-[11px]">✓</span>}
                  </span>
                </button>
              )
            })}
          </Card>
        )}
      </div>

      {amount > 0 && (
        <p className="text-center text-[13px] text-[#9A9384]">
          {participants} {participants === 1 ? "person" : "people"} · {new Intl.NumberFormat("en-US", { style: "currency", currency: "THB", maximumFractionDigits: 0 }).format(perHead)} each
        </p>
      )}

      <button
        onClick={handleSave}
        disabled={!isValid || saving}
        className="w-full py-4 rounded-[18px] font-semibold text-base transition-all active:scale-[.98]"
        style={{ background: isValid ? "#1F4D38" : "#E2DED3", color: isValid ? "#F7F5EF" : "#AEA89B" }}
      >
        {saving ? "Saving…" : "Create split"}
      </button>
    </div>
  )
}
