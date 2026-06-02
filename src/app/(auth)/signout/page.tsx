"use client"

import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import { LogOut, LogIn, Home } from "lucide-react"

export default function SignOutPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-sm">
          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-2xl mb-4">
              <LogOut size={28} className="text-emerald-600" />
            </div>
            <h1 className="text-xl font-extrabold text-gray-900 mb-1">Signed out</h1>
            <p className="text-gray-500 text-sm mb-6">You&apos;ve been signed out successfully.</p>
            <button
              onClick={() => router.push("/signin")}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
            >
              <LogIn size={18} />
              Sign back in
            </button>
            <button
              onClick={() => router.push("/")}
              className="w-full py-2.5 text-gray-500 hover:text-gray-700 text-sm mt-2 transition-colors flex items-center justify-center gap-1"
            >
              <Home size={14} />
              Back to home
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-50 rounded-2xl mb-4">
            <LogOut size={28} className="text-red-500" />
          </div>
          <h1 className="text-xl font-extrabold text-gray-900 mb-1">Sign out</h1>
          <p className="text-gray-500 text-sm mb-2">
            Signed in as <span className="font-semibold text-gray-700">{session?.user?.email || session?.user?.name}</span>
          </p>
          <p className="text-gray-400 text-xs mb-6">Are you sure you want to sign out?</p>
          <button
            onClick={() => signOut({ redirect: false })}
            className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-red-500/20"
          >
            <LogOut size={18} />
            Sign out
          </button>
          <button
            onClick={() => router.push("/")}
            className="w-full py-2.5 text-gray-500 hover:text-gray-700 text-sm mt-2 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
