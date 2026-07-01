"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import * as Dialog from "@radix-ui/react-dialog"
import { Delete, PencilLine } from "lucide-react"
import { useAppStore } from "@/lib/store"
import { createClient } from "@/lib/supabase/client"
import CategoryIcon from "./CategoryIcon"
import type { Category } from "@/types"

const NUMPAD = ["1","2","3","4","5","6","7","8","9",".","0","⌫"]

export default function AddTransactionSheet() {
  const open = useAppStore((s) => s.addSheetOpen)
  const setOpen = useAppStore((s) => s.setAddSheetOpen)
  const router = useRouter()

  const [type, setType] = useState<"expense" | "income">("expense")
  const [amount, setAmount] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [note, setNote] = useState("")
  const [categories, setCategories] = useState<Category[]>([])
  const [saving, setSaving] = useState(false)

  const fetchCategories = useCallback(async (t: "expense" | "income") => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from("categories")
      .select("*")
      .or(`is_default.eq.true,user_id.eq.${user.id}`)
      .eq("type", t)
      .order("name")
    const cats = data ?? []
    setCategories(cats)
    if (cats.length > 0) setCategoryId(cats[0].id)
  }, [])

  useEffect(() => {
    if (open) fetchCategories(type)
  }, [open, type, fetchCategories])

  function handleNumpad(key: string) {
    if (key === "⌫") {
      setAmount((a) => a.slice(0, -1))
    } else if (key === ".") {
      if (!amount.includes(".")) setAmount((a) => (a || "0") + ".")
    } else {
      if (amount.length >= 10) return
      setAmount((a) => (a === "0" ? key : a + key))
    }
  }

  async function handleSave() {
    if (!amount || Number(amount) <= 0) return
    setSaving(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setSaving(false); return }
    await supabase.from("transactions").insert({
      user_id: user.id,
      type,
      amount: Number(amount),
      category_id: categoryId || null,
      note: note || null,
      date: new Date().toISOString().split("T")[0],
    })
    setSaving(false)
    setAmount("")
    setNote("")
    setOpen(false)
    router.refresh()
  }

  function handleOpenChange(v: boolean) {
    if (!v) { setAmount(""); setNote("") }
    setOpen(v)
  }

  const isValid = amount !== "" && Number(amount) > 0

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          data-sheet-overlay
          className="fixed inset-0 z-50"
          style={{ background: "rgba(28,43,34,.4)" }}
        />
        <Dialog.Content
          data-sheet-content
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 bg-[#F7F5EF] rounded-t-[28px] pb-8 focus:outline-none"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">Add Transaction</Dialog.Title>

          {/* Drag handle */}
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-[38px] h-[4px] rounded-full bg-[#D8D2C4]" />
          </div>

          <div className="px-5 pt-2 space-y-4">
            {/* Type toggle */}
            <div
              className="flex rounded-full p-1 mx-auto w-fit"
              style={{ background: "#ECE8DE" }}
            >
              {(["expense", "income"] as const).map((t) => (
                <button
                  key={t}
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

            {/* Amount display */}
            <div className="text-center">
              <span
                className="font-display text-[52px] leading-none"
                style={{ color: amount ? "#1C2B22" : "#C8C2B4" }}
              >
                ฿{amount || "0"}
              </span>
            </div>

            {/* Category chips */}
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-5 px-5 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategoryId(cat.id)}
                  className="flex flex-col items-center gap-1 flex-shrink-0 w-16 rounded-xl py-2 transition-all"
                  style={{
                    border: `1.5px solid ${categoryId === cat.id ? "#1F4D38" : "transparent"}`,
                    background: categoryId === cat.id ? "#1F4D381A" : "rgba(255,255,255,.6)",
                  }}
                >
                  <CategoryIcon name={cat.name} color={cat.color} size={32} iconSize={15} className="rounded-[10px]" />
                  <span className="text-[10px] font-medium text-[#1C2B22] text-center leading-tight px-1 truncate w-full">
                    {cat.name.split(" ")[0]}
                  </span>
                </button>
              ))}
            </div>

            {/* Note input */}
            <div
              className="flex items-center gap-3 px-4 py-3 rounded-[14px] bg-white border border-[#EFEBE1]"
            >
              <PencilLine size={16} color="#9A9384" />
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a note…"
                className="flex-1 text-sm text-[#1C2B22] bg-transparent outline-none placeholder:text-[#B7B0A2]"
              />
            </div>

            {/* Numpad */}
            <div className="grid grid-cols-3 gap-2">
              {NUMPAD.map((key) => (
                <button
                  key={key}
                  onClick={() => handleNumpad(key)}
                  className="flex items-center justify-center rounded-[15px] transition-opacity active:opacity-60"
                  style={{
                    height: 52,
                    background: key === "⌫" ? "transparent" : "#fff",
                    fontSize: key === "⌫" ? undefined : 20,
                    fontWeight: 500,
                    color: "#1C2B22",
                    border: key === "⌫" ? "none" : "1px solid #EFEBE1",
                  }}
                >
                  {key === "⌫" ? <Delete size={20} color="#9A9384" /> : key}
                </button>
              ))}
            </div>

            {/* Save button */}
            <button
              onClick={handleSave}
              disabled={!isValid || saving}
              className="w-full py-4 rounded-[18px] font-semibold text-base transition-all active:scale-[.98]"
              style={{
                background: isValid ? "#1F4D38" : "#E2DED3",
                color: isValid ? "#F7F5EF" : "#AEA89B",
              }}
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
