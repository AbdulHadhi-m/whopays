"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Trophy,
  Sparkles,
  Share2,
  Crown,
  Star,
  Medal,
  Flame,
  Skull,
  Ghost,
  Loader2,
} from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { soundManager } from "@/components/shared/SoundManager";
import { LeaderboardApiResponse } from "@/app/api/leaderboard/route";

interface LeaderboardEntry {
  rank: number;
  name: string;
  wins: number;
  emoji: string;
  isYou: boolean;
}

const trollTitles = [
  "👑 Big Boss",
  "🐐 GOAT",
  "💸 ATM King",
  "😈 Bill Master",
  "🔥 Wallet Slayer",
  "🤑 Money Maker",
  "🧠 200 IQ",
  "👑 Payer Lord",
  "🎰 Lucky Champ",
  "⭐ Star Player",
  "😤 No.1 Payer",
  "💀 Bill Destroyer",
];

const trollLabels = [
  "Certified Wallet Warrior 💪",
  "Professional Bill Payer 🧾",
  "Official Group ATM 🏧",
  "Broke but Winning 😭",
  "Credit Card Final Boss 💳",
  "Legendary Bill Absorber 🛡️",
  "Mama's Favorite Payer 👶",
  "Bank Account Survivor 🏦",
  "Pays With Style 😎",
  "The Chosen One ✨",
];

const emptyRoasts = [
  "Nobody paid yet? Y'all broke? 💀",
  "Everyone dodging the bill? 🏃‍♂️",
  "Spin the wheel, you cowards! 🎡",
  "Leaderboard looking empty like my wallet 😭",
  "No wins? No friends? Both? 👀",
];

const getTrollTitle = (rank: number) => trollTitles[Math.min(rank - 1, trollTitles.length - 1)];
const getTrollLabel = (seed: number) => trollLabels[seed % trollLabels.length];
const getEmptyRoast = (seed: number) => emptyRoasts[seed % emptyRoasts.length];

const CUTE_COLORS = [
  "#ff4081", "#2979ff", "#00c853", "#ff6d00",
  "#6c3bff", "#00bcd4", "#f44336", "#ffd600",
  "#e040fb", "#ff9100",
];

const defaultEmojis = ["😎", "🌟", "🎉", "🔥", "💫", "👆", "🧁", "🦄", "🪐", "✨"];

