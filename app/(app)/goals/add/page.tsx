"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { ChevronLeft } from "lucide-react"

export default function AddGoalPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [target, setTarget] = useState("")
  const [deadline, setDeadline] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { error: err } = await supabase.from("goals").insert({
      user_id: user!.id,
      name,
      target_amount: Number(target),
      current_amount: 0,
      deadline: deadline || null,
    })
    if (err) { setError(err.message); setLoading(false) }
    else { router.push("/goals"); router.refresh() }
  }

  return (
    <div className="min-h-full bg-[#F7F5EF] px-5 pt-6 pb-6 space-y-5">
      <div className="flex items-center gap-2">
        <button onClick={() => router.back()} className="w-9 h-9 rounded-full bg-white border border-[#EFEBE1] flex items-center justify-center text-[#1C2B22]">
          <ChevronLeft size={20} />
        </button>
        <h1 className="font-display text-[26px] text-[#1C2B22]">New goal</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[.06em] text-[#9A9384] mb-2">Goal name</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-[16px] bg-white border border-[#EFEBE1] text-sm text-[#1C2B22] focus:outline-none focus:border-[#1F4D38] placeholder:text-[#B7B0A2]"
            placeholder="New laptop, vacation, emergency fund…"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[.06em] text-[#9A9384] mb-2">Target amount</label>
          <input
            type="number"
            value={target}
            onChange={e => setTarget(e.target.value)}
            required
            min="1"
            className="w-full px-4 py-3.5 rounded-[16px] bg-white border border-[#EFEBE1] font-display text-[24px] text-[#1C2B22] focus:outline-none focus:border-[#1F4D38] placeholder:text-[#C8C2B4]"
            placeholder="50000"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[.06em] text-[#9A9384] mb-2">Deadline (optional)</label>
          <input
            type="date"
            value={deadline}
            onChange={e => setDeadline(e.target.value)}
            className="w-full px-4 py-3 rounded-[16px] bg-white border border-[#EFEBE1] text-sm text-[#1C2B22] focus:outline-none focus:border-[#1F4D38]"
          />
        </div>
        {error && <p className="text-[#B0613A] text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-[18px] font-semibold text-base text-[#F7F5EF] disabled:opacity-50 transition-all active:scale-[.98]"
          style={{ background: "#1F4D38" }}
        >
          {loading ? "Saving…" : "Create goal"}
        </button>
      </form>
    </div>
  )
}
