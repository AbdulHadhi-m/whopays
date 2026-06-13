"use client";
/* eslint-disable @next/next/no-img-element */

import { Home, Users, PlusCircle, History, Menu, X, Dices, Trophy, Settings, User, Medal, Moon, Sun, LogIn, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore, type AppView } from "@/store/useGameStore";
import { soundManager } from "@/components/shared/SoundManager";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AVATAR_FROM_COLOR_MAP, AVATAR_TO_COLOR_MAP, getAvatarImageUrl } from "@/constants";

export default function MobileNav() {
  const currentView = useGameStore(s => s.currentView);
  const setView = useGameStore(s => s.setView);
  const theme = useGameStore(s => s.theme);
  const toggleTheme = useGameStore(s => s.toggleTheme);
  const menuOpen = useGameStore(s => s.menuOpen);
  const setMenuOpen = useGameStore(s => s.setMenuOpen);
  const { data: session, status } = useSession();
  const router = useRouter();

  const tabs: ({ icon: React.ReactNode; label: string; view: AppView | "menu"; isMain?: boolean; isMenu?: boolean })[] = [
    { icon: <Home size={24} strokeWidth={2.5} />, label: "Home", view: "home" },
    { icon: <Users size={24} strokeWidth={2.5} />, label: "Groups", view: "group" },
    { icon: <PlusCircle size={32} strokeWidth={3} className="text-slate-400" />, label: "", view: "create-group", isMain: true },
    { icon: <History size={24} strokeWidth={2.5} />, label: "History", view: "history" },
    { icon: <Menu size={24} strokeWidth={2.5} />, label: "Menu", view: "menu", isMenu: true },
  ];

  const allLinks: { icon: React.ReactNode; label: string; view: AppView }[] = [
    { icon: <Home size={22} strokeWidth={2.5} />, label: "Home", view: "home" },
    { icon: <Dices size={22} strokeWidth={2.5} />, label: "Spin Wheel", view: "spin" },
    { icon: <Dices size={22} strokeWidth={2.5} />, label: "Roll Dice", view: "dice" },
    { icon: <Users size={22} strokeWidth={2.5} />, label: "Group", view: "group" },
    { icon: <Trophy size={22} strokeWidth={2.5} />, label: "Leaderboard", view: "leaderboard" },
    { icon: <History size={22} strokeWidth={2.5} />, label: "History", view: "history" },
    { icon: <User size={22} strokeWidth={2.5} />, label: "Profile", view: "profile" },
    { icon: <Medal size={22} strokeWidth={2.5} />, label: "Achievements", view: "achievements" },
    { icon: <Settings size={22} strokeWidth={2.5} />, label: "Settings", view: "settings" },
  ];

  const currentTab = ["home", "spin", "dice", "result", "dice-modes"].includes(currentView)
    ? "home"
    : ["group", "join-group"].includes(currentView)
    ? "group"
    : currentView;

  return (
    <>
      <div className="lg:hidden fixed bottom-4 left-4 right-4 h-[72px] bg-white dark:bg-slate-800 shadow-[0_10px_40px_rgba(0,0,0,0.1)] rounded-[2rem] border-4 border-slate-100 dark:border-slate-700 flex items-center justify-around z-40 px-2">
        {tabs.map((tab, idx) => {
          const isActive = currentTab === tab.view || (tab.view === "create-group" && currentView === "create-group");
          
          if (tab.isMain) {
            return (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.1, y: -5 }}
                whileTap={{ scale: 0.9, y: 0 }}
                onClick={() => setView(tab.view as AppView)}
                className="relative -top-6 flex flex-col items-center justify-center w-[72px] h-[72px] rounded-full bg-gradient-to-b from-payspin-blue to-payspin-blue-dark text-white shadow-[0_8px_0_#1e3a8a] border-4 border-white dark:border-slate-800 active:shadow-none active:translate-y-[8px] transition-all"
              >
                {tab.icon}
              </motion.button>
            );
          }

          return (
            <button
              key={idx}
              onClick={() => {
                if (tab.isMenu) {
                  setMenuOpen(true);
                } else {
                  setView(tab.view as AppView);
                }
              }}
              className="flex flex-col items-center justify-center flex-1 py-1"
            >
              <motion.div 
                whileTap={{ scale: 0.8 }}
                className={`p-2 rounded-2xl transition-all ${isActive ? 'text-payspin-blue bg-blue-50 dark:bg-slate-700 dark:text-payspin-yellow shadow-inner' : 'text-slate-400 hover:text-slate-500'}`}
              >
                {tab.icon}
              </motion.div>
              <span
                className={`text-[9px] font-black uppercase tracking-wider mt-1 ${isActive ? "text-payspin-blue dark:text-payspin-yellow" : "text-slate-400"}`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {menuOpen && (
          <div className="lg:hidden fixed inset-0 z-[100] flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-[280px] h-full bg-payspin-blue dark:bg-payspin-dark-card text-white p-6 shadow-2xl relative z-[101] flex flex-col border-r-4 border-payspin-blue-dark dark:border-slate-800"
            >
              <div className="flex items-center gap-3 mb-8 mt-4 pl-2">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-[0_6px_0_#1d4ed8] border-2 border-payspin-blue rotate-[-5deg] overflow-hidden p-1">
                  <img src="/logos/whopayLogo.png" alt="WhoPay" className="w-full h-full object-contain" />
                </div>
                <h1 className="text-[28px] font-black tracking-tighter drop-shadow-md text-white">WhoPay</h1>
                <button 
                  onClick={() => setMenuOpen(false)}
                  className="ml-auto w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 active:scale-95 transition-all"
                >
                  <X size={20} strokeWidth={3} />
                </button>
              </div>

              <nav className="flex-1 space-y-2.5 pr-2 overflow-y-auto custom-scrollbar pb-4">
                {allLinks.map((link) => {
                  const isActive = currentView === link.view;
                  return (
                    <button
                      key={link.label}
                      onClick={() => {
                        soundManager.playTick();
                        setView(link.view);
                        setMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-4 px-4 py-3 rounded-[1.2rem] font-black text-sm transition-all border-4 ${
                        isActive
                          ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white border-indigo-800 shadow-[0_4px_0_#3730a3] translate-y-[-2px]"
                          : "bg-transparent text-white/70 border-transparent hover:bg-white/10 hover:border-white/20"
                      } active:shadow-none active:translate-y-[2px]`}
                    >
                      {link.icon}
                      <span className="mt-0.5">{link.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Auth Section */}
              <div className="mb-3 px-2">
                {status === "loading" ? (
                  <div className="h-10 rounded-xl bg-white/10 animate-pulse" />
                ) : status === "authenticated" ? (
                  (() => {
                    const avatarStyleId = session?.user?.avatarStyle;
                    const fromColor = AVATAR_FROM_COLOR_MAP[avatarStyleId || ""] || AVATAR_FROM_COLOR_MAP["purple-blue"];
                    const toColor = AVATAR_TO_COLOR_MAP[avatarStyleId || ""] || AVATAR_TO_COLOR_MAP["purple-blue"];
                    return (
                    <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white/10">
                      <div className="flex items-center gap-2 min-w-0">
                        {avatarStyleId ? (
                          <div className="w-8 h-8 rounded-full overflow-hidden"
                            style={{ background: `linear-gradient(135deg, ${fromColor}, ${toColor})` }}>
                            <img src={getAvatarImageUrl(avatarStyleId)} alt="" className="w-full h-full object-cover" />
                          </div>
                        ) : session?.user?.image ? (
                          <img src={session.user.image} alt="" className="w-8 h-8 rounded-full object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded-full overflow-hidden"
                            style={{ background: `linear-gradient(135deg, ${fromColor}, ${toColor})` }}>
                            <img src={getAvatarImageUrl(avatarStyleId)} alt="" className="w-full h-full object-cover" />
                          </div>
                        )}
                        <span className="text-sm font-semibold truncate text-white">
                          {session?.user?.name || session?.user?.email?.split("@")[0] || "User"}
                        </span>
                      </div>
                    <button
                      onClick={() => { router.push("/signout"); setMenuOpen(false); }}
                      className="p-1.5 rounded-lg hover:bg-red-500/20 text-white/60 hover:text-red-400 transition-colors"
                      title="Sign out"
                    >
                      <LogOut size={16} />
                    </button>
                  </div>
                  );
                })()
                ) : (
                  <div className="space-y-2">
                    <button
                      onClick={() => { router.push("/signin"); setMenuOpen(false); }}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-sm transition-all border-2 border-white/30"
                    >
                      <LogIn size={16} />
                      Sign In
                    </button>
                    <button
                      onClick={() => { router.push("/register"); setMenuOpen(false); }}
                      className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border-2 border-white/20 text-white/80 hover:text-white font-bold text-sm hover:bg-white/10 transition-all"
                    >
                      Register
                    </button>
                  </div>
                )}
              </div>

              <div className="bg-gradient-to-br from-blue-500 via-payspin-blue to-payspin-blue-dark p-4 rounded-[2rem] border-4 border-blue-800 shadow-[0_6px_0_#1e3a8a] relative overflow-hidden flex flex-col items-center text-center">
                <div className="absolute -top-6 -right-6 w-20 h-20 bg-white/20 rounded-full blur-2xl"></div>
                <button
                  onClick={() => {
                    soundManager.playTick();
                    toggleTheme();
                  }}
                  className="relative z-10 w-full bg-white/20 hover:bg-white/30 border-2 border-white/40 text-white font-black text-xs py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
                  {theme === "light" ? "Dark Mode" : "Light Mode"}
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