export default function LeaderboardView() {
  const setView = useGameStore(s => s.setView);
  const spinHistory = useGameStore(s => s.spinHistory);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [totalRounds, setTotalRounds] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await fetch("/api/leaderboard");
        const data: LeaderboardApiResponse = await res.json();
        if (data.entries && data.entries.length > 0) {
          const ranked = data.entries.map((e, i) => ({
            rank: i + 1,
            name: e.name,
            wins: e.wins,
            emoji: defaultEmojis[i % defaultEmojis.length],
            isYou: false,
          }));
          setEntries(ranked);
          setTotalRounds(data.totalRounds);
          setLoading(false);
          return;
        }
      } catch {}

      // Fallback: compute from local spinHistory (guest users)
      const winCounts: Record<string, number> = {};
      for (const s of spinHistory) {
        winCounts[s.winner] = (winCounts[s.winner] || 0) + 1;
      }
      const localEntries = Object.entries(winCounts)
        .map(([name, wins]) => ({ name, wins }))
        .sort((a, b) => b.wins - a.wins)
        .map((e, i) => ({
          rank: i + 1,
          name: e.name,
          wins: e.wins,
          emoji: defaultEmojis[i % defaultEmojis.length],
          isYou: false,
        }));
      setEntries(localEntries);
      setTotalRounds(spinHistory.length);
      setLoading(false);
    };
    fetchLeaderboard();
  }, [spinHistory]);

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);
  const maxWins = Math.max(...entries.map((e) => e.wins), 1);

  const handleShare = async () => {
    const text = `🏆 WhoPay Leaderboard\n\n${entries
      .slice(0, 5)
      .map((e) => `#${e.rank} ${e.name} — ${e.wins} win${e.wins !== 1 ? "s" : ""}`)
      .join("\n")}\n\nCan you beat the champ?`;
    if (navigator.share) {
      try { await navigator.share({ title: "WhoPay Leaderboard", text }); soundManager.playTick(); return; } catch {}
    }
    await navigator.clipboard?.writeText(text);
    soundManager.playTick();
  };

  const entryAnim = {
    hidden: { opacity: 0, x: -30, scale: 0.95 },
    visible: (i: number) => ({
      opacity: 1, x: 0, scale: 1,
      transition: { delay: i * 0.05, type: "spring" as const, stiffness: 180, damping: 16 },
    }),
  };

  return (
    <div className="flex-1 flex flex-col bg-[#faf8ff] dark:bg-[#0a0a1a] pb-16 overflow-y-auto transition-colors duration-300">
      {/* Floating troll shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {["💀", "👻", "🤑", "😈", "💸", "🔥", "🧛", "🤡"].map((e, i) => (
          <motion.div
            key={i}
            className="absolute select-none text-lg opacity-20 dark:opacity-15"
            style={{ left: `${8 + i * 12}%`, top: `${5 + (i % 4) * 22}%` }}
            animate={{ y: [0, -(12 + i * 4), 0], rotate: [0, (i % 2 === 0 ? 10 : -10), 0] }}
            transition={{ duration: 4 + i * 0.8, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
          >
            {e}
          </motion.div>
        ))}
      </div>

      {/* Header */}
      <header className="w-full flex items-center justify-between px-6 py-4 z-10">
        <button
          onClick={() => { soundManager.playTick(); setView("home"); }}
          aria-label="Go back"
          className="w-10 h-10 rounded-[1rem] flex items-center justify-center bg-white dark:bg-[#12122a] border-4 border-slate-100 dark:border-slate-800 shadow-sm text-slate-600 dark:text-white hover:scale-[1.03] active:scale-[0.97] transition-all"
        >
          <ArrowLeft size={18} strokeWidth={3} />
        </button>
        <div className="text-center flex-1 mx-1 flex items-center justify-center gap-2">
          <motion.div animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.15, 1] }} transition={{ duration: 2.5, repeat: Infinity }}>
            <Trophy size={20} className="text-amber-500" fill="#f59e0b" />
          </motion.div>
          <h1 className="text-sm md:text-xl font-black uppercase tracking-wider text-[#1D2433] dark:text-white leading-none truncate">
            Leaderboard
          </h1>
          <Sparkles size={14} className="text-amber-400" />
        </div>
        <button
          onClick={() => { soundManager.playTick(); setView("home"); }}
          className="w-10 h-10 rounded-[1rem] flex items-center justify-center bg-white dark:bg-[#12122a] border-4 border-slate-100 dark:border-slate-800 shadow-sm text-slate-600 dark:text-white hover:scale-[1.03] active:scale-[0.97] transition-all"
        >
          <Ghost size={18} strokeWidth={3} />
        </button>
      </header>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 size={32} className="text-slate-300 animate-spin" />
        </div>
      ) : entries.length === 0 ? (
        /* Empty State */
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <motion.div
            animate={{ y: [0, -8, 0], scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="text-5xl mb-4"
          >
            😭
          </motion.div>
          <p className="text-sm font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            {getEmptyRoast(totalRounds)}
          </p>
          <p className="text-[10px] font-bold text-slate-300 dark:text-slate-600 mt-2 uppercase tracking-wider">
            Start playing to build the leaderboard! 🎮
          </p>
        </div>
      ) : (
        <>
          {/* Cartoon Podium */}
          <div className="relative z-10 px-5 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="relative rounded-[1.8rem] bg-white dark:bg-[#12122a] border-4 border-slate-100 dark:border-slate-800 p-5 shadow-sm overflow-hidden"
            >
              <div className="relative flex items-end justify-center gap-2">
                {/* 2nd Place */}
                <motion.div
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3, type: "spring", stiffness: 180, damping: 14 }}
                  className="flex flex-col items-center flex-1"
                >
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
                    className="flex flex-col items-center"
                  >
                    <div className="relative mb-1">
                      <div className="w-12 h-12 rounded-[1rem] bg-gradient-to-br from-slate-300 to-slate-400 border-4 border-slate-200 dark:border-slate-600 flex items-center justify-center text-xl shadow-[0_4px_0_#94a3b8] dark:shadow-[0_4px_0_#475569]">
                        🥈
                      </div>
                      <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-slate-400 rounded-full border-2 border-white dark:border-slate-800 flex items-center justify-center text-[8px] font-black text-white shadow-sm">
                        2
                      </div>
                    </div>
                    <span className="text-[11px] font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider max-w-[70px] truncate">
                      {top3[1]?.name ?? "—"}
                    </span>
                    <span className="text-[8px] font-bold text-slate-400 dark:text-slate-500 mt-0.5 flex items-center gap-1">
                      <Star size={8} className="text-slate-400" />
                      {top3[1]?.wins ?? 0} wins
                    </span>
                  </motion.div>
                  <div className="w-full h-12 mt-2 rounded-[1rem] bg-gradient-to-t from-slate-200 dark:from-slate-700/40 to-transparent border-4 border-slate-100 dark:border-slate-700/50 flex items-center justify-center">
                    <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">2nd</span>
                  </div>
                </motion.div>

                {/* 1st Place */}
                <motion.div
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.15, type: "spring", stiffness: 180, damping: 14 }}
                  className="flex flex-col items-center flex-1 -mt-6"
                >
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                    className="flex flex-col items-center"
                  >
                    <motion.div
                      animate={{ rotate: [-4, 4, -4], scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-xl mb-1"
                    >
                      👑
                    </motion.div>
                    <div className="relative mb-1">
                      <div className="w-[64px] h-[64px] rounded-[1.2rem] bg-gradient-to-br from-amber-400 via-yellow-300 to-orange-400 border-4 border-amber-300 dark:border-amber-600 flex items-center justify-center text-2xl shadow-[0_5px_0_#d97706] dark:shadow-[0_5px_0_#92400e] relative overflow-hidden">
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                          animate={{ x: ["-100%", "100%"] }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                        />
                        🥇
                      </div>
                      <div className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-amber-500 rounded-full border-2 border-white dark:border-slate-800 flex items-center justify-center text-[9px] font-black text-amber-950 shadow-sm">
                        1
                      </div>
                      {[...Array(2)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute"
                          style={{ [i === 0 ? "top" : "bottom"]: -5, [i === 0 ? "left" : "right"]: -5 }}
                          animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
                          transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4 }}
                        >
                          <Sparkles size={10} className="text-amber-400" />
                        </motion.div>
                      ))}
                    </div>
                    <span className="text-xs font-black text-amber-600 dark:text-amber-300 uppercase tracking-wider max-w-[80px] truncate">
                      {top3[0]?.name ?? "—"}
                    </span>
                    <span className="text-[8px] font-bold text-amber-500 dark:text-amber-400 mt-0.5 flex items-center gap-1">
                      <Crown size={8} className="text-amber-500" />
                      {top3[0]?.wins ?? 0} wins
                    </span>
                  </motion.div>
                  <div className="w-full h-[68px] mt-2 rounded-[1.2rem] bg-gradient-to-t from-amber-200 dark:from-amber-500/30 via-amber-100/50 dark:via-amber-500/10 to-transparent border-4 border-amber-200 dark:border-amber-500/30 flex items-center justify-center shadow-[0_4px_0_#d97706]/20">
                    <div className="text-center">
                      <span className="block text-sm font-black text-amber-600 dark:text-amber-300">🏆</span>
                      <span className="block text-[8px] font-black text-amber-500/60 dark:text-amber-400/60 uppercase tracking-wider">{getTrollTitle(1)}</span>
                    </div>
                  </div>
                </motion.div>

                {/* 3rd Place */}
                <motion.div
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.45, type: "spring", stiffness: 180, damping: 14 }}
                  className="flex flex-col items-center flex-1"
                >
                  <motion.div
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="flex flex-col items-center"
                  >
                    <div className="relative mb-1">
                      <div className="w-10 h-10 rounded-[1rem] bg-gradient-to-br from-amber-600 via-orange-500 to-rose-500 border-4 border-amber-400/50 dark:border-amber-700/50 flex items-center justify-center text-lg shadow-[0_3px_0_#b45309] dark:shadow-[0_3px_0_#78350f]">
                        🥉
                      </div>
                      <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-amber-600 rounded-full border-2 border-white dark:border-slate-800 flex items-center justify-center text-[7px] font-black text-white shadow-sm">
                        3
                      </div>
                    </div>
                    <span className="text-[10px] font-black text-orange-600 dark:text-orange-300 uppercase tracking-wider max-w-[65px] truncate">
                      {top3[2]?.name ?? "—"}
                    </span>
                    <span className="text-[8px] font-bold text-slate-400 dark:text-slate-500 mt-0.5 flex items-center gap-1">
                      <Medal size={8} className="text-orange-400" />
                      {top3[2]?.wins ?? 0} wins
                    </span>
                  </motion.div>
                  <div className="w-full h-10 mt-2 rounded-[1rem] bg-gradient-to-t from-orange-100 dark:from-orange-500/15 to-transparent border-4 border-orange-100 dark:border-orange-500/20 flex items-center justify-center">
                    <span className="text-[8px] font-black text-orange-400 dark:text-orange-500 uppercase tracking-wider">3rd</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Rankings List */}
          <div className="relative z-10 flex-1 overflow-y-auto px-5">
            {rest.length > 0 && (
              <div className="flex items-center justify-between mb-3 px-1">
                <h2 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  😈 Rankings
                </h2>
                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500">
                  {entries.length} players · {totalRounds} rounds
                </span>
              </div>
            )}

            <div className="space-y-2">
              {rest.map((entry, idx) => {
                const color = CUTE_COLORS[(entry.rank - 1) % CUTE_COLORS.length];
                const progressPct = (entry.wins / maxWins) * 100;

                return (
                  <motion.div
                    key={entry.name}
                    custom={idx}
                    initial="hidden"
                    animate="visible"
                    variants={entryAnim}
                    whileHover={{ scale: 1.01, y: -1 }}
                    className={`relative p-3 rounded-[1.2rem] bg-white dark:bg-[#12122a] border-4 shadow-sm transition-all ${
                      entry.isYou
                        ? "border-amber-300 dark:border-amber-500/50 bg-amber-50/50 dark:bg-amber-500/5"
                        : "border-slate-100 dark:border-slate-800"
                    }`}
                  >
                    <div className="relative flex items-center gap-3">
                      <div className="relative flex-shrink-0">
                        <div
                          className="w-9 h-9 rounded-[1rem] flex items-center justify-center text-sm border-4 border-white dark:border-slate-800 shadow-[0_3px_0_rgba(0,0,0,0.08)] dark:shadow-[0_3px_0_rgba(0,0,0,0.3)]"
                          style={{ background: color }}
                        >
                          {entry.emoji}
                        </div>
                        <div
                          className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full border-2 border-white dark:border-slate-800 flex items-center justify-center text-[7px] font-black text-white shadow-sm"
                          style={{ background: color }}
                        >
                          {entry.rank}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-slate-800 dark:text-white truncate uppercase tracking-wider">
                            {entry.name}
                          </span>
                          {entry.isYou && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="text-[7px] font-black text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-500/20 px-1.5 py-0.5 rounded-full border-2 border-amber-200 dark:border-amber-500/30 flex-shrink-0"
                            >
                              YOU 😱
                            </motion.span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[8px] font-bold text-slate-400 dark:text-slate-500 uppercase">#{entry.rank}</span>
                          <div className="flex-1 max-w-[100px] h-2 bg-slate-100 dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${progressPct}%` }}
                              transition={{ delay: 0.3 + idx * 0.04, duration: 0.8, ease: "easeOut" }}
                              className="h-full rounded-full relative"
                              style={{ background: `linear-gradient(90deg, ${color}, ${color}88)` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
                        <span className="text-[10px] font-black text-slate-700 dark:text-slate-300" style={{ color }}>
                          {entry.wins}w
                        </span>
                        <span className="text-[7px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          {getTrollLabel(entry.rank + idx)}
                        </span>
                      </div>
                    </div>

                    {entry.rank === 4 && (
                      <motion.div
                        className="absolute -top-2 -right-2"
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <Flame size={14} className="text-orange-500" />
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {rest.length === 0 && entries.length > 3 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider py-8"
              >
                No more rankings yet 😴
              </motion.p>
            )}
          </div>

          {/* Share Button */}
          <div className="relative z-10 px-5 mt-4">
            <motion.button
              whileHover={{ scale: 1.01, translateY: -1 }}
              whileTap={{ scale: 0.99, translateY: 1 }}
              onClick={handleShare}
              className="w-full py-3.5 rounded-[1.2rem] font-black uppercase tracking-wider text-xs flex items-center justify-center gap-2.5 transition-all select-none border-4 bg-[#3b82f6] border-[#2563eb] text-white shadow-[0_5px_0_#2563eb] active:translate-y-[2px] active:shadow-none"
            >
              <Share2 size={16} />
              <span>Share Leaderboard</span>
              <Skull size={14} />
            </motion.button>
          </div>
        </>
      )}

      <div className="h-5" />
    </div>
  );
}
