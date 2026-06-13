"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useEffect, useRef, startTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useGameStore, type AppView } from "@/store/useGameStore";
import { useSession, signOut } from "next-auth/react";
import { soundManager } from "@/components/shared/SoundManager";
import SpinWheel from "@/components/wheel/SpinWheel";
import DiceView from "@/components/dashboard/DiceView";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Users, ArrowLeft, Settings,
  Trophy, History, Share2, LogOut, LogIn, ChevronRight, Pencil, RefreshCw, AlertTriangle, Volume2, VolumeX, Dices, X
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import MobileNav from "@/components/layout/MobileNav";
import HomeView from "@/components/dashboard/HomeView";
import ResultView from "@/components/dashboard/ResultView";
import GroupView from "@/components/dashboard/GroupView";
import SettingsView from "@/components/dashboard/SettingsView";
import LeaderboardView from "@/components/dashboard/LeaderboardView";
import EditProfileModal from "@/components/profile/EditProfileModal";
import GroupSync from "@/components/GroupSync";
import { AVATAR_FROM_COLOR_MAP, AVATAR_TO_COLOR_MAP, getAvatarImageUrl, GROUP_VIBES, getGroupVibeImageUrl, getGroupVibeImage, getGroupVibeById } from "@/constants";

// AVATAR COLORS FOR GROUP SCREEN AND OTHERS
const AVATAR_COLORS = [
  "#ff4081", "#2979ff", "#00c853", "#ff6d00",
  "#6c3bff", "#00bcd4", "#f44336", "#ffd600",
];

