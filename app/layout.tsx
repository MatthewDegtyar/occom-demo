import type { Metadata } from "next";
import localFont from "next/font/local";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import * as React from "react";
import NavigationMenuBase from "@/components/nav";
import ArchivedBanner from "@/components/archived-banner";

const generalSans = localFont({
  src: "../public/fonts/GeneralSans-Variable.woff2",
  variable: "--font-general-sans",
  display: "swap",
  weight: "200 700",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "OCCOM",
  description: "Higher ed market intelligence",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${generalSans.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <ArchivedBanner />
        <NavigationMenuBase />

        {children}
      </body>
    </html>
  );
}
