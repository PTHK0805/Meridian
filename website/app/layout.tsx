import type { Metadata, Viewport } from "next";
import { Manrope, Syne } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const deploymentDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (deploymentDomain ? `https://${deploymentDomain}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Meridian — A world of time, one little window",
    template: "%s — Meridian",
  },
  description:
    "Meridian is a free, open-source world clock for Windows and macOS with timezones, a time converter, meetings, Google Calendar, and reminders.",
  applicationName: "Meridian",
  keywords: [
    "world clock",
    "timezone converter",
    "Windows world clock",
    "macOS world clock",
    "meeting reminders",
    "Meridian",
  ],
  authors: [{ name: "Phyo Thiha Kyaw", url: "https://phyothihakyaw.com" }],
  creator: "Phyo Thiha Kyaw",
  openGraph: {
    title: "Meridian — A world of time, one little window",
    description:
      "Every timezone, meeting, and reminder in a quiet little desktop widget. Free for Windows and macOS.",
    type: "website",
    url: "/",
    siteName: "Meridian",
  },
  twitter: {
    card: "summary_large_image",
    title: "Meridian — A world of time, one little window",
    description: "A world clock, time converter, and meeting companion for your desktop.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0c0f16",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${manrope.variable} ${syne.variable}`}>
      <body>{children}</body>
    </html>
  );
}
