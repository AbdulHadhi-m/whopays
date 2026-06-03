export interface AvatarPreset {
  id: string;
  gradient: string;
  emoji: string;
  fromColor: string;
  toColor: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: "purple-blue", gradient: "from-purple-500 to-blue-500", emoji: "🦁", fromColor: "#a855f7", toColor: "#3b82f6" },
  { id: "pink-rose", gradient: "from-pink-500 to-rose-500", emoji: "🐱", fromColor: "#ec4899", toColor: "#f43f5e" },
  { id: "teal-green", gradient: "from-teal-400 to-green-500", emoji: "🐸", fromColor: "#2dd4bf", toColor: "#22c55e" },
  { id: "orange-amber", gradient: "from-orange-500 to-amber-500", emoji: "🦊", fromColor: "#f97316", toColor: "#f59e0b" },
  { id: "indigo-purple", gradient: "from-indigo-500 to-purple-600", emoji: "🐉", fromColor: "#6366f1", toColor: "#9333ea" },
  { id: "cyan-blue", gradient: "from-cyan-400 to-blue-600", emoji: "🐬", fromColor: "#22d3ee", toColor: "#2563eb" },
  { id: "red-pink", gradient: "from-red-500 to-pink-500", emoji: "🦀", fromColor: "#ef4444", toColor: "#ec4899" },
  { id: "emerald-teal", gradient: "from-emerald-500 to-teal-500", emoji: "🦎", fromColor: "#10b981", toColor: "#14b8a6" },
  { id: "yellow-orange", gradient: "from-yellow-400 to-orange-600", emoji: "🐝", fromColor: "#facc15", toColor: "#ea580c" },
  { id: "gray-slate", gradient: "from-gray-500 to-slate-700", emoji: "🐘", fromColor: "#6b7280", toColor: "#334155" },
];

export const AVATAR_GRADIENT_MAP = Object.fromEntries(
  AVATAR_PRESETS.map((p) => [p.id, p.gradient])
);

export const AVATAR_EMOJI_MAP = Object.fromEntries(
  AVATAR_PRESETS.map((p) => [p.id, p.emoji])
);

export const AVATAR_FROM_COLOR_MAP = Object.fromEntries(
  AVATAR_PRESETS.map((p) => [p.id, p.fromColor])
);

export const AVATAR_TO_COLOR_MAP = Object.fromEntries(
  AVATAR_PRESETS.map((p) => [p.id, p.toColor])
);

export const NEON_COLORS = {
  purple: "#9d00ff",
  pink: "#ff007a",
  cyan: "#00f0ff",
  green: "#39ff14",
  background: "#07050f",
  card: "#0e0a21",
};

export const DEFAULT_MEME_TEMPLATES = [
  "Rizzler ⚡",
  "Slay 💅",
  "No Cap 🧢",
  "Skibidi 🚽",
  "Glow Up ✨",
  "Sus 🤫",
  "Sigma 🧬",
  "Chad 👑",
  "Cap 🧢",
  "Bussin 🚀"
];

export const GAME_MEME_REVEALS = [
  "RIZZTAX: You're paying the entire bill! 💸",
  "NO CAP: Your bank account is about to cry! 💀",
  "L + RATIO: Time to buy everybody's dinner! 💳",
  "SUS: Tried to hide in the bathroom, but fate found you! 🤫",
  "COPE HARDER: Get that credit card sliding! 🎭",
  "EMOTIONAL DAMAGE: Absolute rip to your savings! 💔",
  "IT'S A SETUP: The universe chose violence today! ⚡",
  "SHEESH: Congratulations, you're the designated sugar daddy! 💅"
];

export const WHEEL_COLORS = [
  "#ff007a", // Pink
  "#9d00ff", // Purple
  "#00f0ff", // Cyan
  "#13092b", // Cyber Deep
  "#39ff14", // Green
  "#2c1a5e", // Dark Accent
];
