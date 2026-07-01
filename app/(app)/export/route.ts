import { createClient } from "@/lib/supabase/server"

function csvEscape(value: string) {
  return `"${value.replace(/"/g, '""')}"`
}

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return new Response("Unauthorized", { status: 401 })

  const { data: transactions } = await supabase
    .from("transactions")
    .select("date, type, amount, currency, note, category:categories(name)")
    .eq("user_id", user.id)
    .order("date", { ascending: false })

  const rows = [
    ["Date", "Type", "Category", "Amount", "Currency", "Note"],
    ...(transactions ?? []).map((tx: any) => [
      tx.date,
      tx.type,
      tx.category?.name ?? "Uncategorized",
      String(tx.amount),
      tx.currency,
      tx.note ?? "",
    ]),
  ]

  const csv = rows.map(row => row.map(csvEscape).join(",")).join("\n")

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="spendwise-transactions.csv"',
    },
  })
}
