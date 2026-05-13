import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import HorrorBGM from "@/components/HorrorBGM";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "혼천의 | 사주 · 자미두수 · 점성술 통합 분석",
  description:
    "생년월일시 한 번 입력으로 사주팔자, 자미두수, 서양 점성술 3가지를 동시 분석합니다.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0a0a0a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col bg-black text-white overflow-x-hidden">
        <div className="relative mx-auto w-full max-w-[480px] min-h-dvh flex flex-col shadow-2xl shadow-red-950/20">
          {children}
        </div>
        <HorrorBGM />
      </body>
    </html>
  );
}
