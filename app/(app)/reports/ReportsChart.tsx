"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, Tooltip, Cell } from "recharts"

interface MonthDatum {
  label: string
  income: number
  expense: number
}

export default function ReportsChart({ data }: { data: MonthDatum[] }) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} barGap={3} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: "#9A9384", fontWeight: 600 }}
        />
        <Tooltip
          cursor={{ fill: "rgba(28,43,34,.04)" }}
          contentStyle={{
            borderRadius: 12,
            border: "1px solid #EFEBE1",
            fontSize: 12,
            boxShadow: "0 4px 12px rgba(28,43,34,.08)",
          }}
        />
        <Bar dataKey="income" radius={[4, 4, 0, 0]} maxBarSize={14}>
          {data.map((_, i) => <Cell key={i} fill="#7FBF98" />)}
        </Bar>
        <Bar dataKey="expense" radius={[4, 4, 0, 0]} maxBarSize={14}>
          {data.map((_, i) => <Cell key={i} fill="#C98A5E" />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
