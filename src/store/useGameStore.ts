import { create } from "zustand";
import { soundManager } from "@/components/shared/SoundManager";

const PERSIST_KEY = "whopay-store";

function loadPersisted<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function savePersisted(key: string, data: unknown) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
}

function deduplicateGroupIds(groups: Group[]): Group[] {
  const seen = new Map<string, number>();
  return groups.map((g) => {
    if (!seen.has(g.id)) {
      seen.set(g.id, 1);
      return g;
    }
    seen.set(g.id, seen.get(g.id)! + 1);
    return { ...g, id: `${g.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` };
  });
}

async function apiPatchGroup(id: string, updates: Record<string, unknown>) {
  try {
    const res = await fetch(`/api/groups/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (!res.ok) console.error("PATCH group failed:", await res.text());
  } catch (err) {
    console.error("PATCH group network error:", err);
  }
}

async function apiDeleteGroup(id: string) {
  try {
    const res = await fetch(`/api/groups/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) console.error("DELETE group failed:", await res.text());
  } catch (err) {
    console.error("DELETE group network error:", err);
  }
}

async function apiCreateGroup(group: Group) {
  try {
    const res = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: group.id, name: group.name, members: group.members, emoji: group.emoji }),
    });
    if (!res.ok) console.error("CREATE group failed:", await res.text());
  } catch (err) {
    console.error("CREATE group network error:", err);
  }
}

export interface SpinRecord {
  id: string;
  participants: string[];
  winner: string;
  createdAt: string;
  type?: "spin" | "dice";
  dice1?: number;
  dice2?: number;
  userEmail?: string;
  spinnerName?: string;
}

export interface GroupActivity {
  name: string;
  action: string;
  time: string;
  amount?: number;
}

export interface Group {
  id: string;
  name: string;
  emoji: string;
  members: string[];
  rounds: number;
  totalPaid: number;
  activity: GroupActivity[];
}

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
  unlocked: boolean;
  progress: string;
}

export type AppView = "home" | "spin" | "dice" | "dice-modes" | "result" | "group" | "history" | "groups" | "leaderboard" | "settings" | "profile" | "achievements" | "create-group" | "join-group";

interface GameState {
  participants: string[];
  isSpinning: boolean;
  winner: string | null;
  winnerIndex: number | null;
  lastGameType: "spin" | "dice" | null;
  spinHistory: SpinRecord[];
  
  // Navigation & Views
  currentView: AppView;
  setView: (view: AppView) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  
  // Dark/Light Theme
  theme: "light" | "dark";
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;

  // Dice Modes & Rules
  diceMode: "classic" | "double" | "lucky" | "chaos" | "elimination" | "troll";
  setDiceMode: (mode: "classic" | "double" | "lucky" | "chaos" | "elimination" | "troll") => void;

  // Settings Toggles
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  setVibrationEnabled: (enabled: boolean) => void;

  // Sync mode
  syncMode: "local" | "server";
  setSyncMode: (mode: "local" | "server") => void;
  loadServerGroups: (groups: Group[]) => void;
  clearLocalGroups: () => void;

  // Group Management
  groups: Group[];
  activeGroupId: string;
  setActiveGroupId: (id: string) => void;
  createGroup: (name: string, members: string[], emoji?: string) => void;
  deleteGroup: (id: string) => void;
  joinGroup: (code: string) => boolean;

  // Meme Generator Text
  memeTopText: string;
  memeBottomText: string;
  setMemeText: (top: string, bottom: string) => void;

  // Achievements & Profile Stats
  achievements: Achievement[];
  userXP: number;
  userLevel: number;
  addUserXP: (amount: number) => void;

  // Actions
  addParticipant: (name: string) => void;
  removeParticipant: (index: number) => void;
  editParticipant: (index: number, name: string) => void;
  clearParticipants: () => void;
  setSpinning: (spinning: boolean) => void;
  setWinner: (winner: string | null, index: number | null, gameType?: "spin" | "dice") => void;
  fetchHistory: () => Promise<void>;
  computeStats: () => void;
  triggerSpin: (spinnerName?: string) => Promise<number | null>;
  triggerDiceRoll: (spinnerName?: string) => Promise<{ selectedIndex: number; winner: string; dice1: number; dice2: number; } | null>;
}

