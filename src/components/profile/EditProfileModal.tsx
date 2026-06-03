"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { X, Loader2, Check } from "lucide-react"
import { AVATAR_PRESETS, AVATAR_EMOJI_MAP, AVATAR_GRADIENT_MAP } from "@/constants"

const DEFAULT_AVATAR = "purple-blue"

function getAvatarStyle(id: string | undefined | null): string {
  return AVATAR_GRADIENT_MAP[id || ""] || AVATAR_GRADIENT_MAP[DEFAULT_AVATAR]
}

function getAvatarEmoji(id: string | undefined | null): string {
  return AVATAR_EMOJI_MAP[id || ""] || AVATAR_EMOJI_MAP[DEFAULT_AVATAR]
}

export default function EditProfileModal({ onClose }: { onClose: () => void }) {
  const { data: session, update } = useSession()
  const currentAvatarStyle = (session?.user as Record<string, unknown>)?.avatarStyle as string | undefined

  const [name, setName] = useState(session?.user?.name || "")
  const [selectedAvatar, setSelectedAvatar] = useState(currentAvatarStyle || DEFAULT_AVATAR)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  async function handleSave() {
    const trimmed = name.trim()
    if (trimmed.length < 2) { setError("Name must be at least 2 characters"); return }
    setError("")
    setSaving(true)

    try {
      const res = await fetch("/api/auth/update-profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed, avatarStyle: selectedAvatar }),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Failed to save")
        return
      }
      await update()
      onClose()
    } catch {
      setError("Network error")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="bg-white dark:bg-[#12122a] rounded-2xl shadow-2xl w-full max-w-md p-6 relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
          <X size={20} />
        </button>

        <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mb-6">Edit Profile</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm text-center">{error}</div>
        )}

        {/* Avatar preview */}
        <div className="flex flex-col items-center mb-6">
          <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${getAvatarStyle(selectedAvatar)} flex items-center justify-center text-3xl border-4 border-white dark:border-gray-700 shadow-lg`}>
            {getAvatarEmoji(selectedAvatar)}
          </div>
          <p className="text-xs text-gray-400 mt-2">Tap an avatar below to select</p>
        </div>

        {/* Avatar picker grid */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Avatar Style</label>
          <div className="grid grid-cols-5 gap-3">
            {AVATAR_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedAvatar(preset.id)}
                className={`relative w-full aspect-square rounded-xl flex items-center justify-center text-xl bg-gradient-to-br ${preset.gradient} transition-all ${
                  selectedAvatar === preset.id
                    ? "ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-[#12122a] scale-110"
                    : "hover:scale-105 opacity-70 hover:opacity-100"
                }`}
              >
                {preset.emoji}
                {selectedAvatar === preset.id && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                    <Check size={12} className="text-white" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Name field */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Display Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={50}
            className="w-full px-4 py-3 bg-white dark:bg-[#1a1a3e] border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold rounded-xl hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
          >
            {saving ? <><Loader2 size={18} className="animate-spin" /> Saving...</> : "Save"}
          </button>
        </div>
      </div>
    </div>
  )
}
