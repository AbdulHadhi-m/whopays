import NextAuth from "next-auth"
import type { NextAuthConfig } from "next-auth"

const authConfig = {
  providers: [],
  session: { strategy: "jwt" },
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