export const useGameStore = create<GameState>((set, get) => ({
  participants: loadPersisted<string[]>(`${PERSIST_KEY}.participants`, []),
  isSpinning: false,
  winner: null,
  winnerIndex: null,
  lastGameType: null,
  spinHistory: [],

  // Navigation & Views
  currentView: "home",
  setView: (view) => set((state) => ({
    currentView: view,
    winner: view !== "result" ? null : state.winner,
    winnerIndex: view !== "result" ? null : state.winnerIndex,
  })),
  menuOpen: false,
  setMenuOpen: (open) => set({ menuOpen: open }),

  // Dark/Light Theme
  theme: loadPersisted<"light" | "dark">(`${PERSIST_KEY}.theme`, "light"),
  toggleTheme: () => {
    const nextTheme = get().theme === "light" ? "dark" : "light";
    if (typeof window !== "undefined") {
      if (nextTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      localStorage.setItem("theme", nextTheme);
    }
    set({ theme: nextTheme });
  },
  setTheme: (theme) => {
    if (typeof window !== "undefined") {
      if (theme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      localStorage.setItem("theme", theme);
    }
    set({ theme });
  },

  // Dice Modes
  diceMode: "classic",
  setDiceMode: (mode) => set({ diceMode: mode }),

  // Settings
  soundEnabled: loadPersisted<boolean>(`${PERSIST_KEY}.soundEnabled`, true),
  vibrationEnabled: loadPersisted<boolean>(`${PERSIST_KEY}.vibrationEnabled`, true),
  setSoundEnabled: (enabled) => {
    soundManager.setMute(!enabled);
    set({ soundEnabled: enabled });
    savePersisted(`${PERSIST_KEY}.soundEnabled`, enabled);
  },
  setVibrationEnabled: (enabled) => {
    set({ vibrationEnabled: enabled });
    savePersisted(`${PERSIST_KEY}.vibrationEnabled`, enabled);
  },

  // Sync mode
  syncMode: "local",
  setSyncMode: (mode) => {
    set({ syncMode: mode });
  },
  loadServerGroups: (groups) => {
    const deduped = deduplicateGroupIds(groups);
    savePersisted(`${PERSIST_KEY}.groups`, deduped);
    set({
      groups: deduped,
      activeGroupId: deduped[0]?.id || "",
      participants: deduped[0]?.members || [],
    });
  },
  clearLocalGroups: () => {
    savePersisted(`${PERSIST_KEY}.groups`, []);
    savePersisted(`${PERSIST_KEY}.participants`, []);
  },

  // Group Management
  activeGroupId: "",
  setActiveGroupId: (id) => {
    const group = get().groups.find((g) => g.id === id);
    if (group) {
      set({ activeGroupId: id, participants: group.members });
    }
  },
  groups: deduplicateGroupIds(loadPersisted<Group[]>(`${PERSIST_KEY}.groups`, [])),
  createGroup: (name, members, emoji = "party") => {
    const newGroup: Group = {
      id: `group-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      name,
      emoji,
      members,
      rounds: 0,
      totalPaid: 0,
      activity: [],
    };
    set((state) => {
      const nextGroups = [...state.groups, newGroup];
      savePersisted(`${PERSIST_KEY}.groups`, nextGroups);
      savePersisted(`${PERSIST_KEY}.participants`, members);
      if (state.syncMode === "server") {
        apiCreateGroup(newGroup);
      }
      return {
        groups: nextGroups,
        activeGroupId: newGroup.id,
        participants: members,
      };
    });
  },

  deleteGroup: (id) => {
    set((state) => {
      const remaining = state.groups.filter((g) => g.id !== id);
      if (remaining.length === 0) return state;
      const nextActive = state.activeGroupId === id ? remaining[0].id : state.activeGroupId;
      const activeGroup = remaining.find((g) => g.id === nextActive);
      savePersisted(`${PERSIST_KEY}.groups`, remaining);
      if (state.syncMode === "server") {
        apiDeleteGroup(id);
      }
      return {
        groups: remaining,
        activeGroupId: nextActive,
        participants: activeGroup?.members ?? [],
      };
    });
  },
  joinGroup: (_code) => {
    return false;
  },

  // Meme Generator
  memeTopText: "",
  memeBottomText: "",
  setMemeText: (top, bottom) => set({ memeTopText: top, memeBottomText: bottom }),

  // Achievements & Levels
  userXP: 0,
  userLevel: 1,
  addUserXP: (amount) => {
    set((state) => {
      let nextXP = state.userXP + amount;
      let nextLevel = state.userLevel;
      const xpNeeded = nextLevel * 100;
      if (nextXP >= xpNeeded) {
        nextXP -= xpNeeded;
        nextLevel += 1;
      }
      return { userXP: nextXP, userLevel: nextLevel };
    });
  },
  achievements: [
    { id: "1", title: "First Roll", desc: "Play your first game", icon: "/achievements/B1.webp", unlocked: false, progress: "0/1" },
    { id: "2", title: "Lucky Escape", desc: "Avoid paying 5 times in a row", icon: "/achievements/B2.webp", unlocked: false, progress: "0/5" },
    { id: "3", title: "Big Spender", desc: "Pay 10 bills", icon: "/achievements/B3.webp", unlocked: false, progress: "0/10" },
    { id: "4", title: "Hot Streak", desc: "Avoid paying 10 games in a row", icon: "/achievements/B4.webp", unlocked: false, progress: "0/10" },
    { id: "5", title: "Social Butterfly", desc: "Invite 5 friends", icon: "/achievements/B5.webp", unlocked: false, progress: "0/5" },
    { id: "6", title: "WhoPay Elite", desc: "Earn all other badges", icon: "/achievements/B6.webp", unlocked: false, progress: "0/5" }
  ],

  // Compute stats & achievements from spinHistory (call after fetchHistory)
  computeStats: () => {
    set((state) => {
      const history = state.spinHistory;
      const totalGames = history.length;

      // Sort by date ascending to compute streaks
      const sorted = [...history].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

      // Determine user's name from the most recent record with a spinnerName
      const userName = sorted.find((h) => h.spinnerName)?.spinnerName || "";

      // Count games where the user paid (their name == winner)
      const userPaidCount = sorted.filter((h) => h.winner === h.spinnerName).length;

      // Compute longest consecutive non-pay streak
      let currentStreak = 0;
      let maxStreak = 0;
      for (const record of sorted) {
        if (record.winner === record.spinnerName) {
          currentStreak = 0;
        } else {
          currentStreak++;
          if (currentStreak > maxStreak) maxStreak = currentStreak;
        }
      }

      // XP: 50 per game, level up every 100 XP
      let xp = totalGames * 50;
      let level = 1;
      while (true) {
        const needed = level * 100;
        if (xp >= needed) { xp -= needed; level++; }
        else break;
      }

      // Count unique participants across all games (minus the user)
      const allParticipants = new Set<string>();
      for (const record of sorted) {
        for (const p of record.participants) {
          if (p !== userName) allParticipants.add(p);
        }
      }
      const uniqueFriends = allParticipants.size;

      const firstGame = totalGames >= 1;
      const luckyEscape = maxStreak >= 5;
      const bigSpender = userPaidCount >= 10;
      const hotStreak = maxStreak >= 10;
      const socialButterfly = uniqueFriends >= 5;

      const updatedAchievements: Achievement[] = [
        { id: "1", title: "First Roll", desc: "Play your first game", icon: "/achievements/B1.webp", unlocked: firstGame, progress: `${totalGames >= 1 ? 1 : 0}/1` },
        { id: "2", title: "Lucky Escape", desc: "Avoid paying 5 times in a row", icon: "/achievements/B2.webp", unlocked: luckyEscape, progress: `${Math.min(maxStreak, 5)}/5` },
        { id: "3", title: "Big Spender", desc: "Pay 10 bills", icon: "/achievements/B3.webp", unlocked: bigSpender, progress: `${Math.min(userPaidCount, 10)}/10` },
        { id: "4", title: "Hot Streak", desc: "Avoid paying 10 games in a row", icon: "/achievements/B4.webp", unlocked: hotStreak, progress: `${Math.min(maxStreak, 10)}/10` },
        { id: "5", title: "Social Butterfly", desc: "Invite 5 friends", icon: "/achievements/B5.webp", unlocked: socialButterfly, progress: `${Math.min(uniqueFriends, 5)}/5` },
      ];
      const unlockedCount = updatedAchievements.filter((a) => a.unlocked).length;
      updatedAchievements.push({ id: "6", title: "WhoPay Elite", desc: "Earn all other badges", icon: "/achievements/B6.webp", unlocked: unlockedCount >= 5, progress: `${unlockedCount}/5` });
      return {
        userXP: xp,
        userLevel: level,
        achievements: updatedAchievements,
      };
    });
  },

  addParticipant: (name) => {
    const trimmed = name.trim().replace(/[<>]/g, "").slice(0, 50);
    if (!trimmed) return;
    set((state) => {
      const nextParticipants = [...state.participants, trimmed];
      const updatedGroups = state.groups.map((g) => {
        if (g.id === state.activeGroupId) {
          return { ...g, members: nextParticipants };
        }
        return g;
      });
      savePersisted(`${PERSIST_KEY}.participants`, nextParticipants);
      savePersisted(`${PERSIST_KEY}.groups`, updatedGroups);
      if (state.syncMode === "server" && state.activeGroupId) {
        apiPatchGroup(state.activeGroupId, { members: nextParticipants });
      }
      return {
        participants: nextParticipants,
        groups: updatedGroups,
      };
    });
  },

  removeParticipant: (index) => {
    set((state) => {
      const updated = [...state.participants];
      updated.splice(index, 1);
      const updatedGroups = state.groups.map((g) => {
        if (g.id === state.activeGroupId) {
          return { ...g, members: updated };
        }
        return g;
      });
      savePersisted(`${PERSIST_KEY}.participants`, updated);
      savePersisted(`${PERSIST_KEY}.groups`, updatedGroups);
      if (state.syncMode === "server" && state.activeGroupId) {
        apiPatchGroup(state.activeGroupId, { members: updated });
      }
      return {
        participants: updated,
        groups: updatedGroups,
      };
    });
  },

  editParticipant: (index, name) => {
    const trimmed = name.trim().replace(/[<>]/g, "").slice(0, 50);
    if (!trimmed) return;
    set((state) => {
      const updated = [...state.participants];
      updated[index] = trimmed;
      const updatedGroups = state.groups.map((g) => {
        if (g.id === state.activeGroupId) {
          return { ...g, members: updated };
        }
        return g;
      });
      savePersisted(`${PERSIST_KEY}.participants`, updated);
      savePersisted(`${PERSIST_KEY}.groups`, updatedGroups);
      if (state.syncMode === "server" && state.activeGroupId) {
        apiPatchGroup(state.activeGroupId, { members: updated });
      }
      return {
        participants: updated,
        groups: updatedGroups,
      };
    });
  },

  clearParticipants: () => {
    set((state) => {
      const updatedGroups = state.groups.map((g) => {
        if (g.id === state.activeGroupId) {
          return { ...g, members: [] };
        }
        return g;
      });
      savePersisted(`${PERSIST_KEY}.participants`, []);
      savePersisted(`${PERSIST_KEY}.groups`, updatedGroups);
      if (state.syncMode === "server" && state.activeGroupId) {
        apiPatchGroup(state.activeGroupId, { members: [] });
      }
      return {
        participants: [],
        groups: updatedGroups,
      };
    });
  },

  setSpinning: (spinning) => {
    set({ isSpinning: spinning });
  },

  setWinner: (winner, index, gameType) => {
    set({ winner, winnerIndex: index, lastGameType: gameType ?? null });
    if (winner) {
      const state = get();
      state.addUserXP(50);

      const record: SpinRecord = {
        id: `spin-${Date.now()}`,
        participants: [...state.participants],
        winner,
        createdAt: new Date().toISOString(),
        type: gameType || "spin",
      };

      const nextHistory = [record, ...state.spinHistory].slice(0, 50);
      savePersisted(`${PERSIST_KEY}.spinHistory`, nextHistory);

      const updatedGroups = state.groups.map((g) => {
        if (g.id === state.activeGroupId) {
          const amount = Math.floor(Math.random() * 80) + 15;
          const newActivity = { name: winner, action: "paid", amount, time: "Just now" };
          const updated = {
            ...g,
            rounds: g.rounds + 1,
            totalPaid: g.totalPaid + amount,
            activity: [newActivity, ...g.activity],
          };
          if (state.syncMode === "server" && state.activeGroupId) {
            apiPatchGroup(state.activeGroupId, {
              rounds: updated.rounds,
              totalPaid: updated.totalPaid,
              activity: updated.activity,
            });
          }
          return updated;
        }
        return g;
      });

      set({ spinHistory: nextHistory, groups: updatedGroups });
    }
  },

  fetchHistory: async () => {
    try {
      const res = await fetch("/api/game/spin");
      if (res.ok) {
        const data = await res.json();
        if (data.history && data.history.length > 0) {
          set({ spinHistory: data.history });
          get().computeStats();
          return;
        }
      }
    } catch (err) {
      console.error("Failed to fetch spin history:", err);
    }
    // Fallback to localStorage (guest users)
    const local = loadPersisted<SpinRecord[]>(`${PERSIST_KEY}.spinHistory`, []);
    set({ spinHistory: local });
    get().computeStats();
  },

  triggerSpin: async (spinnerName?: string) => {
    const { participants, isSpinning } = get();
    if (isSpinning || participants.length < 2) return null;

    set({ isSpinning: true, winner: null, winnerIndex: null });

    try {
      const res = await fetch("/api/game/spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participants, type: "spin", spinnerName }),
      });

      if (!res.ok) {
        throw new Error("API spin request failed");
      }

      const data = await res.json();
      set({ winnerIndex: data.selectedIndex });
      return data.selectedIndex;
    } catch (err) {
      console.error("Error triggering server spin:", err);
      const fallbackIndex = Math.floor(Math.random() * participants.length);
      set({ winnerIndex: fallbackIndex });
      return fallbackIndex;
    }
  },

  triggerDiceRoll: async (spinnerName?: string) => {
    const { participants, isSpinning, diceMode } = get();
    if (isSpinning || participants.length < 2) return null;

    set({ isSpinning: true, winner: null, winnerIndex: null });

    try {
      const res = await fetch("/api/game/spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participants, type: "dice", diceMode, spinnerName }),
      });

      if (!res.ok) {
        throw new Error("API dice request failed");
      }

      const data = await res.json();
      
      const selectedIdx = data.selectedIndex;
      const diceVal1 = data.dice1;
      const diceVal2 = data.dice2;

      if (diceMode === "double") {
        const idx2 = (selectedIdx + 1) % participants.length;
        return {
          selectedIndex: selectedIdx,
          winner: `${participants[selectedIdx]} & ${participants[idx2]}`,
          dice1: diceVal1,
          dice2: diceVal2,
        };
      }
      
      if (diceMode === "lucky") {
        let payIdx = (selectedIdx + 1) % participants.length;
        if (payIdx === selectedIdx) payIdx = (payIdx + 1) % participants.length;
        return {
          selectedIndex: payIdx,
          winner: `${participants[payIdx]} (Lucky Escape: ${participants[selectedIdx]} escaped!)`,
          dice1: diceVal1,
          dice2: diceVal2,
        };
      }
      
      if (diceMode === "chaos") {
        const rollSum = diceVal1 + diceVal2;
        if (rollSum % 3 === 0) {
          return {
            selectedIndex: selectedIdx,
            winner: `Everyone Splits! (Except ${participants[selectedIdx]})`,
            dice1: diceVal1,
            dice2: diceVal2,
          };
        } else if (rollSum % 2 === 0) {
          return {
            selectedIndex: selectedIdx,
            winner: `${participants[selectedIdx]} Pays Double! 💳`,
            dice1: diceVal1,
            dice2: diceVal2,
          };
        }
      }

      return data;
    } catch (err) {
      console.error("Error triggering server dice roll:", err);
      const N = participants.length;
      const fallbackIndex = Math.floor(Math.random() * N);
      let fd1 = 0, fd2 = 0;
      let found = false;
      for (let d1 = 1; d1 <= 6 && !found; d1++) {
        for (let d2 = 1; d2 <= 6 && !found; d2++) {
          if ((d1 + d2) % N === fallbackIndex) {
            fd1 = d1;
            fd2 = d2;
            found = true;
          }
        }
      }
      const dice1 = found ? fd1 : Math.floor(Math.random() * 6) + 1;
      const dice2 = found ? fd2 : Math.floor(Math.random() * 6) + 1;

      if (diceMode === "double") {
        const idx2 = (fallbackIndex + 1) % participants.length;
        return {
          selectedIndex: fallbackIndex,
          winner: `${participants[fallbackIndex]} & ${participants[idx2]}`,
          dice1,
          dice2,
        };
      }
      
      if (diceMode === "lucky") {
        const escIdx = fallbackIndex;
        const payIdx = (fallbackIndex + 1) % participants.length;
        return {
          selectedIndex: payIdx,
          winner: `${participants[payIdx]} (Lucky Escape: ${participants[escIdx]} escaped!)`,
          dice1,
          dice2,
        };
      }

      return {
        selectedIndex: fallbackIndex,
        winner: participants[fallbackIndex],
        dice1,
        dice2,
      };
    }
  },
}));

// Sync SoundManager mute state with persisted setting
soundManager.setMute(!loadPersisted<boolean>(`${PERSIST_KEY}.soundEnabled`, true));

