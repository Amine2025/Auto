import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { Providers } from "@/components/providers";
import { AnalyticsTracker } from "@/components/analytics-tracker";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mécanique Auto | Mécanique, Hybride & Électrique à Paris (75008)",
  description:
    "Garage automobile Mécanique Auto à Paris (75008) — mécanique générale, hybride, électrique, diagnostic électronique et carte grise express. Prise de rendez-vous en ligne. 17 Rue Charles de Gaulle, Paris.",
  keywords: [
    "garage Paris",
    "garage 75008",
    "mécanique Paris",
    "garage automobile Paris",
    "hybride électrique",
    "diagnostic auto",
    "carte grise",
    "Mécanique Auto",
  ],
  authors: [{ name: "Mécanique Auto" }],
  icons: {
    icon: "/images/logo-mt.jpg",
  },
  openGraph: {
    title: "Garage Mécanique Auto | Mécanique & Hybride à Paris (75008)",
    description:
      "Spécialiste mécanique, électrique, hybride et diagnostic électronique à Paris. Carte grise express. Prise de rendez-vous en ligne.",
    siteName: "Mécanique Auto",
    type: "website",
    locale: "fr_FR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Garage Mécanique Auto | Paris (75008)",
    description:
      "Mécanique, hybride, électrique et diagnostic électronique à Paris.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          {children}
          <AnalyticsTracker />
        </Providers>
        <Toaster />
        <SonnerToaster position="bottom-right" />

        {/* External chatbot widget (Cloudflare-hosted, bot-id: 5121cfc0) */}
        <Script
          src="https://supposed-extras-climbing-negotiation.trycloudflare.com/widget.js"
          data-bot-id="5121cfc0"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
