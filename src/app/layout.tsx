import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PaSend — Trust Infrastructure for Real-World Work",
  description:
    "Programmable trust and payment infrastructure. Escrow protection, AI-assisted validation, and instant settlement for physical and digital work.",
  keywords: [
    "escrow",
    "freelance",
    "payments",
    "trust",
    "validation",
    "micropayments",
    "x402",
    "USDC",
    "blockchain",
    "work",
    "marketplace",
  ],
  openGraph: {
    title: "PaSend — Trust Infrastructure for Real-World Work",
    description:
      "Verified Work → Verified Payment. Escrow protection, proof-based validation, and instant settlement.",
    type: "website",
  },
};

import FloatingHelpManual from "@/components/ui/FloatingHelpManual";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${outfit.variable}`}>
      <body className="min-h-screen font-sans antialiased" suppressHydrationWarning>
        {children}
        <FloatingHelpManual />
      </body>
    </html>
  );
}
