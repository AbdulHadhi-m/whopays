"use client"

import { useEffect } from "react"

export default function MainError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Main layout error:", error)
  }, [error])

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-[#eff6ff] dark:bg-[#0a0a1a] p-6 text-center">
      <div className="text-5xl mb-4">💥</div>
      <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">Something went wrong</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 max-w-xs">
        An unexpected error occurred. Please try again.
      </p>
      <button
        onClick={reset}
        className="px-8 py-3.5 rounded-[1.2rem] bg-gradient-to-r from-blue-500 to-blue-700 text-white font-black text-sm tracking-wider shadow-lg shadow-blue-500/20 border-4 border-blue-800 active:translate-y-[2px] transition-all"
      >
        Try Again
      </button>
    </div>
  )
}
