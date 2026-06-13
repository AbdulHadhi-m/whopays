"use client"

import { useState, FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Mail, Lock, User, Loader2, Eye, EyeOff, UserPlus } from "lucide-react"
import { signIn } from "next-auth/react"
import Turnstile from "@/components/Turnstile"

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" })
  const [showPw, setShowPw] = useState(false)
  const [showConfirmPw, setShowConfirmPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>(undefined)

  function setField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setFieldErrors((prev) => ({ ...prev, [field]: "" }))
    setError("")
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError("")
    setFieldErrors({})

    const errors: Record<string, string> = {}
    if (!form.name.trim()) errors.name = "Name is required"
    if (!form.email.trim()) errors.email = "Email is required"
    if (!form.password) errors.password = "Password is required"
    else if (form.password.length < 8) errors.password = "Min 8 characters"
    if (form.password !== form.confirmPassword) errors.confirmPassword = "Passwords do not match"

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, turnstileToken }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Registration failed")
        return
      }
      router.push(`/verify-email?email=${encodeURIComponent(form.email.trim().toLowerCase())}`)
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl mb-4 shadow-lg shadow-blue-500/20">
              <UserPlus size={28} className="text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">Create your account</h1>
            <p className="text-gray-500 text-sm mt-1">Join WhoPay and start playing</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm text-center">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" value={form.name} onChange={(e) => setField("name", e.target.value)}
                  placeholder="Your name" className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
              </div>
              {fieldErrors.name && <p className="text-red-500 text-xs mt-1">{fieldErrors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" value={form.email} onChange={(e) => setField("email", e.target.value)}
                  placeholder="you@example.com" className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
              </div>
              {fieldErrors.email && <p className="text-red-500 text-xs mt-1">{fieldErrors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPw ? "text" : "password"} value={form.password} onChange={(e) => setField("password", e.target.value)}
                  placeholder="Min 8 characters" className="w-full pl-10 pr-12 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.password && <p className="text-red-500 text-xs mt-1">{fieldErrors.password}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showConfirmPw ? "text" : "password"} value={form.confirmPassword} onChange={(e) => setField("confirmPassword", e.target.value)}
                  placeholder="Repeat password" className="w-full pl-10 pr-12 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
                <button type="button" onClick={() => setShowConfirmPw(!showConfirmPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showConfirmPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.confirmPassword && <p className="text-red-500 text-xs mt-1">{fieldErrors.confirmPassword}</p>}
            </div>

            <Turnstile onToken={setTurnstileToken} />

            <button type="submit" disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold rounded-xl hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20">
              {loading ? <> <Loader2 size={18} className="animate-spin" /> Creating account...</> : "Create account"}
            </button>
            <button type="button" onClick={() => signIn("google", { callbackUrl: "/" })}
              className="w-full mt-4 py-3 bg-white text-gray-700 font-semibold rounded-xl hover:bg-gray-50 flex items-center justify-center gap-3 border border-gray-300 shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 533.5 544.3" className="w-5 h-5"><path fill="#4285F4" d="M533.5 278.4c0-18.9-1.5-37-4.4-54.6H272v103.3h146.5c-6.3 34-25.3 62.9-53.9 82.2v68h86.9c50.9-46.9 80.1-116 80.1-198.9"/><path fill="#34A853" d="M272 544.3c72.8 0 133.8-24.1 178.5-65.5l-86.9-68c-24.1 16.2-55 25.7-91.6 25.7-70.4 0-130-47.5-151.4-111.2h-89.4v69.8c44.5 88 138.1 149.2 240.8 149.2"/><path fill="#FBBC05" d="M120.6 324.6c-10.9-32.2-10.9-66.8 0-99v-70h-89.4c-38.5 76.1-38.5 165.9 0 242l89.4-73z"/><path fill="#EA4335" d="M272 107.1c39.5-.6 77.6 14.7 106.5 42.5l79.8-79.8C418.2 24.5 345.9-1.1 272 0 169.3 0 75.7 61.2 31.2 149.2l89.4 70c21.4-63.7 81-111.2 151.4-111.2"/></svg>
              Continue with Google
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-6">
            Already have an account?{" "}
            <a href="/signin" className="text-blue-500 hover:underline font-medium">Sign in</a>
          </p>
        </div>
      </div>
    </div>
  )
}
