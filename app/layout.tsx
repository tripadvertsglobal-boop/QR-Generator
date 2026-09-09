import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { siteConfig } from "@/site.config";
import { OG_IMAGE, graph, organizationSchema, websiteSchema } from "@/lib/seo";
import AuthProvider from "./_components/AuthProvider";
import JsonLd from "./_components/JsonLd";
import SiteHeader from "./_components/SiteHeader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = `${siteConfig.company.name} — ${siteConfig.company.tagline}`;

export const metadata: Metadata = {
  // Makes every relative metadata URL (canonical, OG image) absolute.
  metadataBase: process.env.NEXT_PUBLIC_APP_URL
    ? new URL(process.env.NEXT_PUBLIC_APP_URL)
    : undefined,
  // Pages export a bare title ("Pricing") and the template appends the brand,
  // so the brand name can never drift between pages.
  title: { default: title, template: `%s — ${siteConfig.company.name}` },
  description: siteConfig.company.description,
  applicationName: siteConfig.company.name,
  // Deliberately no `alternates.canonical` here: children inherit it, which
  // would canonicalise every page to the homepage. Each page sets its own.
  openGraph: {
    title,
    description: siteConfig.company.description,
    siteName: siteConfig.company.name,
    locale: "en_US",
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: siteConfig.company.description,
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      // Let Google use full-size image previews and untruncated snippets.
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  // Stops browsers turning digits in the marketing copy into phone links.
  formatDetection: { telephone: false },
};

// Auth is resolved in the browser, not here. Reading the session server-side
// meant calling cookies(), which opted every route in the app into dynamic
// rendering — the whole marketing site, /privacy and the guides included, went
// out as `Cache-Control: private, no-store`, uncacheable by any CDN and slow to
// crawl.
//
// AuthProvider therefore starts with no user, so the prerendered HTML carries
// the signed-out nav: the complete set of marketing links, which is both what a
// crawler should see and what almost every first paint should show. A signed-in
// visitor sees that nav for the moment before onAuthStateChange swaps it. That
// is a real regression for them and a deliberate one — SiteHeader is hidden on
// /dashboard, so they only meet it on marketing pages.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        {/* Site-wide entities, emitted once. Page-level graphs reference these
            by @id rather than repeating them. */}
        <JsonLd data={graph(organizationSchema(), websiteSchema())} />
        <AuthProvider>
          <SiteHeader />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
