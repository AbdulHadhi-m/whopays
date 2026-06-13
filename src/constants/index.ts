export interface AvatarPreset {
  id: string;
  seed: string;
  emoji: string;
  fromColor: string;
  toColor: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: "purple-blue", seed: "Luna", emoji: "🦁", fromColor: "#a855f7", toColor: "#3b82f6" },
  { id: "pink-rose", seed: "Max", emoji: "🐱", fromColor: "#ec4899", toColor: "#f43f5e" },
  { id: "teal-green", seed: "Aria", emoji: "🐸", fromColor: "#2dd4bf", toColor: "#22c55e" },
  { id: "orange-amber", seed: "Leo", emoji: "🦊", fromColor: "#f97316", toColor: "#f59e0b" },
  { id: "indigo-purple", seed: "Zara", emoji: "🐉", fromColor: "#6366f1", toColor: "#9333ea" },
  { id: "cyan-blue", seed: "Finn", emoji: "🐬", fromColor: "#22d3ee", toColor: "#2563eb" },
  { id: "red-pink", seed: "Nova", emoji: "🦀", fromColor: "#ef4444", toColor: "#ec4899" },
  { id: "emerald-teal", seed: "Kai", emoji: "🦎", fromColor: "#10b981", toColor: "#14b8a6" },
  { id: "yellow-orange", seed: "Eden", emoji: "🐝", fromColor: "#facc15", toColor: "#ea580c" },
  { id: "gray-slate", seed: "Remy", emoji: "🐘", fromColor: "#6b7280", toColor: "#334155" },
];

export const AVATAR_EMOJI_MAP = Object.fromEntries(
  AVATAR_PRESETS.map((p) => [p.id, p.emoji])
);

export const AVATAR_FROM_COLOR_MAP = Object.fromEntries(
  AVATAR_PRESETS.map((p) => [p.id, p.fromColor])
);

export const AVATAR_TO_COLOR_MAP = Object.fromEntries(
  AVATAR_PRESETS.map((p) => [p.id, p.toColor])
);

export const DEFAULT_AVATAR_ID = "purple-blue";

export function getAvatarImageUrl(avatarStyleId: string | null | undefined): string {
  const id = avatarStyleId || DEFAULT_AVATAR_ID;
  const preset = AVATAR_PRESETS.find((p) => p.id === id);
  const seed = preset?.seed || AVATAR_PRESETS[0].seed;
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;
}

export interface GroupVibe {
  id: string;
  seed: string;
  emoji: string;
  fromColor: string;
  toColor: string;
  label: string;
}

export const GROUP_VIBES: GroupVibe[] = [
  { id: "party", seed: "Party", emoji: "🎉", fromColor: "#a855f7", toColor: "#3b82f6", label: "Party" },
  { id: "food", seed: "Foodie", emoji: "🍲", fromColor: "#f97316", toColor: "#f59e0b", label: "Foodie" },
  { id: "chill", seed: "Chill", emoji: "😎", fromColor: "#22d3ee", toColor: "#2563eb", label: "Chill" },
  { id: "drinks", seed: "Drinks", emoji: "🍻", fromColor: "#ef4444", toColor: "#ec4899", label: "Drinks" },
  { id: "pizza", seed: "Pizza", emoji: "🍕", fromColor: "#10b981", toColor: "#14b8a6", label: "Pizza" },
];

export function getGroupVibeImageUrl(vibeId: string): string {
  const vibe = GROUP_VIBES.find((v) => v.id === vibeId);
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${vibe?.seed || "Party"}`;
}

const LEGACY_EMOJI_MAP: Record<string, string> = {
  "🎉": "party",
  "🍲": "food",
  "😎": "chill",
  "🍻": "drinks",
  "🍕": "pizza",
};

export function getGroupVibeImage(emojiOrId: string): string | null {
  const id = LEGACY_EMOJI_MAP[emojiOrId] || emojiOrId;
  if (GROUP_VIBES.some((v) => v.id === id)) {
    return getGroupVibeImageUrl(id);
  }
  return null;
}

export function getGroupVibeById(id: string): GroupVibe | undefined {
  return GROUP_VIBES.find((v) => v.id === id || LEGACY_EMOJI_MAP[id] === v.id);
}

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
