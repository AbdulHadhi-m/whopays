import type { MetadataRoute } from "next"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://whopay.me"

const pages: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
  { path: "/", priority: 1.0, changeFrequency: "daily" },
  { path: "/privacy", priority: 0.3, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.3, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.6, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.4, changeFrequency: "monthly" },
  { path: "/who-pays-the-bill", priority: 0.8, changeFrequency: "weekly" },
  { path: "/bill-splitter-game", priority: 0.8, changeFrequency: "weekly" },
  { path: "/spin-wheel-for-friends", priority: 0.8, changeFrequency: "weekly" },
  { path: "/random-bill-payer", priority: 0.7, changeFrequency: "weekly" },
  { path: "/restaurant-bill-game", priority: 0.7, changeFrequency: "weekly" },
  { path: "/dice-decision-maker", priority: 0.7, changeFrequency: "weekly" },
]

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((page) => ({
    url: `${siteUrl}${page.path}`,
    lastModified: new Date(),
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }))
}
