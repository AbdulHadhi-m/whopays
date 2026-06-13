import { z } from "zod";

// ── Base fields ─────────────────────────────────────────────────────────

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Email is required")
  .max(254, "Email is too long")
  .email("Invalid email address");

const name = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(50, "Name must be at most 50 characters")
  .regex(/^[a-zA-Z\s\-'.]+$/, "Name contains invalid characters");

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters")
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[0-9]/, "Password must contain a number");

const otp = z
  .string()
  .length(6, "OTP must be a 6-digit code")
  .regex(/^\d{6}$/, "OTP must be a 6-digit code");

const turnstileToken = z.string().min(1, "Security check required");

// ── Schemas ──────────────────────────────────────────────────────────────

export const registerSchema = z
  .object({
    name,
    email,
    password,
    confirmPassword: z.string(),
    turnstileToken,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
  turnstileToken,
});

export const sendOtpSchema = z.object({
  email,
  purpose: z.enum(["verification", "reset"]).default("verification"),
  turnstileToken,
});

export const verifyOtpSchema = z.object({
  email,
  otp,
});

export const forgotPasswordSchema = z.object({
  email,
  turnstileToken,
});

export const resetPasswordSchema = z
  .object({
    email,
    otp,
    password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be at most 50 characters"),
  avatarStyle: z.string().optional(),
});

export const createGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Group name is required")
    .max(30, "Group name must be at most 30 characters"),
  members: z
    .array(z.string().trim().min(1))
    .min(2, "At least 2 members are required")
    .max(50, "Maximum 50 members"),
  emoji: z.string().emoji("Invalid emoji").optional(),
});

export const gameParticipantsSchema = z.object({
  participants: z
    .array(z.string().trim().min(1))
    .min(2, "At least 2 participants are required"),
  type: z.enum(["spin", "dice"]).default("spin"),
  spinnerName: z.string().optional(),
  diceMode: z
    .enum(["classic", "double", "lucky", "chaos", "elimination", "troll"])
    .optional(),
});
