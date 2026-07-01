import { createClient } from "@/lib/supabase/server"
import { formatCurrency, getCurrentMonth, getMonthRange } from "@/lib/utils"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import Card from "@/components/ui/Card"
import CategoryIcon from "@/components/shared/CategoryIcon"
import SectionHeading from "@/components/shared/SectionHeading"

export default async function CategoriesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const profileRes = await supabase.from("profiles").select("currency").eq("id", user!.id).single()
  const currency = profileRes.data?.currency ?? "THB"

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .or(`is_default.eq.true,user_id.eq.${user!.id}`)
    .order("name")

  // Month spend per category
  const month = getCurrentMonth()
  const { start: startOfMonth, end: endOfMonth } = getMonthRange(month)

  const { data: txs } = await supabase
    .from("transactions")
    .select("category_id, amount")
    .eq("user_id", user!.id)
    .gte("date", startOfMonth)
    .lte("date", endOfMonth)

  const spendMap: Record<string, number> = {}
  for (const tx of txs ?? []) {
    if (tx.category_id) spendMap[tx.category_id] = (spendMap[tx.category_id] ?? 0) + Number(tx.amount)
  }

  const cats = categories ?? []
  const expense = cats.filter((c) => c.type === "expense")
  const income = cats.filter((c) => c.type === "income")

  const renderSection = (heading: string, list: any[]) =>
    list.length > 0 && (
      <div>
        <SectionHeading className="mb-2 px-1">{heading}</SectionHeading>
        <Card className="p-0 overflow-hidden">
          {list.map((c: any, i: number) => (
            <div
              key={c.id}
              className="flex items-center gap-3 px-4 py-3"
              style={i < list.length - 1 ? { borderBottom: "1px solid #F2EEE4" } : undefined}
            >
              <CategoryIcon name={c.name} color={c.color} size={40} iconSize={17} />
              <div className="flex-1 min-w-0">
                <p className="text-[14.5px] font-semibold text-[#1C2B22] truncate">{c.name}</p>
                <p className="text-[12px] text-[#9A9384] mt-0.5 tabular-nums">
                  {spendMap[c.id] ? `${formatCurrency(spendMap[c.id], currency)} this month` : "No activity"}
                </p>
              </div>
              <ChevronRight size={18} color="#B7B0A2" className="flex-shrink-0" />
            </div>
          ))}
        </Card>
      </div>
    )

  return (
    <div className="min-h-full bg-[#F7F5EF] px-5 pt-6 pb-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/settings" className="w-9 h-9 rounded-full bg-white border border-[#EFEBE1] flex items-center justify-center text-[#1C2B22]">
            <ChevronLeft size={20} />
          </Link>
          <h1 className="font-display text-[26px] text-[#1C2B22]">Categories</h1>
        </div>
        <Link
          href="/categories/add"
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#F7F5EF] active:scale-[.95] transition-transform"
          style={{ background: "#1F4D38" }}
          aria-label="New category"
        >
          <Plus size={18} strokeWidth={2.2} />
        </Link>
      </div>

      {renderSection("Expense", expense)}
      {renderSection("Income", income)}
    </div>
  )
}
