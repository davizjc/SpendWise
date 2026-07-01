import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { ChevronRight, Tags, Download, ShieldCheck, CircleHelp, Bell, EyeOff, Coins, Sun } from "lucide-react"
import Card from "@/components/ui/Card"
import SectionHeading from "@/components/shared/SectionHeading"
import LogoutButton from "./LogoutButton"
import Toggle from "./Toggle"

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user!.id).single()

  const name = profile?.full_name ?? "User"
  const initials = (profile?.full_name ?? user?.email ?? "?")[0].toUpperCase()
  const currency = profile?.currency ?? "THB"

  return (
    <div className="min-h-full bg-[#F7F5EF] px-5 pt-6 pb-6 space-y-4">
      <h1 className="font-display text-[30px] text-[#1C2B22] leading-tight">Settings</h1>

      {/* Profile card */}
      <Card className="flex items-center gap-4 p-5">
        <div
          className="w-14 h-14 rounded-[18px] flex items-center justify-center text-white text-xl font-semibold flex-shrink-0"
          style={{ background: "linear-gradient(155deg,#23583F,#1A4330)" }}
        >
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[16px] font-semibold text-[#1C2B22] truncate">{name}</p>
          <p className="text-[13px] text-[#9A9384] truncate">{user?.email}</p>
        </div>
        <Link href="/account" className="text-[13px] font-semibold text-[#1F4D38] flex-shrink-0">Edit</Link>
      </Card>

      {/* Preferences */}
      <div>
        <SectionHeading className="mb-2 px-1">Preferences</SectionHeading>
        <Card className="p-0 overflow-hidden">
          <Row icon={<Coins size={18} color="#1F4D38" strokeWidth={1.8} />} label="Currency" trailing={<span className="text-[13px] text-[#9A9384]">{currency} ฿</span>} />
          <Row icon={<Bell size={18} color="#1F4D38" strokeWidth={1.8} />} label="Notifications" trailing={<Toggle defaultOn />} />
          <Row icon={<EyeOff size={18} color="#1F4D38" strokeWidth={1.8} />} label="Hide balances" trailing={<Toggle />} />
          <Row icon={<Sun size={18} color="#1F4D38" strokeWidth={1.8} />} label="Appearance" trailing={<span className="text-[13px] text-[#9A9384]">Light</span>} isLast />
        </Card>
      </div>

      {/* Account */}
      <div>
        <SectionHeading className="mb-2 px-1">Account</SectionHeading>
        <Card className="p-0 overflow-hidden">
          <LinkRow href="/categories" icon={<Tags size={18} color="#1F4D38" strokeWidth={1.8} />} label="Categories" />
          <ExportRow />
          <Row icon={<ShieldCheck size={18} color="#1F4D38" strokeWidth={1.8} />} label="Privacy & security" trailing={<span className="text-[12px] text-[#B7B0A2]">Coming soon</span>} />
          <Row icon={<CircleHelp size={18} color="#1F4D38" strokeWidth={1.8} />} label="Help & support" trailing={<span className="text-[12px] text-[#B7B0A2]">Coming soon</span>} isLast />
        </Card>
      </div>

      <LogoutButton />

      <p className="text-center text-[11.5px] text-[#B7B0A2]">SpendWise · v2.0.0</p>
    </div>
  )
}

function Row({ icon, label, trailing, isLast }: { icon: React.ReactNode; label: string; trailing?: React.ReactNode; isLast?: boolean }) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3.5"
      style={!isLast ? { borderBottom: "1px solid #F2EEE4" } : undefined}
    >
      <div className="w-9 h-9 rounded-[12px] flex items-center justify-center flex-shrink-0" style={{ background: "#1F4D381A" }}>{icon}</div>
      <span className="flex-1 text-[14.5px] font-medium text-[#1C2B22]">{label}</span>
      {trailing}
    </div>
  )
}

function ExportRow() {
  return (
    <a
      href="/export"
      className="flex items-center gap-3 px-4 py-3.5 active:bg-[#FBF9F3]"
      style={{ borderBottom: "1px solid #F2EEE4" }}
    >
      <div className="w-9 h-9 rounded-[12px] flex items-center justify-center flex-shrink-0" style={{ background: "#1F4D381A" }}>
        <Download size={18} color="#1F4D38" strokeWidth={1.8} />
      </div>
      <span className="flex-1 text-[14.5px] font-medium text-[#1C2B22]">Export data</span>
      <ChevronRight size={18} color="#B7B0A2" />
    </a>
  )
}

function LinkRow({ href, icon, label, isLast }: { href: string; icon: React.ReactNode; label: string; isLast?: boolean }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-4 py-3.5 active:bg-[#FBF9F3]"
      style={!isLast ? { borderBottom: "1px solid #F2EEE4" } : undefined}
    >
      <div className="w-9 h-9 rounded-[12px] flex items-center justify-center flex-shrink-0" style={{ background: "#1F4D381A" }}>{icon}</div>
      <span className="flex-1 text-[14.5px] font-medium text-[#1C2B22]">{label}</span>
      <ChevronRight size={18} color="#B7B0A2" />
    </Link>
  )
}
