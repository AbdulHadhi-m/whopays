import type { Metadata } from "next"
import { createMetadata } from "@/lib/seo"

export const metadata: Metadata = createMetadata({
  title: "Sign In & Register – WhoPay",
  description: "Sign in to your WhoPay account or create a new account to start spinning the wheel and rolling dice with friends.",
  path: "/signin",
  noindex: true,
})

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
