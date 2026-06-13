"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"
import { Loader2, CheckCircle, ArrowLeft, Mail } from "lucide-react"
import Turnstile from "@/components/Turnstile"

export default function VerifyEmailForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get("email") || ""

  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const [verifying, setVerifying] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const [verified, setVerified] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>(undefined)
  const otpRefs: (HTMLInputElement | null)[] = []

  useEffect(() => {
    if (!email) router.replace("/register")
  }, [email, router])

  async function handleVerify() {
    const code = otp.join("")
    if (code.length !== 6) { setError("Enter the complete code"); return }
    setError("")
    setVerifying(true)

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: code }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || "Verification failed"); return }

      const result = await signIn("email-otp", { email, otp: code, redirect: false })
      if (result?.error) { setError("Failed to sign in"); return }

      setVerified(true)
      setTimeout(() => router.push("/"), 1500)
    } catch {
      setError("Something went wrong")
    } finally {
      setVerifying(false)
    }
  }

  async function handleResend() {
    setSending(true)
    setError("")
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, purpose: "verification", turnstileToken }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || "Failed to resend"); return }
    } catch {
      setError("Network error")
    } finally {
      setSending(false)
    }
  }

  function handleChange(i: number, v: string) {
    if (!/^\d*$/.test(v)) return
    const next = [...otp]; next[i] = v.slice(-1); setOtp(next); setError("")
    if (v && i < 5) otpRefs[i + 1]?.focus()
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !otp[i] && i > 0) otpRefs[i - 1]?.focus()
    if (e.key === "Enter") handleVerify()
  }

  if (verified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-sm">
          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-2xl mb-4">
              <CheckCircle size={28} className="text-emerald-600" />
            </div>
            <h1 className="text-xl font-extrabold text-gray-900 mb-1">Email verified!</h1>
            <p className="text-gray-500 text-sm">Redirecting to dashboard...</p>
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
              <Mail size={28} className="text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">Verify your email</h1>
            <p className="text-gray-500 text-sm mt-1">
              We sent a 6-digit code to <span className="font-semibold text-gray-700">{email || "your email"}</span>
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm text-center">{error}</div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3 text-center">Enter verification code</label>
              <div className="flex justify-center gap-2">
                {otp.map((d, i) => (
                  <input key={i} ref={(el) => { otpRefs[i] = el }} type="text" inputMode="numeric"
                    autoComplete="one-time-code"
                    value={d} onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    maxLength={1}
                    className="w-12 h-14 bg-white border border-gray-300 rounded-xl text-gray-900 text-center text-2xl font-bold focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                ))}
              </div>
            </div>

            <button type="button" onClick={handleVerify} disabled={verifying || otp.join("").length !== 6}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold rounded-xl hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20">
              {verifying ? <><Loader2 size={18} className="animate-spin" /> Verifying...</> : "Verify email"}
            </button>

            <Turnstile onToken={setTurnstileToken} />

            <button type="button" onClick={handleResend} disabled={sending}
              className="w-full py-2.5 text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors disabled:opacity-50">
              {sending ? "Sending..." : "Resend code"}
            </button>

            <button type="button" onClick={() => router.push("/register")}
              className="w-full py-2.5 text-gray-500 hover:text-gray-700 text-sm transition-colors flex items-center justify-center gap-1">
              <ArrowLeft size={14} /> Back to registration
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