export default function WhoPayAppRouter() {
  const participants = useGameStore(s => s.participants);
  const addParticipant = useGameStore(s => s.addParticipant);
  const removeParticipant = useGameStore(s => s.removeParticipant);
  const editParticipant = useGameStore(s => s.editParticipant);
  const isSpinning = useGameStore(s => s.isSpinning);
  const triggerSpin = useGameStore(s => s.triggerSpin);
  const winner = useGameStore(s => s.winner);
  const currentView = useGameStore(s => s.currentView);
  const setView = useGameStore(s => s.setView);
  const groups = useGameStore(s => s.groups);
  const activeGroupId = useGameStore(s => s.activeGroupId);
  const setActiveGroupId = useGameStore(s => s.setActiveGroupId);
  const createGroup = useGameStore(s => s.createGroup);
  const joinGroup = useGameStore(s => s.joinGroup);
  const achievements = useGameStore(s => s.achievements);
  const vibrationEnabled = useGameStore(s => s.vibrationEnabled);
  const spinHistory = useGameStore(s => s.spinHistory);
  const fetchHistory = useGameStore(s => s.fetchHistory);
  const soundEnabled = useGameStore(s => s.soundEnabled);
  const setSoundEnabled = useGameStore(s => s.setSoundEnabled);

  const [newPlayerName, setNewPlayerName] = useState("SnackBoss");
  const [inviteCodeInput, setInviteCodeInput] = useState(["", "", "", "", "", ""]);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupMembers, setNewGroupMembers] = useState<string[]>([]);
  const [vibeSelected, setVibeSelected] = useState("party");
  const { data: session } = useSession();
  const router = useRouter();
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  const editRef = useRef<HTMLInputElement>(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [showEditProfile, setShowEditProfile] = useState(false);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    if (vibrationEnabled && typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(100);
    }
    setTimeout(() => setShowToast(false), 2000);
  };

  // Redirect to Result view if winner is determined
  useEffect(() => {
    if (winner && currentView !== "result") {
      setView("result");
    }
  }, [winner, currentView, setView]);

  // Handle player add
  const handleAddPlayer = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const name = newPlayerName.trim();
    if (!name) return;
    if (name.length > 15) {
      triggerToast("Name is too long!");
      return;
    }
    soundManager.playTick();
    addParticipant(name);
    setNewPlayerName("");
    triggerToast(`Added ${name}!`);
  };

  const handleSpinClick = async () => {
    if (participants.length < 2 || isSpinning) return;
    soundManager.playTick();
    await triggerSpin(session?.user?.name || undefined);
  };

  const activeGroup = groups.find((g) => g.id === activeGroupId) || { id: "", name: "No Group", emoji: "👥", members: participants };

  // Render back button header
  const renderHeader = (title: string, backToView: AppView = "home") => (
    <div className="flex items-center justify-between px-4 py-3 bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border-b border-[#7c3aed]/20 sticky top-0 z-20">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          soundManager.playTick();
          setView(backToView);
        }}
        className="w-9 h-9 rounded-xl bg-white/60 dark:bg-[#1a1a3e]/60 backdrop-blur border border-[#7c3aed]/20 flex items-center justify-center shadow-[0_0_12px_rgba(124,58,237,0.15)]"
        style={{ color: "var(--foreground)" }}
      >
        <ArrowLeft size={16} />
      </motion.button>
      <span className="font-black text-sm bg-gradient-to-r from-[#7c3aed] to-[#ec4899] bg-clip-text text-transparent">{title}</span>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          soundManager.playTick();
          setView("settings");
        }}
        className="w-9 h-9 rounded-xl bg-white/60 dark:bg-[#1a1a3e]/60 backdrop-blur border border-[#7c3aed]/20 flex items-center justify-center shadow-[0_0_12px_rgba(124,58,237,0.15)]"
        style={{ color: "var(--foreground)" }}
      >
        <Settings size={16} />
      </motion.button>
    </div>
  );

  // VIEWS IMPLEMENTATION

  // 1. Home Screen
  const renderHomeView = () => (
    <HomeView />
  );

  // 3. Spin Wheel Screen
  const renderSpinView = () => (
    <div className="flex-1 flex flex-col bg-[#faf8ff] dark:bg-[#0a0a1a] text-gray-900 dark:text-white font-sans h-full relative transition-colors duration-300 pb-16 overflow-y-auto">
      {/* BEGIN: Header */}
      <header className="w-full flex items-center justify-between px-6 py-4 z-10">
        <button
          onClick={() => { soundManager.playTick(); setView("home"); }}
          aria-label="Go back"
          className="w-10 h-10 rounded-[1rem] flex items-center justify-center bg-white dark:bg-[#12122a] border-4 border-slate-100 dark:border-slate-800 shadow-sm text-slate-600 dark:text-white hover:scale-[1.03] active:scale-[0.97] transition-all"
        >
          <ArrowLeft size={18} strokeWidth={3} />
        </button>
        <div className="text-center flex-1 mx-1">
          <h1 className="text-sm md:text-xl font-black uppercase tracking-wider text-[#1D2433] dark:text-white leading-none truncate">
            Spin the Wheel
          </h1>
        </div>
        <button
          onClick={() => { soundManager.playTick(); setSoundEnabled(!soundEnabled); }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-[1rem] border-4 border-slate-100 dark:border-slate-800 bg-white dark:bg-[#12122a] shadow-sm font-black text-[10px] text-slate-700 dark:text-white uppercase tracking-wider hover:scale-[1.03] active:scale-[0.97] transition-all"
        >
          {soundEnabled ? (
            <Volume2 size={13} className="text-black dark:text-white" />
          ) : (
            <VolumeX size={13} className="text-slate-400" />
          )}
          <span>{soundEnabled ? "Sound" : "Muted"}</span>
        </button>
      </header>
      {/* END: Header */}

      <main className="flex-1 w-full max-w-md mx-auto px-5 pt-2 flex flex-col items-center gap-5">
        {/* Active group selector */}
        <div className="relative z-10">
          <div
            ref={triggerRef}
            onClick={() => {
              if (groups.length === 0) return;
              if (!showGroupPicker && triggerRef.current) {
                const rect = triggerRef.current.getBoundingClientRect();
                setDropdownStyle({
                  position: "fixed",
                  left: Math.max(8, Math.min(rect.left + rect.width / 2 - 144, window.innerWidth - 296)),
                  top: rect.bottom + 8,
                });
              }
              setShowGroupPicker(!showGroupPicker);
            }}
            className="px-4 py-2 rounded-full bg-white dark:bg-[#12122a] border-4 border-slate-100 dark:border-slate-800 text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer select-none hover:scale-[1.03] active:scale-[0.97] transition-all"
          >
            {(() => {
              const vibeImg = getGroupVibeImage(activeGroup.emoji);
              const vibe = getGroupVibeById(activeGroup.emoji);
              return vibeImg ? (
                <div className="w-5 h-5 rounded-full overflow-hidden flex-shrink-0" style={{ background: `linear-gradient(135deg, ${vibe?.fromColor || "#a855f7"}, ${vibe?.toColor || "#3b82f6"})` }}>
                  <img src={vibeImg} alt="" className="w-full h-full object-cover" />
                </div>
              ) : (
                <span>👥</span>
              );
            })()}
            <span>{activeGroup.name}</span>
            <span className="text-[9px] text-black/50 dark:text-white/50 flex items-center gap-1">({participants.length}) <svg className={`w-4 h-4 transition-transform duration-300 ease-in-out ${showGroupPicker ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/></svg></span>
          </div>
          {showGroupPicker && groups.length > 0 && typeof document !== "undefined" && createPortal(
            <div className="fixed inset-0 z-[100]" onClick={() => setShowGroupPicker(false)}>
              <div
                style={dropdownStyle}
                className="w-72 bg-white dark:bg-[#12122a] rounded-2xl border-2 border-slate-200 dark:border-slate-700 overflow-hidden shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">Switch Group</span>
                  <button onClick={() => setShowGroupPicker(false)} className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeWidth="3"/></svg>
                  </button>
                </div>
                {groups.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => { soundManager.playTick(); setActiveGroupId(g.id); setShowGroupPicker(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                      g.id === activeGroupId ? "bg-blue-50 dark:bg-blue-900/20" : ""
                    }`}
                  >
                    {(() => {
                      const vibeImg = getGroupVibeImage(g.emoji);
                      const vibe = getGroupVibeById(g.emoji);
                      return vibeImg ? (
                        <div className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0" style={{ background: `linear-gradient(135deg, ${vibe?.fromColor || "#a855f7"}, ${vibe?.toColor || "#3b82f6"})` }}>
                          <img src={vibeImg} alt="" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <span className="text-lg">{g.emoji}</span>
                      );
                    })()}
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate block">{g.name}</span>
                      <span className="text-[10px] text-slate-400">{g.members.length} members</span>
                    </div>
                    {g.id === activeGroupId && (
                      <svg className="w-4 h-4 text-blue-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                    )}
                  </button>
                ))}
              </div>
            </div>,
            document.body
          )}
        </div>

        {/* BEGIN: Wheel Display Area */}
        <div className="w-full flex flex-col items-center relative">
          <div className="relative w-full min-h-[320px] flex items-center justify-center py-6 overflow-visible">
            <div className="w-full flex items-center justify-center">
              <SpinWheel />
            </div>
          </div>

          {/* Spin Button */}
          <motion.button
            whileHover={isSpinning || participants.length < 2 ? {} : { scale: 1.01, translateY: -1 }}
            whileTap={isSpinning || participants.length < 2 ? {} : { scale: 0.99, translateY: 1 }}
            onClick={handleSpinClick}
            disabled={isSpinning || participants.length < 2}
            className="w-full py-4 rounded-[1.2rem] font-black uppercase tracking-wider text-sm flex items-center justify-center gap-2.5 transition-all select-none border-4"
            style={
              isSpinning || participants.length < 2
                ? {
                    background: "var(--accent-light)",
                    color: "var(--text-muted)",
                    borderColor: "transparent",
                    cursor: "not-allowed",
                    boxShadow: "none"
                  }
                : {
                    background: "#3b82f6",
                    borderColor: "#2563eb",
                    color: "#ffffff",
                    boxShadow: "0 6px 0 #2563eb"
                  }
            }
          >
            {isSpinning ? (
              <span className="flex items-center gap-2.5">
                <span className="w-5 h-5 border-2.5 border-t-transparent border-white rounded-full animate-spin" />
                Spinning...
              </span>
            ) : (
              <>
                <Dices size={20} className="animate-bounce" />
                Spin the Wheel
              </>
            )}
          </motion.button>
        </div>
        {/* END: Wheel Display Area */}

        {/* BEGIN: Name Addition / Squad Members */}
        <div className="w-full flex flex-col gap-3.5 z-10">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Users size={14} />
              <span>Squad Members ({participants.length})</span>
            </h3>
          </div>

          <form onSubmit={handleAddPlayer} className="w-full flex gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder="Add friend to squad..."
                maxLength={15}
                className="w-full pl-10 pr-4 py-3.5 rounded-[1.2rem] border-4 border-blue-200 dark:border-blue-800 bg-white dark:bg-[#12122a] text-xs font-black text-slate-800 dark:text-white outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-all"
              />
              <Users size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-400" />
            </div>
            <button
              type="submit"
              className="px-5 py-3.5 rounded-[1.2rem] bg-[#3b82f6] text-white text-xs font-black uppercase tracking-wider border-4 border-[#2563eb] shadow-[0_4px_0_#2563eb] active:translate-y-[2px] active:shadow-none hover:-translate-y-[1px] transition-all select-none flex items-center gap-1.5"
            >
              <Plus size={14} /> Add
            </button>
          </form>

          {participants.length === 0 ? (
            <div className="p-6 rounded-2xl border-4 border-dashed border-slate-100 dark:border-slate-800 bg-white/30 dark:bg-white/5 flex flex-col items-center justify-center text-center">
              <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-0.5">Your squad is empty!</p>
              <p className="text-[9px] font-black uppercase text-slate-400/60 tracking-wider">Add names above to spin.</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 justify-center max-h-36 overflow-y-auto p-2 bg-white/40 dark:bg-white/5 border-4 border-slate-100 dark:border-slate-800 rounded-[1.8rem]">
              {participants.map((player, idx) => (
                editingIndex === idx ? (
                  <div key={idx} className="flex items-center gap-1 pl-3 pr-1 py-1 rounded-full bg-white dark:bg-[#12122a] border-2 border-blue-400 dark:border-blue-500 shadow-sm">
                    <input
                      ref={editRef}
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          if (editValue.trim()) editParticipant(idx, editValue);
                          setEditingIndex(null);
                        }
                        if (e.key === "Escape") setEditingIndex(null);
                      }}
                      className="w-20 text-[10px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 bg-transparent outline-none border-none p-0"
                      autoFocus
                    />
                    <button type="button" onClick={() => { if (editValue.trim()) editParticipant(idx, editValue); setEditingIndex(null); }}
                      className="w-5 h-5 rounded-full flex items-center justify-center bg-blue-100 dark:bg-blue-500/20 text-blue-500 hover:bg-blue-200 dark:hover:bg-blue-500/30 transition-colors"
                    >
                      <span className="text-[9px]">✓</span>
                    </button>
                    <button type="button" onClick={() => setEditingIndex(null)}
                      className="w-5 h-5 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-500 transition-colors"
                    >
                      <X size={10} strokeWidth={3} />
                    </button>
                  </div>
                ) : (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-1 pl-3 pr-1.5 py-1.5 rounded-full bg-white dark:bg-[#12122a] border-2 border-slate-100 dark:border-slate-800 shadow-sm text-[10px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-200"
                  >
                    <span>{player}</span>
                    {session && (
                      <button type="button" onClick={() => { setEditingIndex(idx); setEditValue(player); setTimeout(() => editRef.current?.focus(), 0); }}
                        className="w-4 h-4 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/20 transition-colors"
                      >
                        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => { soundManager.playTick(); removeParticipant(idx); }}
                      aria-label={`Remove ${player}`}
                      className="w-5 h-5 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-850 hover:bg-red-50 dark:hover:bg-red-950/40 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <X size={10} strokeWidth={3} />
                    </button>
                  </motion.div>
                )
              ))}
            </div>
          )}

          {participants.length < 2 && (
            <p className="text-[10px] font-black uppercase tracking-widest text-center text-red-500 animate-pulse mt-1 select-none">
              ⚠️ Add at least 2 friends to spin the wheel!
            </p>
          )}
        </div>
        {/* END: Name Addition / Squad Members */}
      </main>
    </div>
  );

  // 4. Roll Dice Screen
  const renderDiceView = () => (
    <DiceView />
  );

  // 5. Dice Modes Guide
  const renderDiceModesView = () => (
    <div className="flex-1 flex flex-col bg-[#f5f0ff] dark:bg-[#0a0a1a]">
      {renderHeader("Dice Modes", "dice")}
      <div className="flex-1 p-4 space-y-3 overflow-y-auto">
        {[
          { title: "Classic Dice", desc: "One random person pays. Decide by rolling two dice, the sum determines the index of the payer.", icon: "🎲", color: "#7c3aed" },
          { title: "Double Dice", desc: "Two unlucky people pay. We roll and select two separate winners to split the bill in half.", icon: "👥", color: "#2979ff" },
          { title: "Lucky Escape", desc: "One person escapes! The chosen rolled player is flagged as escaped, and the remaining players spin.", icon: "🍀", color: "#00c853" },
          { title: "Chaos Dice", desc: "Unexpected crazy rules. Rolled sum determines if everyone splits (except one), or if someone pays double!", icon: "😈", color: "#ff6d00" },
          { title: "Elimination", desc: "Gradually eliminate players from the list one by one each round until only one payer remains.", icon: "💀", color: "#ec4899" },
          { title: "Troll Dice", desc: "Ultimate chaos mode. Rerolling triggers, custom penalties, and extreme bill doubling challenges.", icon: "👾", color: "#f44336" },
        ].map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.08 }}
            className="p-4 rounded-2xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20 flex gap-4 items-start shadow-[0_0_12px_rgba(124,58,237,0.08)]"
            style={{ borderLeft: `4px solid ${item.color}` }}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/60 to-white/20 dark:from-[#1a1a3e] dark:to-[#12122a] border border-[#7c3aed]/10 flex items-center justify-center text-xl flex-shrink-0 shadow-inner">
              {item.icon}
            </div>
            <div>
              <h3 className="font-black text-xs text-[var(--foreground)]">{item.title}</h3>
              <p className="text-[10px] font-semibold text-[#7c3aed]/60 mt-1 leading-relaxed">{item.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  // 6. Result Screen
  const renderResultView = () => (
    <ResultView />
  );

  // 7. Group Screen
  const renderGroupView = () => (
    <GroupView />
  );

  // 8. Troll Corner (commented out)
  // const renderTrollView = () => null;

  // 9. History Screen
  const [historyTab, setHistoryTab] = useState<"spin" | "dice">("spin");
  const [historyLoading, setHistoryLoading] = useState(false);

  const loadHistory = async () => {
    setHistoryLoading(true);
    await fetchHistory();
    setHistoryLoading(false);
  };

  useEffect(() => {
    startTransition(() => setHistoryLoading(true));
    fetchHistory().finally(() => startTransition(() => setHistoryLoading(false)));
  }, [fetchHistory, session]);

  const getInitials = (name: string) =>
    name.replace(/\p{Emoji}/gu, "").trim().split(" ").map((w) => w[0] ?? "").join("").slice(0, 2).toUpperCase() || "?";

  const formatTime = (iso: string) => {
    try { return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }
    catch { return "Just now"; }
  };

  const formatDate = (iso: string) => {
    try { return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric" }); }
    catch { return ""; }
  };

  const filteredHistory = spinHistory.filter((s) => (s.type || "spin") === historyTab);

  const renderHistoryView = () => {
    if (!session) {
      return (
        <div className="flex-1 flex flex-col bg-[#faf8ff] dark:bg-[#0a0a1a] pb-16 relative">
          <header className="flex items-center justify-between px-6 py-8">
            <div className="w-10 h-10" />
            <div className="flex items-center space-x-2">
              <h1 className="text-xl md:text-2xl font-bold text-[#3b82f6] tracking-tight">History</h1>
              <div className="w-3 h-3 rounded-full bg-[#3b82f6] shadow-sm" />
            </div>
            <div className="w-10 h-10" />
          </header>
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <div className="w-20 h-20 rounded-full bg-slate-50 dark:bg-[#1a1a3e]/50 border-2 border-dashed border-slate-200 dark:border-[#3b82f6]/20 flex items-center justify-center mb-8">
              <History size={40} className="text-slate-300 dark:text-white/30" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white mb-3">Sign in to view</h2>
            <p className="text-slate-400 font-medium text-sm max-w-xs mb-8">
              Your spin history and activity will appear here once you sign in.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { soundManager.playTick(); router.push("/signin"); }}
              className="px-10 py-4 bg-[#3b82f6] text-white font-bold rounded-2xl shadow-lg shadow-blue-200 dark:shadow-[#3b82f6]/30 transition-transform flex items-center gap-3"
            >
              <LogIn size={20} />
              <span>Sign in</span>
            </motion.button>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-blue-50/50 to-transparent dark:from-[#3b82f6]/5 -z-10 opacity-60 pointer-events-none" />
        </div>
      );
    }
    return (
    <div className="flex-1 flex flex-col bg-[#faf8ff] dark:bg-[#0a0a1a] pb-16 relative">
      <header className="flex items-center justify-between px-6 py-8">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => { soundManager.playTick(); setView("home"); }}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-white dark:bg-[#1a1a3e] shadow-[0_10px_25px_-5px_rgba(59,130,246,0.1)] text-slate-500 hover:text-[#3b82f6] transition-colors"
        >
          <ArrowLeft size={20} />
        </motion.button>
        <div className="flex items-center space-x-2">
          <h1 className="text-xl md:text-2xl font-bold text-[#3b82f6] tracking-tight">History</h1>
          <div className="w-3 h-3 rounded-full bg-[#3b82f6] shadow-sm" />
        </div>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => { soundManager.playTick(); setView("settings"); }}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-white dark:bg-[#1a1a3e] shadow-[0_10px_25px_-5px_rgba(59,130,246,0.1)] text-slate-500 hover:text-[#3b82f6] transition-colors"
        >
          <Settings size={20} />
        </motion.button>
      </header>

      <section className="px-5 md:px-10 flex-1 pb-10">
        <div className="bg-white dark:bg-[#12122a]/80 rounded-[40px] md:rounded-[48px] border border-blue-50 dark:border-[#3b82f6]/20 p-6 md:p-10 min-h-[500px] flex flex-col transition-all shadow-[0_0_40px_rgba(59,130,246,0.05)]">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <div className="w-12 h-12 bg-blue-50 dark:bg-[#3b82f6]/10 rounded-2xl flex items-center justify-center text-[#3b82f6] shadow-sm border border-blue-100 dark:border-[#3b82f6]/20 shrink-0">
                <History size={24} />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-800 dark:text-white leading-tight">History</h2>
                <p className="text-xs font-medium text-slate-400">Recent rounds and activities</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={loadHistory}
              className="flex items-center space-x-2 bg-blue-50 dark:bg-[#3b82f6]/10 px-5 py-2.5 rounded-2xl text-[#3b82f6] hover:bg-blue-100 dark:hover:bg-[#3b82f6]/20 transition-colors w-full sm:w-auto justify-center group"
            >
              <RefreshCw size={16} className={`transition-transform duration-500 ${historyLoading ? "animate-spin" : "group-hover:rotate-180"}`} />
              <span className="text-sm font-bold">{historyLoading ? "Loading..." : "Refresh"}</span>
            </motion.button>
          </div>

          <div className="bg-blue-50/50 dark:bg-[#1a1a3e]/50 p-1.5 rounded-[32px] flex items-center mb-8 max-w-xl mx-auto w-full">
            <button
              onClick={() => setHistoryTab("spin")}
              className={`flex-1 py-4 px-6 rounded-[28px] flex items-center justify-center space-x-2 transition-all active:scale-95 ${
                historyTab === "spin"
                  ? "bg-gradient-to-r from-[#3b82f6] to-[#2563eb] text-white shadow-lg shadow-blue-200 dark:shadow-[#3b82f6]/30"
                  : "text-slate-400 hover:bg-white/50 dark:hover:bg-white/5"
              }`}
            >
              <span className="text-xl">🎡</span>
              <span className="font-bold text-sm md:text-base">Spin Wheel</span>
            </button>
            <button
              onClick={() => setHistoryTab("dice")}
              className={`flex-1 py-4 px-6 rounded-[28px] flex items-center justify-center space-x-2 transition-all active:scale-95 ${
                historyTab === "dice"
                  ? "bg-gradient-to-r from-[#3b82f6] to-[#2563eb] text-white shadow-lg shadow-blue-200 dark:shadow-[#3b82f6]/30"
                  : "text-slate-400 hover:bg-white/50 dark:hover:bg-white/5"
              }`}
            >
              <span className="text-xl opacity-70">🎲</span>
              <span className="font-bold text-sm md:text-base">Dice Rolls</span>
            </button>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto max-h-[400px] pr-1">
            {filteredHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center px-4 max-w-md mx-auto w-full py-16">
                <motion.div
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-20 h-20 rounded-full bg-slate-50 dark:bg-[#1a1a3e]/50 border-2 border-dashed border-slate-200 dark:border-[#3b82f6]/20 flex items-center justify-center mb-8"
                >
                  <AlertTriangle size={40} className="text-slate-300 dark:text-white/30" />
                </motion.div>
                <h3 className="text-slate-800 dark:text-white font-bold text-xl mb-3">No rounds yet!</h3>
                <p className="text-slate-400 text-sm md:text-base font-medium leading-relaxed">
                  {historyTab === "spin"
                    ? "Your recent activity will appear here once you start playing. Spin the wheel to get started."
                    : "Roll the dice to see your history here."}
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { soundManager.playTick(); setView("home"); }}
                  className="mt-8 px-8 py-3.5 bg-[#3b82f6] text-white font-bold rounded-2xl shadow-lg shadow-blue-100 dark:shadow-[#3b82f6]/30 transition-transform"
                >
                  Try a spin now
                </motion.button>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {filteredHistory.map((spin, idx) => {
                  const color = AVATAR_COLORS[idx % AVATAR_COLORS.length];
                  const initials = getInitials(spin.winner);
                  return (
                    <motion.div
                      key={spin.id || idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18, delay: idx * 0.04 }}
                      className="flex items-center gap-3 p-4 rounded-2xl bg-blue-50/30 dark:bg-[#1a1a3e]/30 border border-blue-100/50 dark:border-[#3b82f6]/10"
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                        style={{ background: color }}
                      >
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-black text-sm text-slate-800 dark:text-white truncate">
                            {spin.winner}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            spin.type === "dice"
                              ? "bg-orange-100 dark:bg-orange-900/30 text-orange-500"
                              : "bg-green-100 dark:bg-green-900/30 text-green-500"
                          }`}>
                            {spin.type === "dice" ? "🎲 Dice" : "Paid"}
                          </span>
                        </div>
                        <p className="text-[11px] font-semibold text-slate-400 truncate max-w-[240px]">
                          {spin.type === "dice" && spin.dice1 !== undefined && spin.dice2 !== undefined
                            ? `Rolled ${spin.dice1} + ${spin.dice2} = ${spin.dice1 + spin.dice2} · (${spin.participants.slice(0, 3).join(", ")}${spin.participants.length > 3 ? "…" : ""})`
                            : spin.participants.slice(0, 4).join(", ")}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-[10px] font-bold text-slate-400">{formatTime(spin.createdAt)}</p>
                        <p className="text-[9px] font-semibold text-slate-300">{formatDate(spin.createdAt)}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>

          {filteredHistory.length > 0 && (
            <div className="mt-4 pt-4 flex items-center justify-between text-[10px] font-bold text-slate-400 border-t border-blue-100/50 dark:border-[#3b82f6]/10">
              <div className="flex items-center gap-1">
                <History size={11} />
                <span>{filteredHistory.length} rounds</span>
              </div>
              <span className="text-[#00c853]">● Live</span>
            </div>
          )}
        </div>
      </section>

      <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-blue-50/50 to-transparent dark:from-[#3b82f6]/5 -z-10 opacity-60 pointer-events-none" />
    </div>
  );
  };

  // 10. Leaderboard
  const renderLeaderboardView = () => <LeaderboardView />;

  // 11. Profile
  const renderProfileView = () => {
    const avatarStyleId = session?.user?.avatarStyle;
    const fromColor = AVATAR_FROM_COLOR_MAP[avatarStyleId || ""] || AVATAR_FROM_COLOR_MAP["purple-blue"];
    const toColor = AVATAR_TO_COLOR_MAP[avatarStyleId || ""] || AVATAR_TO_COLOR_MAP["purple-blue"];

    return (
      <div className="flex-1 flex flex-col bg-[#faf8ff] dark:bg-[#0a0a1a] pb-16">
        {/* Fixed Top App Bar */}
        <div className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 py-4 bg-transparent">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => { soundManager.playTick(); setView("home"); }}
            className="w-10 h-10 flex items-center justify-center bg-white/20 backdrop-blur-md rounded-full text-white active:scale-95 transition-all"
          >
            <ArrowLeft size={20} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              const text = "Check out my PaySpin profile! 🎲💸";
              if (navigator.share) navigator.share({ title: "PaySpin Profile", text }).catch(() => {});
              else navigator.clipboard?.writeText(text).then(() => triggerToast("Profile link copied!"));
            }}
            className="w-10 h-10 flex items-center justify-center bg-white/20 backdrop-blur-md rounded-full text-white active:scale-95 transition-all"
          >
            <Share2 size={20} />
          </motion.button>
        </div>

        {/* Header Section */}
        <section className="relative pt-16 pb-24 overflow-hidden bg-gradient-to-br from-[#831ada] to-[#4a90e2]">
          <div className="absolute bottom-0 left-0 w-full">
            <svg className="w-full h-auto translate-y-0.5" viewBox="0 0 1440 320">
              <path d="M0,160L48,176C96,192,192,224,288,229.3C384,235,480,213,576,181.3C672,149,768,107,864,112C960,117,1056,171,1152,181.3C1248,192,1344,160,1392,144L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z" fill="#faf8ff" fillOpacity="1" />
            </svg>
          </div>
          <div className="relative z-10 flex flex-col items-center text-center px-6 pt-4">
            <div className="relative mb-4">
              <div className="w-28 h-28 rounded-full border-4 border-white shadow-lg overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${fromColor}, ${toColor})` }}>
                {avatarStyleId ? (
                  <img alt="Avatar" className="w-full h-full object-cover" src={getAvatarImageUrl(avatarStyleId)} />
                ) : session?.user?.image ? (
                  <img alt={session.user.name || "SnackBoss"} className="w-full h-full object-cover" src={session.user.image} />
                ) : (
                  <img alt="Avatar" className="w-full h-full object-cover" src={getAvatarImageUrl(avatarStyleId)} />
                )}
              </div>
              {session && (
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => { soundManager.playTick(); setShowEditProfile(true); }}
                  className="absolute bottom-0 right-0 bg-[#283044] text-white p-1.5 rounded-full border-2 border-white shadow-sm cursor-pointer"
                >
                  <Pencil size={16} />
                </motion.div>
              )}
            </div>
            <h1 className="text-white font-bold text-2xl mb-1">{session?.user?.name || "SnackBoss"}</h1>
            <p className="text-white/70 text-base mb-3">{session?.user?.email || ""}</p>
            {session && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { soundManager.playTick(); setShowEditProfile(true); }}
                className="px-5 py-2 bg-white/20 hover:bg-white/30 text-white font-bold text-sm rounded-xl backdrop-blur-sm border border-white/30 transition-all flex items-center gap-2"
              >
                <Pencil size={14} />
                Edit Profile
              </motion.button>
            )}
          </div>
        </section>

        {/* Stats Section (Overlapping) */}
        <section className="px-6 -mt-8 relative z-20 mb-8">
          {(() => {
            const totalRounds = spinHistory.length;
            const totalPaid = spinHistory.filter((s) => s.winner === s.spinnerName).length;
            const totalWon = totalRounds - totalPaid;
            return (
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Rounds", value: String(totalRounds) },
              { label: "Won", value: String(totalWon) },
              { label: "Paid Bills", value: `$${totalPaid * 27}` },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white dark:bg-[#1a1a3e] p-4 rounded-xl shadow-sm text-center flex flex-col items-center justify-center border border-black/5 dark:border-white/5"
              >
                <span className="text-[#131b2e] dark:text-white font-bold text-2xl">{stat.value}</span>
                <span className="text-[#737686] dark:text-white/50 text-xs font-medium">{stat.label}</span>
              </motion.div>
            ))}
          </div>
        );
      })()}
        </section>

        {/* Menu Section */}
        <section className="px-6 space-y-3">
          <div className="bg-white dark:bg-[#1a1a3e] rounded-xl shadow-sm border border-black/5 dark:border-white/5 overflow-hidden">
            {[
              { label: "Edit Profile", icon: Pencil, action: () => setShowEditProfile(true) },
              { label: "My Groups", icon: Users, action: () => setView("group") },
              { label: "History", icon: History, action: () => setView("history") },
              { label: "Achievements", icon: Trophy, action: () => setView("achievements") },
            ].map((item, idx) => (
              <motion.button
                key={idx}
                whileTap={{ scale: 0.98 }}
                onClick={() => { soundManager.playTick(); item.action(); }}
                className="w-full flex items-center justify-between p-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors border-b border-black/5 dark:border-white/5 last:border-b-0"
              >
                <div className="flex items-center gap-4">
                  <item.icon size={20} className="text-[#131b2e] dark:text-white" />
                  <span className="font-medium text-[#131b2e] dark:text-white">{item.label}</span>
                </div>
                <ChevronRight size={20} className="text-[#737686]" />
              </motion.button>
            ))}
          </div>

        {/* Badges Section */}
        <section className="px-6 mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#131b2e] dark:text-white uppercase tracking-wider">Badges</h3>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => { soundManager.playTick(); setView("achievements"); }}
              className="text-xs font-bold text-[#3b82f6] hover:underline"
            >
              View all
            </motion.button>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {achievements.slice(0, 8).map((ach) => (
              <motion.div
                key={ach.id}
                whileHover={{ scale: 1.05 }}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                  ach.unlocked
                    ? "bg-gradient-to-b from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-800/10 border border-amber-200 dark:border-amber-700/30"
                    : "bg-slate-50 dark:bg-[#1a1a3e]/50 border border-slate-100 dark:border-white/5 opacity-50"
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${
                  ach.unlocked ? "" : "grayscale"
                }`}>
                  <img src={ach.icon} alt={ach.title} className="w-full h-full object-contain" />
                </div>
                <span className={`text-[8px] font-bold text-center leading-tight ${
                  ach.unlocked ? "text-amber-800 dark:text-amber-200" : "text-slate-400 dark:text-slate-600"
                }`}>
                  {ach.title}
                </span>
              </motion.div>
            ))}
          </div>
        </section>

          {session ? (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { soundManager.playTick(); signOut({ callbackUrl: "/" }); }}
              className="w-full mt-8 flex items-center justify-center gap-2 p-4 text-red-500 font-bold rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
            >
              <LogOut size={20} />
              <span>Log out</span>
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { soundManager.playTick(); router.push("/signin"); }}
              className="w-full mt-8 flex items-center justify-center gap-2 p-4 text-blue-500 font-bold rounded-xl hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
            >
              <LogIn size={20} />
              <span>Sign in</span>
            </motion.button>
          )}
        </section>
      </div>
    );
  };

  // 12. Achievements
  const renderAchievementsView = () => {
    if (!session) {
      return (
        <div className="flex-1 flex flex-col bg-[#eff6ff] dark:bg-[#0a0a1a] pb-16">
          <div className="flex items-center justify-between px-4 py-3 bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border-b border-blue-100 dark:border-[#3b82f6]/20 z-20">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => { soundManager.playTick(); setView("home"); }}
              className="w-9 h-9 rounded-xl bg-white/60 dark:bg-[#1a1a3e]/60 backdrop-blur border border-blue-100 dark:border-[#3b82f6]/20 flex items-center justify-center shadow-sm"
              style={{ color: "var(--foreground)" }}
            >
              <ArrowLeft size={16} />
            </motion.button>
            <span className="font-black text-sm text-slate-900 dark:text-white">Achievements 🏅</span>
            <div className="w-9" />
          </div>
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <motion.div
              animate={{ y: [0, -8, 0], scale: [1, 1.05, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="text-6xl mb-6"
            >
              🔒
            </motion.div>
            <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">Sign in to unlock</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 max-w-xs">
              Create an account or sign in to track your achievements and compete on the leaderboard.
            </p>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => router.push("/signin")}
              className="px-8 py-3.5 rounded-[1.2rem] bg-gradient-to-r from-blue-500 to-blue-700 text-white font-black text-sm tracking-wider shadow-lg shadow-blue-500/20 border-4 border-blue-800 active:translate-y-[2px] transition-all"
            >
              Sign In
            </motion.button>
          </div>
        </div>
      );
    }

    return (
    <div className="flex-1 flex flex-col bg-[#eff6ff] dark:bg-[#0a0a1a] pb-16">
      <div className="flex items-center justify-between px-4 py-3 bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border-b border-blue-100 dark:border-[#3b82f6]/20 sticky top-0 z-20">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => { soundManager.playTick(); setView("home"); }}
          className="w-9 h-9 rounded-xl bg-white/60 dark:bg-[#1a1a3e]/60 backdrop-blur border border-blue-100 dark:border-[#3b82f6]/20 flex items-center justify-center shadow-sm"
          style={{ color: "var(--foreground)" }}
        >
          <ArrowLeft size={16} />
        </motion.button>
        <span className="font-black text-sm text-slate-900 dark:text-white">Achievements 🏅</span>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => { soundManager.playTick(); setView("settings"); }}
          className="w-9 h-9 rounded-xl bg-white/60 dark:bg-[#1a1a3e]/60 backdrop-blur border border-blue-100 dark:border-[#3b82f6]/20 flex items-center justify-center shadow-sm"
          style={{ color: "var(--foreground)" }}
        >
          <Settings size={16} />
        </motion.button>
      </div>
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        <div className="grid grid-cols-2 gap-2">
          {achievements.map((ach) => (
            <motion.div
              key={ach.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`p-2 rounded-2xl flex flex-col items-center text-center relative backdrop-blur-xl border border-[#3b82f6]/30 ${
                ach.unlocked
                  ? "bg-white/70 dark:bg-[#12122a]/80 shadow-[0_0_20px_rgba(59,130,246,0.1)]"
                  : "bg-white/40 dark:bg-[#12122a]/50 opacity-60 grayscale"
              }`}
            >
              {ach.unlocked && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-gradient-to-r from-[#00c853] to-[#00e676] flex items-center justify-center text-[8px] text-white shadow-[0_0_8px_rgba(0,200,83,0.3)]"
                >
                  ✓
                </motion.span>
              )}
              <img src={ach.icon} alt={ach.title} className="w-32 h-32 object-contain my-1" />
              <h4 className="text-[11px] font-black text-[var(--foreground)] truncate w-full">{ach.title}</h4>
              <p className="text-[8px] text-[#3b82f6]/50 font-semibold mt-0.5 leading-relaxed">{ach.desc}</p>
              <span className="text-[9px] font-black text-[#3b82f6] mt-2 bg-[#3b82f6]/5 px-2 py-0.5 rounded border border-[#3b82f6]/20">
                {ach.progress}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
  };

  // 13. Create Group Screen
  const [customMemberInput, setCustomMemberInput] = useState("");
  const [showGroupPicker, setShowGroupPicker] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const triggerRef = useRef<HTMLDivElement>(null);

  const handleAddCustomMember = () => {
    const name = customMemberInput.trim();
    if (!name) return;
    if (name.length > 15) { triggerToast("Name too long (max 15)!"); return; }
    if (newGroupMembers.includes(name)) { triggerToast("Already added!"); return; }
    setNewGroupMembers([...newGroupMembers, name]);
    setCustomMemberInput("");
  };

  const renderCreateGroupView = () => (
    <div className="flex-1 flex flex-col min-h-0 bg-[#f5f0ff] dark:bg-[#0a0a1a]">
      {/* Custom header with black text */}
      <div className="flex items-center justify-between px-6 py-4 bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border-b border-[#7c3aed]/20 z-20">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => { soundManager.playTick(); setView("group"); }}
          className="w-10 h-10 rounded-[1rem] border-4 border-slate-100 dark:border-slate-800 flex items-center justify-center bg-white dark:bg-[#12122a] shadow-sm text-slate-600 dark:text-white hover:scale-[1.03] active:scale-[0.97] transition-all"
        >
          <ArrowLeft size={18} strokeWidth={3} />
        </motion.button>
        <h1 className="text-lg font-black text-slate-800 dark:text-white tracking-tight">Create Group</h1>
        <div className="w-10" />
      </div>

      <div className="flex-1 p-5 space-y-5 overflow-y-auto min-h-0">
        {/* Group Name Card */}
        <div className="bg-white dark:bg-[#12122a] rounded-[1.8rem] border-4 border-slate-100 dark:border-slate-800 p-5 space-y-5 shadow-sm">
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"/></svg>
              Group Name
            </label>
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="e.g. Weekend Squad"
              className="w-full px-4 py-3.5 rounded-[1.2rem] border-4 border-slate-100 dark:border-slate-800 bg-white dark:bg-[#12122a] text-sm font-black text-slate-800 dark:text-white outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-all"
            />
          </div>

          {/* Group Vibe */}
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"/></svg>
              Group Vibe
            </label>
            <div className="grid grid-cols-5 gap-2 select-none">
              {GROUP_VIBES.map((vibe) => (
                <motion.button
                  key={vibe.id}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setVibeSelected(vibe.id)}
                  className={`relative aspect-square rounded-[1.2rem] overflow-hidden transition-all border-4 flex items-center justify-center ${
                    vibeSelected === vibe.id
                      ? "bg-blue-50 dark:bg-blue-900/20 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.15)] scale-105"
                      : "bg-white dark:bg-[#1a1a3e] border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700"
                  }`}
                  style={{ background: `linear-gradient(135deg, ${vibe.fromColor}, ${vibe.toColor})` }}
                >
                  <img
                    src={getGroupVibeImageUrl(vibe.id)}
                    alt={vibe.label}
                    className="w-full h-full object-cover"
                  />
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Add Members Card */}
        <div className="bg-white dark:bg-[#12122a] rounded-[1.8rem] border-4 border-slate-100 dark:border-slate-800 p-5 space-y-4 shadow-sm">
          <div className="flex items-center gap-2">
            <label className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"/></svg>
              Add Members
            </label>
            <span className="text-[10px] font-black text-slate-400 ml-auto">{newGroupMembers.length} selected</span>
          </div>

          {/* Custom name input */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                value={customMemberInput}
                onChange={(e) => setCustomMemberInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleAddCustomMember(); }}
                placeholder="Enter name..."
                maxLength={15}
                className="w-full pl-10 pr-4 py-3.5 rounded-[1.2rem] border-4 border-slate-100 dark:border-slate-800 bg-white dark:bg-[#12122a] text-sm font-black text-slate-800 dark:text-white outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-all"
              />
              <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"/></svg>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleAddCustomMember}
              className="px-5 py-3.5 rounded-[1.2rem] bg-blue-600 text-white font-black text-xs uppercase tracking-wider border-4 border-blue-800 shadow-[0_4px_0_#1e40af] active:translate-y-[2px] active:shadow-none hover:-translate-y-[1px] transition-all select-none"
            >
              Add
            </motion.button>
          </div>

          {/* Quick select from existing participants */}
          {participants.length > 0 && (
            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-2">Quick Add from Squad</p>
              <div className="flex flex-wrap gap-1.5">
                {participants.map((m) => {
                  const isAdded = newGroupMembers.includes(m);
                  return (
                    <motion.button
                      key={m}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        if (isAdded) {
                          setNewGroupMembers(newGroupMembers.filter((item) => item !== m));
                        } else {
                          setNewGroupMembers([...newGroupMembers, m]);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-black border-2 transition-all ${
                        isAdded
                          ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                          : "bg-white dark:bg-[#1a1a3e] border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-300 dark:hover:border-blue-700"
                      }`}
                    >
                      {m} {isAdded ? "✓" : "+"}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected members list */}
          {newGroupMembers.length > 0 && (
            <div className="bg-blue-50/50 dark:bg-blue-900/10 rounded-[1.2rem] border-2 border-blue-100 dark:border-blue-900/30 p-3">
              <div className="flex flex-wrap gap-1.5">
                {newGroupMembers.map((m) => (
                  <div
                    key={m}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white dark:bg-[#1a1a3e] border-2 border-blue-200 dark:border-blue-800 text-[11px] font-black text-blue-700 dark:text-blue-300 shadow-sm"
                  >
                    {m}
                    <button
                      onClick={() => setNewGroupMembers(newGroupMembers.filter((item) => item !== m))}
                      className="ml-0.5 w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-800 hover:bg-red-200 dark:hover:bg-red-900/50 flex items-center justify-center transition-colors"
                    >
                      <svg className="w-2.5 h-2.5 text-blue-600 dark:text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeWidth="3"/></svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Create Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            if (!newGroupName.trim()) {
              triggerToast("Enter group name!");
              return;
            }
            if (newGroupMembers.length < 2) {
              triggerToast("Select at least 2 members!");
              return;
            }
            createGroup(newGroupName.trim(), newGroupMembers, vibeSelected);
            triggerToast("Created new group!");
            setNewGroupMembers([]);
            setNewGroupName("");
            setVibeSelected("party");
            setView("group");
          }}
          className="w-full py-4 rounded-[1.2rem] bg-blue-600 text-white font-black text-sm uppercase tracking-wider border-4 border-blue-800 shadow-[0_6px_0_#1e40af] active:translate-y-[2px] active:shadow-none hover:-translate-y-[1px] transition-all select-none flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 5v14m-7-7h14" strokeLinecap="round" strokeWidth="3"/></svg>
          Create Group
        </motion.button>
      </div>
    </div>
  );

  // 14. Join Group Screen
  const renderJoinGroupView = () => (
    <div className="flex-1 flex flex-col bg-[#f5f0ff] dark:bg-[#0a0a1a]">
      {renderHeader("Join Group 🤝")}
      <div className="flex-1 p-6 space-y-6 flex flex-col justify-center items-center text-center">
        <div>
          <motion.div
            animate={{ scale: [1, 1.1, 1], rotate: [0, -5, 5, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="text-4xl mb-2"
          >🔑</motion.div>
          <h3 className="font-black text-sm text-[var(--foreground)]">Enter Invite Code</h3>
          <p className="text-[10px] text-[#7c3aed]/50 mt-1 font-semibold">Enter the 6-character code shared by your friend</p>
        </div>

        {/* Input box */}
        <div className="flex gap-2 justify-center max-w-[280px]">
          {inviteCodeInput.map((val, idx) => (
            <input
              key={idx}
              id={`code-box-${idx}`}
              type="text"
              maxLength={1}
              value={val}
              onChange={(e) => {
                const nextVal = e.target.value.toUpperCase();
                const nextCode = [...inviteCodeInput];
                nextCode[idx] = nextVal;
                setInviteCodeInput(nextCode);
                
                // Focus next element
                if (nextVal && idx < 5) {
                  document.getElementById(`code-box-${idx + 1}`)?.focus();
                }
              }}
              className="w-10 h-12 border-2 border-[#7c3aed]/20 rounded-xl text-center text-lg font-black bg-white/70 dark:bg-[#12122a]/80 backdrop-blur text-[var(--foreground)] outline-none focus:border-[#7c3aed] focus:shadow-[0_0_16px_rgba(124,58,237,0.2)] transition-all"
            />
          ))}
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            const finalCode = inviteCodeInput.join("");
            if (finalCode.length < 6) {
              triggerToast("Code must be 6 letters!");
              return;
            }
            const success = joinGroup(finalCode);
            if (success) {
              triggerToast("Joined Dinner Squad!");
            }
          }}
          className="w-full justify-center py-3.5 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-xs shadow-[0_0_30px_rgba(124,58,237,0.3)] mt-4 flex items-center gap-2"
        >
          Join Group ▷
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          onClick={() => triggerToast("Camera permission requested! (Simulator mockup)")}
          className="text-xs font-black text-[#7c3aed] mt-2 flex items-center gap-1"
        >
          📷 Scan QR Code
        </motion.button>
      </div>
    </div>
  );

  // 15. Settings Screen
  const renderSettingsView = () => (
    <SettingsView />
  );

  // 16. Meme Generator (commented out)
  // const renderMemeGeneratorView = () => null;

  // VIEW ROUTER
  const renderCurrentView = () => {
    switch (currentView) {
      case "home":
        return renderHomeView();
      case "spin":
        return renderSpinView();
      case "dice":
        return renderDiceView();
      case "dice-modes":
        return renderDiceModesView();
      case "result":
        return renderResultView();
      case "group":
        return renderGroupView();
      // case "troll":
      //   return renderTrollView();
      case "history":
        return renderHistoryView();
      case "leaderboard":
        return renderLeaderboardView();
      case "profile":
        return renderProfileView();
      case "achievements":
        return renderAchievementsView();
      case "create-group":
        return renderCreateGroupView();
      case "join-group":
        return renderJoinGroupView();
      case "settings":
        return renderSettingsView();
      // case "meme-generator":
      //   return renderMemeGeneratorView();
      default:
        return renderHomeView();
    }
  };

  return (
    <div className="flex h-screen bg-payspin-bg dark:bg-payspin-dark-bg text-payspin-text dark:text-white font-sans overflow-hidden">
      <GroupSync />
      <Sidebar />
      <div className="flex-1 flex flex-col relative h-full w-full lg:rounded-l-3xl lg:my-4 lg:mr-4 bg-white/50 dark:bg-[#0a0a1a] shadow-[0_0_40px_rgba(0,0,0,0.05)] overflow-hidden">
        {/* Active Screen content */}
        <div className="flex-1 flex flex-col overflow-hidden pb-24 lg:pb-0 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col h-full overflow-hidden"
            >
              {renderCurrentView()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Shared bottom toast */}
        <AnimatePresence>
          {showToast && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="absolute bottom-24 lg:bottom-10 left-1/2 -translate-x-1/2 w-max bg-payspin-blue dark:bg-payspin-purple text-white py-3 px-6 rounded-2xl shadow-glow z-50 text-center text-sm font-black pointer-events-none"
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Nav (mobile only) */}
      <MobileNav />

      {/* Edit Profile Modal */}
      {showEditProfile && <EditProfileModal onClose={() => setShowEditProfile(false)} />}
    </div>
  );
}
