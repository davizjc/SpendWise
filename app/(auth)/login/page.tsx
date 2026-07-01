"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Wallet } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push("/dashboard")
      router.refresh()
    }
  }

  async function handleGoogle() {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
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
          <h2 className="text-[17px] font-bold text-[#1C2B22] mb-5">Sign in</h2>

          <form onSubmit={handleLogin} className="space-y-4">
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
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#F2EEE4]" />
            </div>
            <div className="relative flex justify-center text-xs text-[#9A9384]">
              <span className="bg-white px-2">or</span>
            </div>
          </div>

          <button
            onClick={handleGoogle}
            className="w-full border border-[#EFEBE1] py-3 rounded-[16px] font-semibold text-sm text-[#1C2B22] hover:bg-[#FBF9F3] transition-colors flex items-center justify-center gap-2 active:scale-[.98]"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-[13px] text-[#9A9384] mt-5">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-semibold text-[#1F4D38]">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
