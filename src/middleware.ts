import { auth } from "@/auth-edge"
import { NextResponse } from "next/server"

export default auth((req) => {
  const { pathname } = req.nextUrl
  const isAuthPage =
    pathname.startsWith("/signin") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/verify-email") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/auth")
  const isApiAuth = pathname.startsWith("/api/auth")
  const isStatic =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/logos") ||
    pathname.startsWith("/icons") ||
    pathname.startsWith("/fonts") ||
    pathname.startsWith("/sounds") ||
    pathname === "/favicon.ico" ||
    /\.(png|jpg|jpeg|gif|svg|ico|webp|mp3|wav|json)$/.test(pathname)
  const isPublic = pathname === "/" || pathname.startsWith("/privacy") || pathname.startsWith("/terms")

  const isSignOut = pathname.startsWith("/signout")

  if (isStatic || isApiAuth || isPublic || isSignOut) return NextResponse.next()

  if (!req.auth && !isAuthPage) {
    const signInUrl = new URL("/signin", req.nextUrl.origin)
    signInUrl.searchParams.set("callbackUrl", pathname)
    return Response.redirect(signInUrl)
  }

  if (req.auth && isAuthPage) {
    return Response.redirect(new URL("/", req.nextUrl.origin))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images|logos|icons|fonts|sounds).*)"],
}
