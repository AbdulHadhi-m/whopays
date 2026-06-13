import "next-auth"

declare module "next-auth" {
  interface User {
    avatarStyle?: string
    rememberMe?: boolean
  }
  interface Session {
    user: {
      id: string
      email: string
      name: string
      image: string | null
      avatarStyle?: string
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string
    avatarStyle?: string
    emailVerified?: boolean
    maxAge?: number
  }
}
