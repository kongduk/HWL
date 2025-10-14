import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Providers from "./util/Providers";
import EmotionRegistry from "./util/EmotionRegistry";
import Navbar from "./componenet/Navbar"; // Import Navbar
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
  title: "HWL",
  description: "HWL - homework library",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <EmotionRegistry>
          <Providers>
            <Navbar />
            <main>
              {children}
            </main>
          </Providers>
        </EmotionRegistry>
      </body>
    </html>
  );
}
