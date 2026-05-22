import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PaSend — AI Payment Gateway for Freelancers",
  description:
    "The first AI-native payment gateway built on Morph L2. Pay-per-use micropayments via x402 protocol — 93% cheaper than subscriptions.",
  keywords: [
    "AI payments",
    "x402",
    "Morph",
    "freelancer",
    "micropayments",
    "USDC",
    "blockchain",
  ],
  openGraph: {
    title: "PaSend — AI Payment Gateway for Freelancers",
    description:
      "Pay-per-use AI services via x402 micropayments on Morph L2. 93% cheaper than traditional subscriptions.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="min-h-screen bg-slate-950 text-slate-50 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
