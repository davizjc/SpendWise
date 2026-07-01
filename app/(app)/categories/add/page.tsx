"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { ChevronLeft } from "lucide-react"

const ICONS = ["💰", "🍔", "🚗", "🛍️", "🏠", "💊", "🎮", "📚", "⚡", "✈️", "💼", "💻", "📈", "🎁"]
const COLORS = ["#6366f1", "#ef4444", "#3b82f6", "#8b5cf6", "#14b8a6", "#f43f5e", "#f97316", "#0ea5e9", "#84cc16", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#6b7280"]

export default function AddCategoryPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [type, setType] = useState<"expense" | "income">("expense")
  const [icon, setIcon] = useState(ICONS[0])
  const [color, setColor] = useState(COLORS[0])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setError("Enter a name"); return }
    setLoading(true)
    setError("")
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { error: err } = await supabase.from("categories").insert({
      user_id: user!.id,
      name: name.trim(),
      icon,
      color,
      type,
      is_default: false,
    })
    if (err) { setError(err.message); setLoading(false) }
    else { router.push("/categories"); router.refresh() }
  }

  return (
    <div className="min-h-full bg-[#F7F5EF] px-5 pt-6 pb-6 space-y-5">
      <div className="flex items-center gap-2">
        <button onClick={() => router.back()} className="w-9 h-9 rounded-full bg-white border border-[#EFEBE1] flex items-center justify-center text-[#1C2B22]">
          <ChevronLeft size={20} />
        </button>
        <h1 className="font-display text-[26px] text-[#1C2B22]">New category</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[.06em] text-[#9A9384] mb-2">Name</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-[16px] bg-white border border-[#EFEBE1] text-sm text-[#1C2B22] focus:outline-none focus:border-[#1F4D38] placeholder:text-[#B7B0A2]"
            placeholder="Subscriptions, Pets, Hobbies…"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[.06em] text-[#9A9384] mb-2">Type</label>
          <div className="inline-flex rounded-full p-1" style={{ background: "#ECE8DE" }}>
            {(["expense", "income"] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className="px-6 py-2 rounded-full text-sm font-semibold transition-all duration-150"
                style={{
                  background: type === t ? "#fff" : "transparent",
                  color: type === t ? "#1C2B22" : "#9A9384",
                  boxShadow: type === t ? "0 1px 4px rgba(28,43,34,.1)" : "none",
                }}
              >
                {t === "expense" ? "Expense" : "Income"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[.06em] text-[#9A9384] mb-2">Icon</label>
          <div className="grid grid-cols-7 gap-2">
            {ICONS.map(i => (
              <button
                key={i}
                type="button"
                onClick={() => setIcon(i)}
                className="flex items-center justify-center py-2 rounded-[14px] text-lg transition-all"
                style={{
                  border: `1.5px solid ${icon === i ? "#1F4D38" : "transparent"}`,
                  background: icon === i ? "#1F4D381A" : "#fff",
                }}
              >
                {i}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[.06em] text-[#9A9384] mb-2">Color</label>
          <div className="grid grid-cols-7 gap-2">
            {COLORS.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className="w-full aspect-square rounded-full transition-transform"
                style={{
                  background: c,
                  transform: color === c ? "scale(1.15)" : "scale(1)",
                  boxShadow: color === c ? `0 0 0 2px #F7F5EF, 0 0 0 4px ${c}` : "none",
                }}
                aria-label={c}
              />
            ))}
          </div>
        </div>

        {error && <p className="text-[#B0613A] text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-[18px] font-semibold text-base text-[#F7F5EF] disabled:opacity-50 transition-all active:scale-[.98]"
          style={{ background: "#1F4D38" }}
        >
          {loading ? "Saving…" : "Create category"}
        </button>
      </form>
    </div>
  )
}
