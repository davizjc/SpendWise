"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { ChevronLeft, PencilLine, CalendarDays } from "lucide-react"
import CategoryIcon from "@/components/shared/CategoryIcon"
import type { Category } from "@/types"

function AddTransactionForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const defaultType = searchParams.get("type") as "income" | "expense" | null

  const [type, setType] = useState<"income" | "expense">(defaultType ?? "expense")
  const [amount, setAmount] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [note, setNote] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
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
        .eq("type", type)
        .order("name")
        .then(({ data }) => {
          const cats = data ?? []
          setCategories(cats)
          if (cats.length > 0) setCategoryId(cats[0].id)
        })
    })
  }, [type])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || Number(amount) <= 0) { setError("Enter an amount"); return }
    setLoading(true)
    setError("")
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { error: err } = await supabase.from("transactions").insert({
      user_id: user!.id,
      type,
      amount: Number(amount),
      category_id: categoryId || null,
      note: note || null,
      date,
    })
    if (err) { setError(err.message); setLoading(false) }
    else { router.push("/dashboard"); router.refresh() }
  }

  const isValid = amount !== "" && Number(amount) > 0
  return (
    <div className="min-h-full bg-[#F7F5EF] flex flex-col">
      {/* Top bar */}
      <div className="px-5 pt-6 pb-2 flex items-center gap-2">
        <button
          onClick={() => router.back()}
          className="w-9 h-9 rounded-full bg-white border border-[#EFEBE1] flex items-center justify-center text-[#1C2B22]"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="font-display text-[26px] text-[#1C2B22]">Add transaction</h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col flex-1">
        {/* Amount + type section */}
        <div className="px-5 pb-4 pt-3 text-center">
          {/* Type pill toggle */}
          <div className="inline-flex rounded-full p-1 mb-5" style={{ background: "#ECE8DE" }}>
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
                {t === "income" ? "Income" : "Expense"}
              </button>
            ))}
          </div>

          {/* Big amount input */}
          <div className="flex items-center justify-center">
            <span className="font-display text-[40px] text-[#C8C2B4] mr-1">฿</span>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="font-display text-[52px] leading-none text-[#1C2B22] text-center bg-transparent outline-none w-full max-w-[220px] placeholder:text-[#C8C2B4]"
              placeholder="0"
              min="0.01"
              step="0.01"
              inputMode="decimal"
            />
          </div>
          {error && <p className="text-[#B0613A] text-xs mt-2">{error}</p>}
        </div>

        {/* Category, note, date */}
        <div className="flex-1 px-5 pt-2 space-y-4">
          {/* Category grid */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[.06em] text-[#9A9384] mb-2">Category</p>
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

          {/* Note */}
          <div className="flex items-center gap-3 px-4 py-3 rounded-[14px] bg-white border border-[#EFEBE1]">
            <PencilLine size={16} color="#9A9384" />
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              className="flex-1 text-sm text-[#1C2B22] bg-transparent outline-none placeholder:text-[#B7B0A2]"
              placeholder="Add a note…"
            />
          </div>

          {/* Date */}
          <div className="flex items-center gap-3 px-4 py-3 rounded-[14px] bg-white border border-[#EFEBE1]">
            <CalendarDays size={16} color="#9A9384" />
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              required
              className="flex-1 text-sm text-[#1C2B22] bg-transparent outline-none"
            />
          </div>
        </div>

        {/* Save button */}
        <div className="px-5 py-4 pb-6">
          <button
            type="submit"
            disabled={loading || !isValid}
            className="w-full py-4 rounded-[18px] font-semibold text-base transition-all active:scale-[.98]"
            style={{
              background: isValid ? "#1F4D38" : "#E2DED3",
              color: isValid ? "#F7F5EF" : "#AEA89B",
            }}
          >
            {loading ? "Saving…" : `Save ${type === "income" ? "income" : "expense"}`}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function AddTransactionPage() {
  return (
    <Suspense>
      <AddTransactionForm />
    </Suspense>
  )
}
