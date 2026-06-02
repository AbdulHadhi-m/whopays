import type { Metadata } from "next"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://whopay.me"
const siteName = "WhoPay"
const siteDescription =
  "The most fun way to decide who pays the bill. Spin a wheel or roll 3D dice with friends and let fate choose the payer."

export const siteConfig = {
  name: siteName,
  description: siteDescription,
  url: siteUrl,
  ogImage: `${siteUrl}/api/og`,
  twitterHandle: "@whopay",
  email: "hello@whopay.me",
}

export function createMetadata(overrides: {
  title: string
  description: string
  path: string
  noindex?: boolean
}): Metadata {
  const url = `${siteUrl}${overrides.path}`
  return {
    title: overrides.title,
    description: overrides.description,
    alternates: { canonical: url },
    openGraph: {
      title: overrides.title,
      description: overrides.description,
      url,
      siteName,
      type: "website",
      locale: "en_US",
      images: [
        {
          url: siteConfig.ogImage,
          width: 1200,
          height: 630,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: overrides.title,
      description: overrides.description,
      images: [siteConfig.ogImage],
    },
    robots: overrides.noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  }
}
