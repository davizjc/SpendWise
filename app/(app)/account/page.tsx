"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ChevronLeft, Camera, User, Mail, Phone, Globe, Pencil } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import Card from "@/components/ui/Card"

export default function AccountPage() {
  const router = useRouter()
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [memberSince, setMemberSince] = useState("")
  const [editingName, setEditingName] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    (async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()
      setFullName(profile?.full_name ?? "")
      setEmail(profile?.email ?? user.email ?? "")
      const created = profile?.created_at ?? user.created_at
      if (created) setMemberSince(new Date(created).toLocaleDateString("en-US", { month: "long", year: "numeric" }))
      setLoaded(true)
    })()
  }, [])

  async function handleSave() {
    setSaving(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setSaving(false); return }
    await supabase.from("profiles").update({ full_name: fullName }).eq("id", user.id)
    setSaving(false)
    setEditingName(false)
    router.refresh()
  }

  const initials = (fullName || email || "?")[0]?.toUpperCase() ?? "?"

  return (
    <div className="min-h-full bg-[#F7F5EF] px-5 pt-6 pb-6 space-y-4">
      <div className="flex items-center gap-2">
        <Link href="/settings" className="w-9 h-9 rounded-full bg-white border border-[#EFEBE1] flex items-center justify-center text-[#1C2B22]">
          <ChevronLeft size={20} />
        </Link>
        <h1 className="font-display text-[26px] text-[#1C2B22]">Account</h1>
      </div>

      {/* Avatar */}
      <div className="flex flex-col items-center pt-2 pb-1">
        <div className="relative">
          <div
            className="w-[88px] h-[88px] rounded-[28px] flex items-center justify-center text-white text-[34px] font-semibold"
            style={{ background: "linear-gradient(155deg,#23583F,#1A4330)", boxShadow: "0 20px 40px -22px rgba(31,77,56,.55)" }}
          >
            {initials}
          </div>
          <button
            className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white border border-[#EFEBE1] flex items-center justify-center"
            style={{ boxShadow: "0 1px 4px rgba(28,43,34,.1)" }}
            aria-label="Change photo"
          >
            <Camera size={15} color="#1F4D38" strokeWidth={1.8} />
          </button>
        </div>
        <p className="text-[17px] font-semibold text-[#1C2B22] mt-3">{loaded ? (fullName || "User") : " "}</p>
        {memberSince && <p className="text-[13px] text-[#9A9384] mt-0.5">Member since {memberSince}</p>}
      </div>

      {/* Fields */}
      <div className="space-y-3">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[12px] flex items-center justify-center flex-shrink-0" style={{ background: "#1F4D381A" }}>
              <User size={18} color="#1F4D38" strokeWidth={1.8} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[.05em] text-[#9A9384]">Full name</p>
              {editingName ? (
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoFocus
                  className="w-full mt-0.5 text-[14.5px] font-semibold text-[#1C2B22] bg-transparent outline-none border-b border-[#1F4D38]"
                />
              ) : (
                <p className="text-[14.5px] font-semibold text-[#1C2B22] mt-0.5 truncate">{fullName || "—"}</p>
              )}
            </div>
            <button onClick={() => setEditingName((v) => !v)} className="flex-shrink-0 text-[#9A9384]">
              <Pencil size={16} />
            </button>
          </div>
        </Card>

        <FieldRow icon={<Mail size={18} color="#1F4D38" strokeWidth={1.8} />} label="Email" value={email || "—"} readOnly />
        <FieldRow icon={<Phone size={18} color="#1F4D38" strokeWidth={1.8} />} label="Phone" value="Not set" />
        <FieldRow icon={<Globe size={18} color="#1F4D38" strokeWidth={1.8} />} label="Country" value="Not set" />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full py-4 rounded-[18px] font-semibold text-base text-[#F7F5EF] transition-all active:scale-[.98] disabled:opacity-60"
        style={{ background: "#1F4D38" }}
      >
        {saving ? "Saving…" : "Save changes"}
      </button>
    </div>
  )
}

function FieldRow({ icon, label, value, readOnly }: { icon: React.ReactNode; label: string; value: string; readOnly?: boolean }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-[12px] flex items-center justify-center flex-shrink-0" style={{ background: "#1F4D381A" }}>{icon}</div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[.05em] text-[#9A9384]">{label}</p>
          <p className="text-[14.5px] font-semibold text-[#1C2B22] mt-0.5 truncate">{value}</p>
        </div>
        {!readOnly && <Pencil size={16} className="flex-shrink-0 text-[#9A9384]" />}
      </div>
    </Card>
  )
}
