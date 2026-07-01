"use client"

import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

export default function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <button
      onClick={handleLogout}
      className="w-full py-3.5 rounded-[16px] font-semibold text-[15px] flex items-center justify-center gap-2 border transition-colors active:scale-[.98]"
      style={{ borderColor: "#B0613A", color: "#B0613A" }}
    >
      <LogOut size={17} strokeWidth={2} /> Log out
    </button>
  )
}
