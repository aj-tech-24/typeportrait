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
  title: "TypePortrait — Transform Photos into Typography Art",
  description:
    "Upload a portrait and transform it into stunning text-based typography art. Create unique ASCII and word-based mosaic portraits with customizable settings.",
  keywords: ["typography", "portrait", "ASCII art", "text art", "photo to text", "mosaic"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <div className="bg-radial-glow" />
        {children}
      </body>
    </html>
  );
}
