import type { MetadataRoute } from "next"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://whopay.me"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/privacy",
          "/terms",
          "/faq",
          "/contact",
          "/who-pays-the-bill",
          "/bill-splitter-game",
          "/spin-wheel-for-friends",
          "/random-bill-payer",
          "/restaurant-bill-game",
          "/dice-decision-maker",
        ],
        disallow: [
          "/api/",
          "/signin",
          "/register",
          "/verify-email",
          "/forgot-password",
          "/reset-password",
          "/signout",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
