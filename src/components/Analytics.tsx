"use client"

import Script from "next/script"

export function GoogleAnalytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID
  if (!gaId) return null

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${gaId}');
        `}
      </Script>
    </>
  )
}

export function GoogleSearchConsole() {
  const siteVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
  if (!siteVerification) return null

  return (
    <meta
      name="google-site-verification"
      content={siteVerification}
    />
  )
}

export function BingWebmasterTools() {
  const bingId = process.env.NEXT_PUBLIC_BING_VERIFICATION
  if (!bingId) return null

  return (
    <meta name="msvalidate.01" content={bingId} />
  )
}
