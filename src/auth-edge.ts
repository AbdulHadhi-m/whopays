import NextAuth from "next-auth"
import type { NextAuthConfig } from "next-auth"

const authConfig = {
  providers: [],
  session: { strategy: "jwt" },
  trustHost: true,
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "7ca815069d0e0ace7dfc5b792162d1fa64787205e95838e7e949a8593fb1c4c8",
  pages: {
    signIn: "/signin",
  },
  callbacks: {
    async jwt({ token }) {
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.email = token.email as string
        session.user.name = token.name as string
        session.user.image = token.picture as string | null
      }
      return session
    },
  },
} satisfies NextAuthConfig

export const { auth } = NextAuth(authConfig)
