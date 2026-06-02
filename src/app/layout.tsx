import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import AuthProvider from "@/components/AuthProvider";
import { GoogleAnalytics, GoogleSearchConsole, BingWebmasterTools } from "@/components/Analytics";
import JsonLd from "@/components/shared/JsonLd";
import {
  websiteSchema,
  webApplicationSchema,
  organizationSchema,
} from "@/lib/structured-data";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://whopay.me";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "WhoPay – Spin It. Roll It. You Pay It.",
    template: "%s – WhoPay",
  },
  description:
    "The most fun way to decide who pays the bill. Spin a wheel or roll 3D dice with friends and let fate choose the payer.",
  icons: { icon: "/logos/whopayLogo.png", apple: "/logos/whopayLogo.png" },
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  openGraph: {
    title: "WhoPay – Spin It. Roll It. You Pay It.",
    description:
      "The most fun way to decide who pays the bill. Spin a wheel or roll 3D dice with friends and let fate choose the payer.",
    url: siteUrl,
    siteName: "WhoPay",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: "WhoPay – Spin it. Roll it. You pay it.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WhoPay – Spin It. Roll It. You Pay It.",
    description:
      "The most fun way to decide who pays the bill. Spin a wheel or roll 3D dice with friends and let fate choose the payer.",
    images: ["/api/og"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

// Inline script injected before first paint to prevent dark-mode flash
const themeScript = `
(function() {
  try {
    var t = localStorage.getItem('theme');
    if (t === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch(e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${nunito.variable} h-full`} suppressHydrationWarning>
      <head>
        {/* Prevents dark-mode flash on reload */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <GoogleSearchConsole />
        <BingWebmasterTools />

        {/* Preconnect critical origins */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="preload"
          href="/logos/whopayLogo.png"
          as="image"
          type="image/png"
        />
      </head>
      <body
        className="min-h-full flex flex-col"
        style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}
        suppressHydrationWarning
      >
        <JsonLd data={websiteSchema()} />
        <JsonLd data={webApplicationSchema()} />
        <JsonLd data={organizationSchema()} />
        <AuthProvider>{children}</AuthProvider>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
