import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { Providers } from "@/components/providers";
import { serverApi } from "@/lib/api-server";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const [settings, siteConfig] = await Promise.all([
    serverApi.siteSettings(),
    serverApi.siteConfig(),
  ]);
  const title = settings.siteTitle || `${siteConfig.name} — ${siteConfig.role}`;
  const description = settings.metaDescription || siteConfig.tagline;

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: title,
      template: `%s — ${siteConfig.name}`,
    },
    description,
    keywords: settings.seoKeywords.length
      ? settings.seoKeywords
      : [
          siteConfig.name,
          siteConfig.role,
          "Next.js",
          "TypeScript",
          "React",
          "Node.js",
          "MongoDB",
          "Portfolio",
        ],
    authors: [{ name: siteConfig.name }],
    creator: siteConfig.name,
    category: "technology",
    alternates: {
      canonical: "/",
    },
    // Explicitly welcome crawlers (default is index/follow, but being explicit
    // protects the site if a future deploy accidentally strips these).
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    // Google Search Console verification — set GOOGLE_SITE_VERIFICATION in the
    // Netlify environment to the value Google gives you (see SEO_CHECKLIST.md).
    verification: process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : undefined,
    openGraph: {
      type: "website",
      locale: "en_US",
      url: "/",
      title,
      description,
      siteName: siteConfig.name,
      // Generated 1200x630 card by src/app/og/route.tsx.
      images: [{ url: "/og", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og"],
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0e17" },
    { media: "(prefers-color-scheme: light)", color: "#fbfcfe" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
