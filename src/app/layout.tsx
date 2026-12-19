import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Meterline — LLM API Cost Optimizer",
  description:
    "Prompt-first LLM API cost optimization workspace with deterministic, non-overlapping savings calculations across 18 models.",
};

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
      <body className="min-h-full flex flex-col bg-[#F4EEE8] text-[#2C221E] selection:bg-[#FFF4EC] selection:text-[#765B4B]">
        {children}
      </body>
    </html>
  );
}