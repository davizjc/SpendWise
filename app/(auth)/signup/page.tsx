"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Wallet } from "lucide-react"

export default function SignupPage() {
  const router = useRouter()
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [confirmSent, setConfirmSent] = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    const supabase = createClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })
    if (error) {
      setError(error.message)
      setLoading(false)
    } else if (data.session) {
      router.push("/dashboard")
      router.refresh()
    } else {
      setConfirmSent(true)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-5 bg-[#F7F5EF]">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div
            className="w-16 h-16 rounded-[20px] flex items-center justify-center mx-auto mb-4"
            style={{
              background: "linear-gradient(160deg,#23583F,#1A4330)",
              boxShadow: "0 20px 40px -22px rgba(31,77,56,.55)",
            }}
          >
            <Wallet size={30} color="#F7F5EF" strokeWidth={1.8} />
          </div>
          <h1 className="font-display text-[34px] leading-none text-[#1C2B22]">SpendWise</h1>
          <p className="text-[#9A9384] text-sm mt-1.5 font-medium">Smart finance tracking</p>
        </div>

        <div
          className="bg-white rounded-3xl border border-[#EFEBE1] p-6"
          style={{ boxShadow: "0 1px 2px rgba(28,43,34,.04)" }}
        >
          <h2 className="text-[17px] font-bold text-[#1C2B22] mb-5">Create account</h2>

          {confirmSent ? (
            <p className="text-[14px] text-[#1C2B22] leading-relaxed">
              Check <span className="font-semibold">{email}</span> for a confirmation link to finish creating your account.
            </p>
          ) : (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="block text-[13px] font-semibold text-[#1C2B22] mb-1.5">Full name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-[14px] bg-white border border-[#EFEBE1] focus:outline-none focus:border-[#1F4D38] text-sm text-[#1C2B22] placeholder:text-[#B7B0A2] transition-colors"
                  placeholder="Jane Doe"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#1C2B22] mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-[14px] bg-white border border-[#EFEBE1] focus:outline-none focus:border-[#1F4D38] text-sm text-[#1C2B22] placeholder:text-[#B7B0A2] transition-colors"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#1C2B22] mb-1.5">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full px-3.5 py-2.5 rounded-[14px] bg-white border border-[#EFEBE1] focus:outline-none focus:border-[#1F4D38] text-sm text-[#1C2B22] placeholder:text-[#B7B0A2] transition-colors"
                  placeholder="••••••••"
                />
              </div>

              {error && <p className="text-[#B0613A] text-sm">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full text-white py-3 rounded-[16px] font-semibold text-[15px] disabled:opacity-50 transition-all active:scale-[.98]"
                style={{ background: "#1F4D38" }}
              >
                {loading ? "Creating account…" : "Create account"}
              </button>
            </form>
          )}

          {!confirmSent && (
            <p className="text-center text-[13px] text-[#9A9384] mt-5">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-[#1F4D38]">Sign in</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
