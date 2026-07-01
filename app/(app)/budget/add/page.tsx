"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { getCurrentMonth } from "@/lib/utils"
import { ChevronLeft } from "lucide-react"
import CategoryIcon from "@/components/shared/CategoryIcon"
import type { Category } from "@/types"

export default function AddBudgetPage() {
  const router = useRouter()
  const [categoryId, setCategoryId] = useState("")
  const [limit, setLimit] = useState("")
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      supabase
        .from("categories")
        .select("*")
        .or(`is_default.eq.true,user_id.eq.${user!.id}`)
        .eq("type", "expense")
        .order("name")
        .then(({ data }) => {
          const cats = data ?? []
          setCategories(cats)
          if (cats.length > 0) setCategoryId(cats[0].id)
        })
    })
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!limit || Number(limit) <= 0) { setError("Limit must be > 0"); return }
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { error: err } = await supabase.from("budgets").upsert({
      user_id: user!.id,
      category_id: categoryId,
      month: getCurrentMonth(),
      limit_amount: Number(limit),
    }, { onConflict: "user_id,category_id,month" })
    if (err) { setError(err.message); setLoading(false) }
    else { router.push("/budget"); router.refresh() }
  }

  return (
    <div className="min-h-full bg-[#F7F5EF] px-5 pt-6 pb-6 space-y-5">
      <div className="flex items-center gap-2">
        <button onClick={() => router.back()} className="w-9 h-9 rounded-full bg-white border border-[#EFEBE1] flex items-center justify-center text-[#1C2B22]">
          <ChevronLeft size={20} />
        </button>
        <h1 className="font-display text-[26px] text-[#1C2B22]">Set budget</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[.06em] text-[#9A9384] mb-2">Category</label>
          <div className="grid grid-cols-4 gap-2">
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryId(cat.id)}
                className="flex flex-col items-center gap-1.5 py-2.5 rounded-[16px] transition-all"
                style={{
                  border: `1.5px solid ${categoryId === cat.id ? "#1F4D38" : "transparent"}`,
                  background: categoryId === cat.id ? "#1F4D381A" : "#fff",
                }}
              >
                <CategoryIcon name={cat.name} color={cat.color} size={32} iconSize={15} />
                <span className="text-[10px] font-medium text-[#1C2B22] text-center leading-tight px-1 truncate w-full">{cat.name.split(" ")[0]}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[.06em] text-[#9A9384] mb-2">Monthly limit</label>
          <input
            type="number"
            value={limit}
            onChange={e => setLimit(e.target.value)}
            required
            min="1"
            className="w-full px-4 py-3.5 rounded-[16px] bg-white border border-[#EFEBE1] font-display text-[24px] text-[#1C2B22] focus:outline-none focus:border-[#1F4D38] placeholder:text-[#C8C2B4]"
            placeholder="5000"
          />
        </div>
        {error && <p className="text-[#B0613A] text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-[18px] font-semibold text-base text-[#F7F5EF] disabled:opacity-50 transition-all active:scale-[.98]"
          style={{ background: "#1F4D38" }}
        >
          {loading ? "Saving…" : "Save budget"}
        </button>
      </form>
    </div>
  )
}
