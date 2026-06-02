"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Lock, Loader2, CheckCircle, ArrowLeft, Eye, EyeOff } from "lucide-react"

export default function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get("email") || ""

  const [step, setStep] = useState<"otp" | "password" | "done">("otp")
  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const otpRefs: (HTMLInputElement | null)[] = []

  function handleOtpChange(i: number, v: string) {
    if (!/^\d*$/.test(v)) return
    const next = [...otp]; next[i] = v.slice(-1); setOtp(next); setError("")
    if (v && i < 5) otpRefs[i + 1]?.focus()
  }

  function handleOtpKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !otp[i] && i > 0) otpRefs[i - 1]?.focus()
    if (e.key === "Enter") handleVerifyOtp()
  }

  async function handleVerifyOtp() {
    const code = otp.join("")
    if (code.length !== 6) { setError("Enter the complete code"); return }
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: code }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || "Invalid code"); return }
      setStep("password")
    } catch { setError("Network error") }
    finally { setLoading(false) }
  }

  async function handleResetPassword() {
    if (!password || password.length < 8) { setError("Password must be at least 8 characters"); return }
    if (password !== confirmPassword) { setError("Passwords do not match"); return }
    setError("")
    setLoading(true)
    try {
      const code = otp.join("")
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: code, password, confirmPassword }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || "Failed to reset password"); return }
      setStep("done")
    } catch { setError("Network error") }
    finally { setLoading(false) }
  }

  if (step === "done") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-sm">
          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-2xl mb-4">
              <CheckCircle size={28} className="text-emerald-600" />
            </div>
            <h1 className="text-xl font-extrabold text-gray-900 mb-1">Password reset!</h1>
            <p className="text-gray-500 text-sm mb-6">Your password has been updated successfully.</p>
            <button onClick={() => router.push("/signin")}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold rounded-xl hover:opacity-90 shadow-lg shadow-blue-500/20">
              Sign in with new password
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
              <Lock size={28} className="text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              {step === "otp" ? "Reset password" : "New password"}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {step === "otp"
                ? `Enter the code sent to ${email || "your email"}`
                : "Choose a new password for your account"}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm text-center">{error}</div>
          )}

          {step === "otp" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3 text-center">Enter 6-digit code</label>
                <div className="flex justify-center gap-2">
                  {otp.map((d, i) => (
                    <input key={i} ref={(el) => { otpRefs[i] = el }} type="text" inputMode="numeric"
                      value={d} onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      maxLength={1}
                      className="w-12 h-14 bg-white border border-gray-300 rounded-xl text-gray-900 text-center text-2xl font-bold focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 [appearance:textfield]" />
                  ))}
                </div>
              </div>
              <button type="button" onClick={handleVerifyOtp} disabled={loading || otp.join("").length !== 6}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold rounded-xl hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20">
                {loading ? <><Loader2 size={18} className="animate-spin" /> Verifying...</> : "Verify code"}
              </button>
            </div>
          )}

          {step === "password" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">New password</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type={showPw ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 characters" className="w-full pl-10 pr-12 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm new password</label>
                <input type={showPw ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password" className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
              </div>
              <button type="button" onClick={handleResetPassword} disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold rounded-xl hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20">
                {loading ? <><Loader2 size={18} className="animate-spin" /> Resetting...</> : "Reset password"}
              </button>
            </div>
          )}

          <button onClick={() => router.push("/signin")}
            className="w-full py-2.5 text-gray-500 hover:text-gray-700 text-sm mt-4 transition-colors flex items-center justify-center gap-1">
            <ArrowLeft size={14} /> Back to sign in
          </button>
        </div>
      </div>
    </div>
  )
}
