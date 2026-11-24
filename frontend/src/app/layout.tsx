import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { AppProvider } from "../context/AppContext";
import Navigation from "../components/Navigation";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf8ff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1126" },
  ],
};

export const metadata: Metadata = {
  title: "Raasta — Smart Travel and Public Transport Guide for Bhopal",
  description: "Bhopal smart transportation and travel discovery platform. Plan bus and metro journeys, compare routes, explore tourist destinations, and travel with ease.",
  keywords: ["Bhopal transit", "Bhopal city bus", "Bhopal metro", "Bhopal travel guide", "Bhojtal", "Van Vihar", "Raasta"],
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body 
        className="min-h-full flex flex-col transition-colors duration-200"
        suppressHydrationWarning
      >
        <AppProvider>
          <Suspense fallback={null}>
            <Navigation />
          </Suspense>
          <div className="flex-1 pb-24 md:pb-8">
            {children}
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
