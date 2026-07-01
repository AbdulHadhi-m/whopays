import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import Credentials from "next-auth/providers/credentials"
import { MongoDBAdapter } from "@auth/mongodb-adapter"
import clientPromise from "@/lib/mongodb"
import bcrypt from "bcryptjs"
import { verifyOtpHash, MAX_ATTEMPTS } from "@/lib/otp"
import { checkRateLimit, checkProgressiveRateLimit, incrementFailureStreak, resetFailureStreak } from "@/lib/rate-limit"

if (!clientPromise) {
  throw new Error("MONGODB_URI is required for authentication")
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "7ca815069d0e0ace7dfc5b792162d1fa64787205e95838e7e949a8593fb1c4c8",
  adapter: MongoDBAdapter(clientPromise!),
  session: { strategy: "jwt" },
  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === "production"
        ? "__Secure-authjs.session-token"
        : "authjs.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  pages: {
    signIn: "/signin",
  },
  providers: [
    ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
      ? [
          Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
            allowDangerousEmailAccountLinking: true,
          }),
        ]
      : []),
    Credentials({
      id: "credentials",
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        remember: { label: "Remember Me", type: "hidden" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null

        const email = (credentials.email as string).toLowerCase().trim()
        const password = credentials.password as string

        const ip = req?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() || req?.headers?.get("x-real-ip") || "127.0.0.1"

        // Rate limiting with progressive back-off for failed attempts
        const rateCheck = await checkProgressiveRateLimit("login", email, ip)
        if (!rateCheck.allowed) return null

        // Apply progressive delay (simulated by a small artificial wait)
        if (rateCheck.delayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, rateCheck.delayMs))
        }

        const client = await clientPromise
        if (!client) return null

        const db = client.db()
        const user = await db.collection("users").findOne({ email, provider: "credentials" })

        if (!user || !user.emailVerified) {
          await incrementFailureStreak("login", email)
          return null
        }

        const valid = await bcrypt.compare(password, user.password || "")
        if (!valid) {
          await incrementFailureStreak("login", email)
          return null
        }

        // Successful login — reset failure streak
        await resetFailureStreak("login", email)

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          image: user.image,
          rememberMe: credentials.remember === "true",
        }
      },
    }),
    Credentials({
      id: "email-otp",
      name: "Email OTP",
      credentials: {
        email: { label: "Email", type: "email" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.otp) return null

        const email = (credentials.email as string).toLowerCase().trim()
        const otp = credentials.otp as string

        const ip = req?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() || req?.headers?.get("x-real-ip") || "127.0.0.1"
        const rateCheck = await checkProgressiveRateLimit("email-otp", email, ip)
        if (!rateCheck.allowed) return null

        const client = await clientPromise
        if (!client) return null

        const db = client.db()

        const tokenDoc = await db
          .collection("verification_tokens")
          .findOne({ identifier: email })

        if (!tokenDoc) return null
        if (new Date() > tokenDoc.expires) {
          await db.collection("verification_tokens").deleteOne({ _id: tokenDoc._id })
          return null
        }

        const attempts = (tokenDoc.attempts || 0) + 1
        await db.collection("verification_tokens").updateOne(
          { _id: tokenDoc._id },
          { $inc: { attempts: 1 } }
        )

        if (attempts > MAX_ATTEMPTS) {
          await db.collection("verification_tokens").deleteOne({ _id: tokenDoc._id })
          return null
        }

        const isValid = verifyOtpHash(otp, tokenDoc.tokenHash, tokenDoc.tokenSalt)
        if (!isValid) return null

        await db.collection("verification_tokens").deleteOne({ _id: tokenDoc._id })

        const users = db.collection("users")
        let user = await users.findOne({ email })

        if (user) {
          await users.updateOne(
            { _id: user._id },
            { $set: { emailVerified: new Date(), updatedAt: new Date() } }
          )
        }

        user = await users.findOne({ email })
        if (!user) return null

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          image: user.image,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id
        token.email = user.email
        token.name = user.name
        token.picture = user.image
        if ((user as { rememberMe?: boolean }).rememberMe === false) {
          token.maxAge = 60 * 60 * 24
        }
      }
      // Re-fetch latest user data from DB (catches name updates after profile edit)
      if (token.email && !user) {
        const client = await clientPromise
        if (client) {
          try {
            const db = client.db()
            const dbUser = await db.collection("users").findOne({ email: token.email })
            if (dbUser) {
              token.id = dbUser._id.toString()
              token.name = dbUser.name || token.name
              token.avatarStyle = dbUser.avatarStyle
              token.emailVerified = !!dbUser.emailVerified
            }
          } catch (e) {
            console.error("JWT callback DB lookup failed:", e)
          }
        }
      }
      if (account?.provider === "google") {
        const client = await clientPromise
        if (client) {
          const db = client.db()
          const dbUser = await db.collection("users").findOne({ email: token.email })
          if (dbUser) {
            token.id = dbUser._id.toString()
            token.avatarStyle = dbUser.avatarStyle
            token.emailVerified = !!dbUser.emailVerified
          }
        }
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.email = token.email as string
        session.user.name = token.name as string
        session.user.image = token.picture as string | null
        session.user.avatarStyle = token.avatarStyle as string | undefined
      }
      return session
    },
  },
})
