"use client"

import { useEffect, useRef } from "react"
import { useSession } from "next-auth/react"
import { useGameStore } from "@/store/useGameStore"

export default function GroupSync() {
  const { data: session, status } = useSession()
  const initialized = useRef(false)

  const setSyncMode = useGameStore((s) => s.setSyncMode)
  const loadServerGroups = useGameStore((s) => s.loadServerGroups)
  const clearLocalGroups = useGameStore((s) => s.clearLocalGroups)
  const createGroup = useGameStore((s) => s.createGroup)

  useEffect(() => {
    if (status !== "authenticated" || initialized.current) return
    initialized.current = true

    async function sync() {
      try {
        const res = await fetch("/api/groups")
        if (!res.ok) return
        const serverGroups = await res.json()

        // Get localStorage groups to merge
        const raw = localStorage.getItem("whopay-store.groups")
        const localGroups: { id: string; name: string; emoji: string; members: string[]; rounds: number; totalPaid: number; activity: unknown[] }[] = raw ? JSON.parse(raw) : []

        if (localGroups.length > 0) {
          // Migrate localStorage groups to server
          for (const g of localGroups) {
            await fetch("/api/groups", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: g.id, name: g.name, members: g.members, emoji: g.emoji }),
            })
          }
          clearLocalGroups()
        }

        const merged = [...serverGroups, ...localGroups.map((g) => ({
          id: g.id,
          name: g.name,
          emoji: g.emoji,
          members: g.members,
          rounds: g.rounds,
          totalPaid: g.totalPaid,
          activity: g.activity as { name: string; action: string; time: string; amount?: number }[],
        }))]

        loadServerGroups(merged)
        setSyncMode("server")
      } catch {
        // API failed, stay in local mode
      }
    }

    sync()
  }, [status, session, setSyncMode, loadServerGroups, clearLocalGroups, createGroup])

  useEffect(() => {
    if (status === "unauthenticated" && initialized.current) {
      initialized.current = false
      setSyncMode("local")
    }
  }, [status, setSyncMode])

  return null
}
