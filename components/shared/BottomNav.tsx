"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { House, ArrowLeftRight, ChartPie, Target, Plus } from "lucide-react"
import { useAppStore } from "@/lib/store"

const LEFT_TABS = [
  { href: "/dashboard", label: "Home", Icon: House },
  { href: "/transactions", label: "Transactions", Icon: ArrowLeftRight },
]

const RIGHT_TABS = [
  { href: "/budget", label: "Budget", Icon: ChartPie },
  { href: "/goals", label: "Goals", Icon: Target },
]

export default function BottomNav() {
  const pathname = usePathname()
  const setAddSheetOpen = useAppStore((s) => s.setAddSheetOpen)

  const renderTab = ({ href, label, Icon }: typeof LEFT_TABS[0]) => {
    const active = pathname.startsWith(href)
    return (
      <Link
        key={href}
        href={href}
        className="flex flex-col items-center gap-0.5 flex-1 min-w-0"
      >
        <Icon
          size={22}
          strokeWidth={active ? 2.2 : 1.8}
          color={active ? "#1F4D38" : "#9A9384"}
          style={{ transition: "color 150ms" }}
        />
        <span
          className="text-[10.5px] font-semibold transition-colors duration-150"
          style={{ color: active ? "#1F4D38" : "#9A9384" }}
        >
          {label}
        </span>
      </Link>
    )
  }

  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-40"
      style={{
        background: "rgba(247,245,239,.92)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderTop: "1px solid #E7E3D8",
      }}
    >
      <div className="flex items-end justify-around px-2 pt-2 pb-3">
        {LEFT_TABS.map(renderTab)}

        {/* Center FAB */}
        <button
          onClick={() => setAddSheetOpen(true)}
          className="flex flex-col items-center -mt-[26px] active:scale-[.92] transition-transform"
          aria-label="Add transaction"
        >
          <div
            className="flex items-center justify-center rounded-full"
            style={{
              width: 58,
              height: 58,
              background: "#1F4D38",
              boxShadow: "0 12px 24px -8px rgba(31,77,56,.6)",
            }}
          >
            <Plus size={26} color="#F7F5EF" strokeWidth={2.2} />
          </div>
        </button>

        {RIGHT_TABS.map(renderTab)}
      </div>
    </nav>
  )
}
