"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface Props {
  goalId: string
  currentAmount: number
}

export default function AddFundsButton({ goalId, currentAmount }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState("")
  const [saving, setSaving] = useState(false)

  async function handleAdd() {
    const amt = Number(value)
    if (!amt || amt <= 0) return
    setSaving(true)
    const supabase = createClient()
    await supabase
      .from("goals")
      .update({ current_amount: currentAmount + amt })
      .eq("id", goalId)
    setSaving(false)
    setValue("")
    setOpen(false)
    router.refresh()
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full mt-3 py-2.5 rounded-[14px] text-[13px] font-semibold border border-[#1F4D38] text-[#1F4D38] flex items-center justify-center gap-1.5 active:scale-[.98] transition-transform"
      >
        <Plus size={15} strokeWidth={2.2} /> Add funds
      </button>
    )
  }

  return (
    <div className="flex gap-2 mt-3">
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        autoFocus
        placeholder="Amount"
        className="flex-1 px-3 py-2.5 rounded-[14px] bg-white border border-[#EFEBE1] text-sm text-[#1C2B22] outline-none focus:border-[#1F4D38] placeholder:text-[#B7B0A2]"
      />
      <button
        onClick={handleAdd}
        disabled={saving || !value}
        className="px-4 py-2.5 rounded-[14px] text-[13px] font-semibold text-[#F7F5EF] disabled:opacity-50"
        style={{ background: "#1F4D38" }}
      >
        {saving ? "…" : "Add"}
      </button>
      <button
        onClick={() => { setOpen(false); setValue("") }}
        className="px-3 py-2.5 rounded-[14px] text-[13px] font-semibold text-[#9A9384] border border-[#EFEBE1]"
      >
        ✕
      </button>
    </div>
  )
}
