import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";
import { Providers } from "./providers";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AGRO-TECH | Агромониторинг",
  description: "Интеллектуальная платформа для сельского хозяйства",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <body className="bg-[#F8F7F2] text-black h-full flex flex-col">
        <Providers>
        <SessionProvider>
          <Header />
          <main className="flex-1 min-h-0">{children}</main>
        </SessionProvider>
        </Providers>
      </body>
    </html>
  );
}