"use client"

import { useState, FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Mail, Loader2, ArrowLeft, KeyRound } from "lucide-react"
import Turnstile from "@/components/Turnstile"

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [sent, setSent] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>(undefined)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email.trim()) { setError("Enter your email"); return }
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), turnstileToken }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || "Failed"); return }
      setSent(true)
    } catch {
      setError("Network error")
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-md">
          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-2xl mb-4">
              <Mail size={28} className="text-emerald-600" />
            </div>
            <h1 className="text-xl font-extrabold text-gray-900 mb-1">Check your email</h1>
            <p className="text-gray-500 text-sm mb-6">
              We sent a password reset code to <span className="font-semibold text-gray-700">{email}</span>
            </p>
            <button onClick={() => router.push(`/reset-password?email=${encodeURIComponent(email)}`)}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold rounded-xl hover:opacity-90 shadow-lg shadow-blue-500/20">
              Enter reset code
            </button>
            <button onClick={() => { setSent(false); setEmail("") }}
              className="w-full py-2.5 text-gray-500 hover:text-gray-700 text-sm mt-2 transition-colors">
              Use a different email
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl mb-4 shadow-lg shadow-blue-500/20">
              <KeyRound size={28} className="text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">Forgot password?</h1>
            <p className="text-gray-500 text-sm mt-1">Enter your email and we&apos;ll send you a reset code</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm text-center">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com" required
                  className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
              </div>
            </div>
            <Turnstile onToken={setTurnstileToken} />

            <button type="submit" disabled={loading || !email}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold rounded-xl hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20">
              {loading ? <><Loader2 size={18} className="animate-spin" /> Sending...</> : "Send reset code"}
            </button>
          </form>

          <button onClick={() => router.push("/signin")}
            className="w-full py-2.5 text-gray-500 hover:text-gray-700 text-sm mt-4 transition-colors flex items-center justify-center gap-1">
            <ArrowLeft size={14} /> Back to sign in
          </button>
        </div>
      </div>
    </div>
  )
}
